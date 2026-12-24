import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const apiBase = "https://c2b-api-gateway.carsome.com";
const tokenUrl = "https://www.carsome.id/website/c2b/getToken";
const outputPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/data/carsome-vehicle-catalog.json");
const requestDelayMs = 40;
const concurrency = 4;
let token = "";
let tokenCreatedAt = 0;
let tokenRequest;
let nextRequestAt = 0;
let activeRequests = 0;
const requestWaiters = [];

const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));

async function getToken(force = false) {
  if (!force && token && Date.now() - tokenCreatedAt < 180_000) return token;
  if (!tokenRequest) {
    tokenRequest = (async () => {
      const response = await fetch(tokenUrl, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`Token endpoint returned HTTP ${response.status}`);
      const payload = await response.json();
      if (payload.code !== "0000" || !payload.data) throw new Error(`Token endpoint failed: ${payload.msg ?? "unknown response"}`);
      token = payload.data;
      tokenCreatedAt = Date.now();
      return token;
    })().finally(() => {
      tokenRequest = undefined;
    });
  }
  return tokenRequest;
}

async function library(field, filters = {}, limit = 100) {
  const query = new URLSearchParams({ fields: field, orderBy: "name", limit: String(limit), ...filters });
  const url = `${apiBase}/id/v1/lib?${query}`;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      while (activeRequests >= concurrency) await new Promise((resolve) => requestWaiters.push(resolve));
      activeRequests += 1;
      const { response, payload } = await (async () => {
        try {
          const now = Date.now();
          const delay = Math.max(0, nextRequestAt - now);
          nextRequestAt = Math.max(now, nextRequestAt) + requestDelayMs;
          if (delay) await sleep(delay);
          const response = await fetch(url, {
            headers: {
              Accept: "application/json, text/plain, */*",
              Authorization: `Bearer ${await getToken()}`,
              Origin: "https://www.carsome.id",
              Referer: "https://www.carsome.id/jual-mobil-bekas",
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
            },
            signal: AbortSignal.timeout(25_000),
          });
          const body = await response.text();
          let payload;
          try {
            payload = JSON.parse(body);
          } catch {
            throw new Error(`Carsome API returned HTTP ${response.status} ${response.headers.get("content-type") ?? "unknown content type"}: ${body.slice(0, 120).replace(/\s+/g, " ")}`);
          }
          return { response, payload };
        } finally {
          activeRequests -= 1;
          requestWaiters.shift()?.();
        }
      })();
      if (payload.type === "invalid_token" && attempt < 4) {
        await getToken(true);
        continue;
      }
      if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
        const retryAfter = Number(response.headers.get("retry-after")) || 0;
        throw Object.assign(new Error(payload.message ?? payload.msg ?? `HTTP ${response.status}`), {
          retryDelay: Math.max(retryAfter * 1000, 500 * 2 ** attempt),
        });
      }
      return payload.data.map((entry) => entry[field]).filter(Boolean);
    } catch (error) {
      if (attempt === 4) throw error;
      await sleep(error.retryDelay ?? 500 * 2 ** attempt);
    }
  }

  return [];
}

async function mapLimit(items, limit, callback) {
  const results = new Array(items.length);
  let nextIndex = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await callback(items[index], index);
    }
  }));
  return results;
}

let completed = 0;
async function mapWithProgress(items, callback, label) {
  const results = await mapLimit(items, concurrency, async (item, index) => {
    const result = await callback(item, index);
    completed += 1;
    if (completed % 500 === 0) console.log(`${label}: ${completed} catalog requests completed`);
    return result;
  });
  return results;
}

console.log("Fetching Carsome Indonesia vehicle catalog...");
const transmissions = await library("transmission", {}, 10);
const brands = await library("brand", { popularity: "c2bSell" }, 100);
if (!brands.length) throw new Error("Carsome returned no brands.");

for (const brand of brands) {
  brand.models = await mapWithProgress(
    await library("model", { brandId: String(brand.id) }, 1000),
    async (model) => {
      model.years = await mapWithProgress(
        await library("year", { brandId: String(brand.id), modelId: String(model.id) }, 100),
        async (year) => {
          year.variants = await mapWithProgress(
            await library("variant", {
              brandId: String(brand.id),
              modelId: String(model.id),
              yearId: String(year.id),
            }, 2000),
            async (variant) => {
              variant.engines = await mapWithProgress(
                await library("engine", {
                  brandId: String(brand.id),
                  modelId: String(model.id),
                  yearId: String(year.id),
                  variantId: String(variant.id),
                }, 100),
                async (engine) => ({ ...engine, transmissions }),
                "Engine",
              );
              return variant;
            },
            "Variant",
          );
          return year;
        },
        "Year",
      );
      return model;
    },
    "Model",
  );
  console.log(`${brand.name}: ${brand.models.length} models processed`);
}

const catalog = {
  source: "https://www.carsome.id/jual-mobil-bekas",
  scrapedAt: new Date().toISOString(),
  brands: brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    image: brand.image,
    models: brand.models.map((model) => ({
      id: model.id,
      name: model.name,
      years: model.years.map((year) => ({
        id: year.id,
        name: year.name,
        variants: year.variants.map((variant) => ({
          id: variant.id,
          name: variant.name,
          engines: variant.engines.map((engine) => ({
            id: engine.id,
            name: engine.name,
            transmissions: engine.transmissions.map(({ id, name }) => ({ id, name })),
          })),
        })),
      })),
    })),
  })),
};
await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(catalog)}\n`, "utf8");
console.log(`Saved ${brands.length} brands to ${outputPath}`);

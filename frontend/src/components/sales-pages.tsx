"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { type ApiKatalog } from "@/lib/api-types";
import {
  carHref,
  formatNumber,
  formatRupiah,
  type Car,
} from "@/lib/data";
import {
  Badge,
  Button,
  Card,
  Input,
  PageTitle,
  Select,
} from "@/components/ui";
import { Skeleton, SkeletonRegion } from "@/components/skeletons";

type CatalogTransmission = { id: number; name: string };
type CatalogEngine = {
  id: number;
  name: string;
  transmissions: CatalogTransmission[];
};
type CatalogVariant = { id: number; name: string; engines: CatalogEngine[] };
type CatalogYear = { id: number; name: string; variants: CatalogVariant[] };
type CatalogModel = { id: number; name: string; years: CatalogYear[] };
type CatalogBrand = {
  id: number;
  name: string;
  image?: string;
  models: CatalogModel[];
};
type VehicleCatalog = {
  source: string;
  scrapedAt: string;
  brands: CatalogBrand[];
};
const mileageRanges = Array.from({ length: 30 }, (_, index) => {
  const start = index * 10000;
  const end = start + 10000;
  const number = new Intl.NumberFormat("en-US");
  return {
    value: `${start}-${end}`,
    label: `${number.format(start)} - ${number.format(end)} km`,
  };
});

function MileageSelect({ name }: { name: string }) {
  return (
    <Select label="Jarak Tempuh" name={name} required>
      <option value="">Pilih Jarak Tempuh</option>
      {mileageRanges.map((range) => (
        <option key={range.value} value={range.value}>
          {range.label}
        </option>
      ))}
      <option value="300000+">Lebih dari 300,000 km</option>
    </Select>
  );
}

function VehicleDetailsFields({ prefix }: { prefix: string }) {
  const [catalog, setCatalog] = useState<VehicleCatalog | null>(null);
  const [catalogStatus, setCatalogStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [engine, setEngine] = useState("");
  const [transmission, setTransmission] = useState("");
  const [modelQuery, setModelQuery] = useState("");
  const [modelError, setModelError] = useState("");
  const [modelOpen, setModelOpen] = useState(false);
  const [activeModel, setActiveModel] = useState(0);
  const modelInput = useRef<HTMLInputElement>(null);
  const brandEntry = catalog?.brands.find((item) => item.name === brand);
  const models = [...(brandEntry?.models ?? [])]
    .map((item) => item.name)
    .sort((left, right) => left.localeCompare(right, "id"));
  const modelPattern =
    models
      .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") || "a^";
  const modelListId = `${prefix}-models`;
  const matchingModels = modelQuery
    ? models.filter((name) =>
        name
          .toLocaleLowerCase("id")
          .includes(modelQuery.toLocaleLowerCase("id")),
      )
    : models;
  const modelEntry = brandEntry?.models.find((item) => item.name === model);
  const yearOptions = modelEntry?.years ?? [];
  const yearEntry = yearOptions.find((item) => item.name === year);
  const typeOptions = yearEntry?.variants ?? [];
  const variantEntry = typeOptions.find((item) => item.name === bodyType);
  const engineOptions = variantEntry?.engines ?? [];
  const engineEntry = engineOptions.find((item) => item.name === engine);
  const transmissionOptions = engineEntry?.transmissions ?? [];

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/data/carsome-vehicle-catalog.json").then((response) => {
        if (!response.ok)
          throw new Error(`Katalog AUTONEX gagal dimuat (${response.status}).`);
        return response.json() as Promise<VehicleCatalog>;
      }),
      apiFetch<ApiKatalog>("/api/mobil").then((data) =>
        new Set((data.merk ?? []).map((item) => item.nama)),
      ),
    ])
      .then(([data, allowedBrands]) => {
        if (!active) return;
        setCatalog({
          ...data,
          brands: data.brands.filter((item) => allowedBrands.has(item.name)),
        });
        setCatalogStatus("ready");
      })
      .catch(() => {
        if (active) setCatalogStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  if (catalogStatus === "loading") {
    return (
      <SkeletonRegion
        label="Memuat data merek..."
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="grid gap-1.5 text-sm font-medium text-brand-600">
          <span aria-hidden="true">Merek Mobil</span>
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <div className="grid gap-1.5 text-sm font-medium text-brand-600">
          <span aria-hidden="true">Model Mobil</span>
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </SkeletonRegion>
    );
  }

  function chooseModel(name: string) {
    setModel(name);
    setYear("");
    setBodyType("");
    setEngine("");
    setTransmission("");
    setModelQuery("");
    setModelError("");
    setModelOpen(false);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        label="Merek Mobil"
        name={`${prefix}-brand`}
        value={brand}
        onChange={(event) => {
          setBrand(event.target.value);
          setModel("");
          setYear("");
          setBodyType("");
          setEngine("");
          setTransmission("");
          setModelQuery("");
          setModelError("");
          setModelOpen(false);
        }}
        disabled={catalogStatus !== "ready"}
        required
      >
        <option value="">
          {catalogStatus === "error"
            ? "Data merek tidak tersedia"
            : "Pilih merek"}
        </option>
        {(catalog?.brands ?? []).map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </Select>
      <div className="grid gap-1.5 text-sm font-medium text-brand-600">
        <label htmlFor={`${prefix}-model`}>Model Mobil</label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className={`absolute left-3 top-1/2 -translate-y-1/2 ${brand ? "text-brand-300" : "text-brand-200"}`}
            size={18}
          />
          <input
            ref={modelInput}
            id={`${prefix}-model`}
            name={`${prefix}-model`}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={modelOpen}
            aria-controls={modelListId}
            aria-activedescendant={
              modelOpen && matchingModels.length
                ? `${prefix}-model-option-${activeModel}`
                : undefined
            }
            aria-invalid={Boolean(modelError)}
            aria-describedby={modelError ? `${prefix}-model-error` : undefined}
            value={modelOpen ? modelQuery || model : model}
            onFocus={() => {
              if (brand) {
                setModelOpen(true);
                setActiveModel(Math.max(models.indexOf(model), 0));
              }
            }}
            onClick={() => {
              if (brand && !modelOpen) {
                setModelQuery("");
                setActiveModel(Math.max(models.indexOf(model), 0));
                setModelOpen(true);
              }
            }}
            onBlur={() => {
              setModelOpen(false);
              setModelQuery("");
            }}
            onChange={(event) => {
              const value = event.target.value;
              setModelQuery(value);
              setModel("");
              setYear("");
              setBodyType("");
              setEngine("");
              setTransmission("");
              setModelError("");
              setActiveModel(0);
              setModelOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && matchingModels.length) {
                event.preventDefault();
                setModelOpen(true);
                setActiveModel((index) =>
                  Math.min(index + 1, matchingModels.length - 1),
                );
              } else if (event.key === "ArrowUp" && matchingModels.length) {
                event.preventDefault();
                setModelOpen(true);
                setActiveModel((index) => Math.max(index - 1, 0));
              } else if (
                event.key === "Enter" &&
                modelOpen &&
                matchingModels.length
              ) {
                event.preventDefault();
                chooseModel(matchingModels[activeModel] ?? matchingModels[0]);
              } else if (event.key === "Escape") {
                setModelOpen(false);
                setModelQuery("");
              }
            }}
            onInvalid={() =>
              setModelError("Pilih model dari daftar untuk merek ini.")
            }
            disabled={!brand}
            required
            maxLength={100}
            pattern={modelPattern}
            title="Pilih model yang sesuai dengan merek mobil."
            placeholder={
              brand ? "Cari model mobil" : "Pilih merek terlebih dahulu"
            }
            className="min-h-11 w-full rounded-lg border border-silver bg-white pl-10 pr-11 text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 disabled:cursor-not-allowed disabled:bg-brand-50"
          />
          <button
            type="button"
            aria-label={
              modelOpen ? "Tutup pilihan model" : "Buka pilihan model"
            }
            aria-expanded={modelOpen}
            disabled={!brand}
            className="absolute inset-y-0 right-0 grid min-h-11 w-11 place-items-center rounded-r-lg text-brand-400 hover:text-accent-600 disabled:cursor-not-allowed"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (modelOpen) {
                setModelOpen(false);
                setModelQuery("");
              } else {
                setModelQuery("");
                setActiveModel(Math.max(models.indexOf(model), 0));
                setModelOpen(true);
                modelInput.current?.focus();
              }
            }}
          >
            {modelOpen ? (
              <ChevronUp aria-hidden="true" size={18} />
            ) : (
              <ChevronDown aria-hidden="true" size={18} />
            )}
          </button>
          {modelOpen && brand ? (
            <div
              id={modelListId}
              role="listbox"
              aria-label={`Pilihan model ${brand}`}
              className="absolute left-0 right-0 top-full z-20 mt-2 max-h-64 overflow-y-auto rounded-lg border border-silver bg-white py-1 shadow-lg"
            >
              {matchingModels.length ? (
                matchingModels.map((name, index) => (
                  <button
                    id={`${prefix}-model-option-${index}`}
                    key={name}
                    type="button"
                    role="option"
                    aria-selected={model === name}
                    className={`flex min-h-11 w-full items-center px-4 text-left text-sm font-normal text-brand-600 hover:bg-brand-50 ${activeModel === index ? "bg-brand-50" : ""}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveModel(index)}
                    onClick={() => chooseModel(name)}
                  >
                    {name}
                  </button>
                ))
              ) : (
                <p className="px-4 py-3 text-sm font-normal text-brand-400">
                  Model tidak ditemukan untuk merek {brand}.
                </p>
              )}
            </div>
          ) : null}
        </div>
        {modelError ? (
          <span
            id={`${prefix}-model-error`}
            className="text-xs font-normal text-red-700"
          >
            {modelError}
          </span>
        ) : null}
      </div>
      <Select
        label="Tahun Mobil"
        name={`${prefix}-year`}
        value={year}
        onChange={(event) => {
          setYear(event.target.value);
          setBodyType("");
          setEngine("");
          setTransmission("");
        }}
        disabled={!modelEntry}
        required
      >
        <option value="">
          {modelEntry ? "Pilih tahun" : "Pilih model terlebih dahulu"}
        </option>
        {yearOptions.map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </Select>
      <Select
        label="Tipe Mobil"
        name={`${prefix}-body-type`}
        value={bodyType}
        onChange={(event) => {
          setBodyType(event.target.value);
          setEngine("");
          setTransmission("");
        }}
        disabled={!yearEntry || typeOptions.length === 0}
        required
      >
        <option value="">
          {!modelEntry
            ? "Pilih model terlebih dahulu"
            : !yearEntry
              ? "Pilih tahun terlebih dahulu"
              : typeOptions.length
                ? "Pilih tipe"
                : "Varian tidak tersedia"}
        </option>
        {typeOptions.map((type) => (
          <option key={type.id} value={type.name}>
            {type.name}
          </option>
        ))}
      </Select>
      <Select
        label="Jenis Mesin"
        name={`${prefix}-engine`}
        value={engine}
        onChange={(event) => {
          setEngine(event.target.value);
          setTransmission("");
        }}
        disabled={!variantEntry || engineOptions.length === 0}
        required
      >
        <option value="">
          {!variantEntry
            ? "Pilih tipe terlebih dahulu"
            : engineOptions.length
              ? "Pilih jenis mesin"
              : "Mesin tidak tersedia"}
        </option>
        {engineOptions.map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </Select>
      <Select
        label="Transmisi"
        name={`${prefix}-transmission`}
        value={transmission}
        onChange={(event) => setTransmission(event.target.value)}
        disabled={!engineEntry || transmissionOptions.length === 0}
        required
      >
        <option value="">
          {!engineEntry
            ? "Pilih jenis mesin terlebih dahulu"
            : transmissionOptions.length
              ? "Pilih transmisi"
              : "Transmisi tidak tersedia"}
        </option>
        {transmissionOptions.map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </Select>
      <MileageSelect name={`${prefix}-mileage`} />
    </div>
  );
}

function SubmissionNote({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-lg bg-accent-50 p-4 text-sm text-accent-800"
      role="status"
    >
      {children}
    </p>
  );
}

export function SellCarPage() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const payload = {
      merek: String(data.get("sell-brand") ?? ""),
      model: String(data.get("sell-model") ?? ""),
      tahun: String(data.get("sell-year") ?? ""),
      tipe: String(data.get("sell-body-type") ?? ""),
      mesin: String(data.get("sell-engine") ?? ""),
      transmisi: String(data.get("sell-transmission") ?? ""),
      jarakTempuh: String(data.get("sell-mileage") ?? ""),
      nomorTelepon: String(data.get("seller-phone") ?? ""),
    };
    setStatus("loading");
    setMessage("");
    try {
      await apiFetch("/api/jual-mobil", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("success");
      setMessage(
        "Terima kasih! Data mobil Anda sudah kami terima. Tim AUTONEX akan menghubungi Anda melalui nomor telepon yang dicantumkan.",
      );
    } catch (caught) {
      setStatus("error");
      setMessage(
        caught instanceof Error
          ? caught.message
          : "Gagal mengirim data mobil. Coba lagi.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Jual Mobil"
        description="Kirim data kendaraan Anda untuk memulai proses penjualan melalui AUTONEX."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <form className="grid gap-6" onSubmit={submit}>
            <div>
              <h2 className="text-xl font-bold text-brand-600">Data Mobil</h2>
              <p className="mt-1 text-sm text-brand-400">
                Isi informasi kendaraan yang ingin Anda jual.
              </p>
            </div>
            <VehicleDetailsFields prefix="sell" />
            <Input
              label="Nomor Telepon"
              name="seller-phone"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10,15}"
              minLength={10}
              maxLength={15}
              required
              placeholder="10 sampai 15 digit"
              hint="Nomor ini digunakan untuk menghubungi Anda tentang pengajuan mobil."
            />
            <Button
              type="submit"
              loading={status === "loading"}
              disabled={status === "loading"}
            >
              Kirim Data Mobil
            </Button>
            {status === "success" ? (
              <SubmissionNote>{message}</SubmissionNote>
            ) : null}
            {status === "error" ? (
              <p
                role="alert"
                className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800"
              >
                {message}
              </p>
            ) : null}
          </form>
        </Card>
        <aside className="grid content-start gap-4">
          <Card>
            <h2 className="text-lg font-bold text-brand-600">Alur Penjualan</h2>
            <ol className="mt-4 grid gap-4">
              {[
                [
                  "Isi data kendaraan",
                  "Masukkan detail dasar mobil yang ingin dijual.",
                ],
                [
                  "Tinjau kondisi mobil",
                  "Penjual dan pembeli membahas pemeriksaan kendaraan.",
                ],
                [
                  "Sepakati penjualan",
                  "Lanjutkan setelah kedua pihak menyetujui harga dan kondisi.",
                ],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-600">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-brand-600">{title}</h3>
                    <p className="mt-1 text-sm text-brand-400">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function TradeInPage({ cars }: { cars: Car[] }) {
  const [selectedSlug, setSelectedSlug] = useState(cars[0]?.slug ?? "");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const target = cars.find((car) => car.slug === selectedSlug);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!target) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      merek: String(data.get("trade-in-brand") ?? ""),
      model: String(data.get("trade-in-model") ?? ""),
      tahun: String(data.get("trade-in-year") ?? ""),
      tipe: String(data.get("trade-in-body-type") ?? ""),
      mesin: String(data.get("trade-in-engine") ?? ""),
      transmisi: String(data.get("trade-in-transmission") ?? ""),
      jarakTempuh: String(data.get("trade-in-mileage") ?? ""),
      nama: String(data.get("trade-in-name") ?? ""),
      nomorTelepon: String(data.get("trade-in-phone") ?? ""),
      mobilSlug: selectedSlug,
    };
    setStatus("loading");
    setMessage("");
    try {
      await apiFetch("/api/tukar-tambah", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("success");
      setMessage(
        "Terima kasih! Pengajuan tukar tambah Anda sudah kami terima. Penjual akan meninjau permintaan dan menghubungi Anda.",
      );
    } catch (caught) {
      setStatus("error");
      setMessage(
        caught instanceof Error
          ? caught.message
          : "Gagal mengirim pengajuan tukar tambah. Coba lagi.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Tukar Tambah Mobil"
        description="Ajukan mobil lama Anda bersama mobil incaran dari katalog AUTONEX."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form className="grid gap-6" onSubmit={submit}>
          <Card>
            <h2 className="text-xl font-bold text-brand-600">
              Mobil Lama Anda
            </h2>
            <p className="mt-1 text-sm text-brand-400">
              Rincian ini membantu penjual memahami mobil yang ingin Anda tukar.
            </p>
            <div className="mt-5">
              <VehicleDetailsFields prefix="trade-in" />
            </div>
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-brand-600">Mobil Incaran</h2>
            <p className="mt-1 text-sm text-brand-400">
              Pilih mobil aktif dari katalog. Penjual perlu meninjau dan
              menyetujui permintaan tukar tambah.
            </p>
            <div className="mt-5">
              <Select
                label="Pilih mobil dari katalog"
                value={selectedSlug}
                onChange={(event) => {
                  setSelectedSlug(event.target.value);
                  setStatus("idle");
                }}
                required
              >
                <option value="">
                  {cars.length ? "Pilih mobil" : "Belum ada mobil aktif"}
                </option>
                {cars.map((car) => (
                  <option key={car.slug} value={car.slug}>
                    {car.brand} {car.model} {car.year}
                  </option>
                ))}
              </Select>
              {!cars.length ? (
                <p className="mt-2 text-sm text-brand-400">
                  Belum ada mobil aktif di katalog. Coba lagi setelah penjual
                  menayangkan iklan.
                </p>
              ) : null}
            </div>
            {target ? (
              <div className="mt-4 rounded-xl bg-brand-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{target.transmission}</Badge>
                  <span className="text-sm text-brand-400">
                    {target.year} · {target.city} ·{" "}
                    {formatNumber(target.mileage)} km
                  </span>
                </div>
                <p className="mt-2 font-semibold text-brand-600">
                  {target.brand} {target.model}
                </p>
                <p className="mt-1 text-lg font-bold text-brand-900">
                  {formatRupiah(target.price)}
                </p>
                <Link
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
                  href={carHref(target.slug)}
                >
                  Lihat Detail Mobil
                </Link>
              </div>
            ) : null}
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-brand-600">Kontak Anda</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Nama"
                name="trade-in-name"
                minLength={3}
                maxLength={100}
                required
              />
              <Input
                label="Nomor Telepon"
                name="trade-in-phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10,15}"
                minLength={10}
                maxLength={15}
                required
                placeholder="10 sampai 15 digit"
              />
            </div>
          </Card>
          <Button
            type="submit"
            disabled={!target || status === "loading"}
            loading={status === "loading"}
          >
            Ajukan Tukar Tambah
          </Button>
          {status === "success" ? (
            <SubmissionNote>{message}</SubmissionNote>
          ) : null}
          {status === "error" ? (
            <p
              role="alert"
              className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800"
            >
              {message}
            </p>
          ) : null}
        </form>
        <aside className="grid content-start gap-4">
          <Card>
            <h2 className="text-lg font-bold text-brand-600">
              Cara Tukar Tambah
            </h2>
            <ol className="mt-4 grid gap-4">
              {[
                [
                  "Masukkan detail mobil lama",
                  "Berikan informasi kendaraan yang ingin Anda tukar.",
                ],
                [
                  "Pilih mobil incaran",
                  "Gunakan daftar mobil aktif sebagai kendaraan pengganti.",
                ],
                [
                  "Tunggu tanggapan penjual",
                  "Penjual meninjau permintaan dan membahas nilai tukar dengan Anda.",
                ],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-600">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-brand-600">{title}</h3>
                    <p className="mt-1 text-sm text-brand-400">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="bg-brand-50 shadow-none">
            <p className="text-sm text-brand-600">
              Nilai mobil lama dan selisih pembayaran akan dibahas penjual
              setelah pengajuan tukar tambah diterima.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

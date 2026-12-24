/**
 * Seed data contoh situs AUTONEX ke MySQL.
 *
 * Sumber data: `src/lib/data.ts`, `src/lib/demo-accounts.ts`, dan daftar akun
 * contoh pada `src/components/admin-pages.tsx`. File ini sengaja mengimpor
 * sumber aslinya supaya tidak ada duplikasi angka yang bisa melenceng.
 *
 * Jalankan dari folder `api`: `npm run db:seed`
 * Script bersifat idempotent (upsert), jadi aman dijalankan berulang.
 */
import { cars, brands, sellerProfile, type Car } from "../../frontend/src/lib/data.ts";
import { defaultBanners } from "../../frontend/src/lib/banners.ts";
import { demoAccounts } from "../../frontend/src/lib/demo-accounts.ts";
import { automotiveArticles } from "../../frontend/src/lib/articles.ts";
import pkg from "@prisma/client";
import type { Prisma } from "@prisma/client";

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

type RoleName = "BUYER" | "SELLER" | "ADMIN";

type SeedUser = {
  email: string;
  nama: string;
  role: RoleName;
  nomorTelepon?: string;
  profil?: { namaToko: string; kota: string; nomorTelepon: string };
};

const placeholderPhone = sellerProfile.phone; // "0812XXXXXXXX"

/** Akun contoh dari `src/lib/demo-accounts.ts`. */
const demoUsers: SeedUser[] = demoAccounts.map((account) => ({
  email: account.email,
  nama: account.name,
  role: account.role,
  // Akun Seller Demo dibuatkan profil toko contoh supaya alur penjual bisa dicoba.
  ...(account.role === "SELLER"
    ? {
        nomorTelepon: placeholderPhone,
        profil: {
          namaToko: "Seller Demo",
          kota: "Bekasi",
          nomorTelepon: placeholderPhone,
        },
      }
    : {}),
}));

/** Akun contoh pada tabel "Kelola Pengguna" admin (`src/components/admin-pages.tsx`). */
const adminSeedUsers: SeedUser[] = [
  {
    email: "bayu@contoh.com",
    nama: "Bayu Saputra",
    role: "BUYER",
  },
  {
    email: "sinta@contoh.com",
    nama: "Sinta Wulandari",
    role: "BUYER",
  },
  {
    email: "dimas@contoh.com",
    nama: "Dimas Motor Bekasi",
    role: "SELLER",
    nomorTelepon: placeholderPhone,
    profil: {
      namaToko: "Dimas Motor Bekasi",
      kota: "Bekasi",
      nomorTelepon: placeholderPhone,
    },
  },
  {
    email: "admin@contoh.com",
    nama: "Administrator",
    role: "ADMIN",
  },
];

/**
 * Penjual kedua yang dipakai iklan (`sellerId: "garasi-jakarta"`).
 * Nama toko diambil dari `cars[].seller`, email mengikuti pola `@contoh.com`
 * karena data contoh tidak menyertakan email penjual ini.
 */
const secondSeller: SeedUser = {
  email: "ratna@contoh.com",
  nama: "Ratna Auto Serpong",
  role: "SELLER",
  nomorTelepon: placeholderPhone,
  profil: {
    namaToko: "Ratna Auto Serpong",
    kota: "Tangerang Selatan",
    nomorTelepon: placeholderPhone,
  },
};

/** `sellerId` pada `src/lib/data.ts` menunjuk akun penjual mana. */
const sellerIdToEmail: Record<string, string> = {
  "toko-nusantara": "dimas@contoh.com",
  "garasi-jakarta": "ratna@contoh.com",
  "seller-demo": "seller@autonex.test",
};

/**
 * Dua iklan contoh tambahan milik Seller Demo.
 * Data dikarang untuk mencoba alur penjual, bukan berasal dari `src/lib/data.ts`.
 */
const demoSellerListings = [
  {
    slug: "toyota-agya-2020-manual-dmo01",
    id: "DMO-01",
    brand: "Toyota",
    model: "Agya 1.0 G",
    year: 2020,
    transmission: "Manual",
    price: 118000000,
    mileage: 45000,
    city: "Bekasi",
    sellerId: "seller-demo",
    seller: "Seller Demo",
    description:
      "Contoh iklan Seller Demo. Toyota Agya 1.0 G transmisi manual untuk pemakaian dalam kota.",
    inspection: {
      engine: "Mesin menyala normal, tidak ada rembesan yang terlihat.",
      body: "Bodi rapi dengan pemakaian wajar.",
      interior: "Jok dan panel kabin terawat.",
      suspension: "Tidak terdengar bunyi saat pemeriksaan jalan.",
      accident: false,
      date: "2026-11-18",
      certificate: "CONTOH-DMO-INSP-001",
    },
    views: 24,
    wishlists: 0,
    offers: 0,
  },
  {
    slug: "honda-mobilio-2019-matic-dmo02",
    id: "DMO-02",
    brand: "Honda",
    model: "Mobilio 1.5 E",
    year: 2019,
    transmission: "Matic",
    price: 165000000,
    mileage: 62000,
    city: "Bekasi",
    sellerId: "seller-demo",
    seller: "Seller Demo",
    description:
      "Contoh iklan Seller Demo. Honda Mobilio 1.5 E transmisi otomatis, kapasitas tujuh penumpang.",
    inspection: {
      engine: "Mesin berfungsi normal saat pemeriksaan.",
      body: "Ada gores halus di bumper belakang.",
      interior: "Interior bersih, seluruh panel terpasang baik.",
      suspension: "Kaki-kaki terasa stabil pada jalan rata.",
      accident: false,
      date: "2026-11-18",
      certificate: "CONTOH-DMO-INSP-002",
    },
    views: 11,
    wishlists: 0,
    offers: 0,
  },
] satisfies Car[];

function slugify(value: string) {
  return value
    .toLocaleLowerCase("id")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function seedMerk() {
  for (const nama of brands) {
    const slug = slugify(nama);
    await prisma.merk.upsert({
      where: { slug },
      update: { nama },
      create: { nama, slug },
    });
  }
}

async function seedUsers() {
  const all = [...demoUsers, ...adminSeedUsers, secondSeller];
  const byEmail = new Map<string, { id: string }>();

  for (const user of all) {
    const record = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        nama: user.nama,
        role: user.role,
        nomorTelepon: user.nomorTelepon ?? null,
      },
      create: {
        email: user.email,
        nama: user.nama,
        role: user.role,
        nomorTelepon: user.nomorTelepon ?? null,
        // Data contoh tidak punya Google ID; dipakai nilai semu yang stabil.
        googleSub: `seed:${user.email}`,
      },
    });
    byEmail.set(user.email, record);

    if (user.profil) {
      await prisma.profilPenjual.upsert({
        where: { userId: record.id },
        update: user.profil,
        create: { userId: record.id, ...user.profil },
      });
    }
  }

  return byEmail;
}

async function seedMobil(byEmail: Map<string, { id: string }>) {
  const merks = await prisma.merk.findMany();
  const merkIdByName = new Map(merks.map((merk) => [merk.nama, merk.id]));
  const mobilIds: string[] = [];
  const listings: Car[] = [...cars, ...demoSellerListings];

  for (const car of listings) {
    const email = sellerIdToEmail[car.sellerId];
    const penjual = email ? byEmail.get(email) : undefined;
    const merkId = merkIdByName.get(car.brand);

    if (!penjual) throw new Error(`Penjual untuk ${car.slug} tidak ditemukan.`);
    if (!merkId) throw new Error(`Merk ${car.brand} tidak ditemukan.`);

    const data = {
      penjualId: penjual.id,
      merkId,
      slug: car.slug,
      model: car.model,
      tahun: car.year,
      transmisi: car.transmission === "Manual" ? "MANUAL" : "MATIC",
      harga: car.price,
      kilometer: car.mileage,
      kota: car.city,
      deskripsi: car.description,
      status: "AKTIF",
      jumlahDilihat: car.views,
    } as const;

    await prisma.mobil.upsert({
      where: { id: car.id },
      update: data,
      create: { id: car.id, ...data },
    });
    mobilIds.push(car.id);

    // Foto hanya ada pada iklan yang punya berkas gambar.
    await prisma.fotoMobil.deleteMany({ where: { mobilId: car.id } });
    if (car.image) {
      await prisma.fotoMobil.create({
        data: { mobilId: car.id, url: car.image, urutan: 1 },
      });
    }

    const inspeksi = {
      kondisiMesin: car.inspection.engine,
      kondisiBodi: car.inspection.body,
      kondisiInterior: car.inspection.interior,
      kondisiKakiKaki: car.inspection.suspension,
      pernahKecelakaan: car.inspection.accident,
      nomorSertifikat: car.inspection.certificate,
      tanggalInspeksi: new Date(`${car.inspection.date}T00:00:00.000Z`),
      catatan: null,
    };

    await prisma.inspeksiMobil.upsert({
      where: { mobilId: car.id },
      update: inspeksi,
      create: { mobilId: car.id, ...inspeksi },
    });
  }

  return mobilIds;
}

const bulanArtikel: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  Mei: 4,
  Jun: 5,
  Jul: 6,
  Agu: 7,
  Sep: 8,
  Okt: 9,
  Nov: 10,
  Des: 11,
};

function parseTanggalArtikel(label: string): Date {
  const [hari, bulan, tahun] = label.split(" ");
  const bulanIndex = bulanArtikel[bulan] ?? 0;
  return new Date(Date.UTC(Number(tahun), bulanIndex, Number(hari)));
}

async function seedArtikel() {
  for (const item of automotiveArticles) {
    const data = {
      judul: item.title,
      ringkasan: item.excerpt,
      kategori: item.category,
      gambar: item.image,
      gambarAlt: item.imageAlt,
      cta: item.cta,
      ctaHref: item.ctaHref,
      readTime: item.readTime,
      sections: item.sections as unknown as Prisma.InputJsonValue,
      tanggal: parseTanggalArtikel(item.date),
    };
    await prisma.artikel.upsert({
      where: { slug: item.slug },
      update: data,
      create: { slug: item.slug, ...data },
    });
  }
}

async function seedBanners() {
  for (let index = 0; index < defaultBanners.length; index += 1) {
    const item = defaultBanners[index];
    await prisma.banner.upsert({
      where: { id: item.id },
      update: {
        gambar: item.image,
        alt: item.alt,
        tautan: item.href ?? null,
        urutan: index + 1,
        aktif: true,
      },
      create: {
        id: item.id,
        gambar: item.image,
        alt: item.alt,
        tautan: item.href ?? null,
        urutan: index + 1,
        aktif: true,
      },
    });
  }
}

async function main() {
  await seedMerk();
  const users = await seedUsers();
  const mobilIds = await seedMobil(users);
  await seedArtikel();
  await seedBanners();

  const [merk, user, profil, mobil, foto, inspeksi, artikel, banner] =
    await Promise.all([
      prisma.merk.count(),
      prisma.user.count(),
      prisma.profilPenjual.count(),
      prisma.mobil.count(),
      prisma.fotoMobil.count(),
      prisma.inspeksiMobil.count(),
      prisma.artikel.count(),
      prisma.banner.count(),
    ]);

  console.log("Seed selesai:", {
    merk,
    user,
    profilPenjual: profil,
    mobil,
    fotoMobil: foto,
    inspeksiMobil: inspeksi,
    artikel,
    banner,
    mobilIds: mobilIds.length,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

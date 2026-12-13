export type Car = {
  slug: string; id: string; brand: string; model: string; year: number;
  image?: string;
  imagePosition?: string;
  transmission: "Manual" | "Matic"; price: number; mileage: number; city: string;
  sellerId: string; seller: string; description: string;
  inspection: { engine: string; body: string; interior: string; suspension: string; accident: boolean; date: string; certificate: string };
  views: number; wishlists: number; offers: number;
};

const inspection = (engine: string, body: string, interior: string, suspension: string, certificate: string) => ({ engine, body, interior, suspension, accident: false, date: "2026-11-18", certificate: `CONTOH-${certificate}` });

const seededCars: Car[] = [
  { slug: "toyota-avanza-2019-manual-anx01", id: "ANX-01", brand: "Toyota", model: "Avanza 1.3 G", year: 2019, image: "/images/toyota-avanza-front-angle-low-view-844132.webp", transmission: "Manual", price: 165000000, mileage: 58000, city: "Bekasi", sellerId: "toko-nusantara", seller: "Dimas Motor Bekasi", description: "Toyota Avanza 1.3 G dengan transmisi manual. Kondisi kendaraan sesuai laporan inspeksi penjual.", inspection: inspection("Mesin menyala normal, tidak ada rembesan yang terlihat.", "Panel bodi rapi dengan pemakaian wajar.", "Jok dan panel kabin terawat.", "Tidak terdengar bunyi saat pemeriksaan jalan.", "ANX-INSP-001"), views: 184, wishlists: 12, offers: 3 },
  { slug: "honda-hr-v-2021-matic-anx02", id: "ANX-02", brand: "Honda", model: "HR-V 1.5 E", year: 2021, image: "/images/honda-hr-v-1.5-e-2021.jpg", transmission: "Matic", price: 298000000, mileage: 31500, city: "Tangerang Selatan", sellerId: "garasi-jakarta", seller: "Ratna Auto Serpong", description: "Honda HR-V 1.5 E CVT 2021. Informasi kendaraan dan laporan inspeksi diisi oleh penjual.", inspection: inspection("Mesin berfungsi normal saat pemeriksaan.", "Ada gores halus di sisi kiri.", "Interior bersih dan seluruh panel terpasang baik.", "Kaki-kaki terasa stabil pada jalan rata.", "ANX-INSP-002"), views: 236, wishlists: 18, offers: 2 },
  { slug: "mitsubishi-xpander-2020-matic-anx03", id: "ANX-03", brand: "Mitsubishi", model: "Xpander Ultimate", year: 2020, image: "/images/mitsubishi-xpander-ultimate-2020.jpg", imagePosition: "center 62%", transmission: "Matic", price: 228000000, mileage: 51000, city: "Surabaya", sellerId: "toko-nusantara", seller: "Dimas Motor Bekasi", description: "Xpander Ultimate dengan kapasitas tujuh penumpang. Detail dan kondisi merujuk pada keterangan penjual.", inspection: inspection("Mesin stabil saat idle.", "Cat masih rata dengan beberapa tanda pemakaian.", "Kabin bersih, jok baris kedua terawat.", "Pemeriksaan visual menunjukkan kondisi wajar.", "ANX-INSP-003"), views: 152, wishlists: 9, offers: 1 },
  { slug: "suzuki-ertiga-2018-manual-anx04", id: "ANX-04", brand: "Suzuki", model: "Ertiga GL", year: 2018, transmission: "Manual", price: 142000000, mileage: 72000, city: "Yogyakarta", sellerId: "toko-nusantara", seller: "Dimas Motor Bekasi", description: "Suzuki Ertiga GL dengan transmisi manual. Penjual melengkapi laporan inspeksi kendaraan.", inspection: inspection("Mesin dapat dihidupkan dengan mudah.", "Terdapat bekas pemakaian ringan.", "Jok bersih, trim pintu dalam kondisi wajar.", "Tidak ada bunyi yang dicatat saat inspeksi.", "ANX-INSP-004"), views: 98, wishlists: 5, offers: 1 },
  { slug: "toyota-innova-2017-matic-anx05", id: "ANX-05", brand: "Toyota", model: "Kijang Innova G", year: 2017, transmission: "Matic", price: 249000000, mileage: 83000, city: "Semarang", sellerId: "toko-nusantara", seller: "Nusantara Auto", description: "Kijang Innova G dengan ruang kabin lega. Kondisi kendaraan dicantumkan oleh penjual.", inspection: inspection("Suara mesin terdengar normal.", "Panel bodi dan celah pintu terlihat rata.", "Kabin bersih dengan tanda pemakaian normal.", "Kondisi visual kaki-kaki dalam batas wajar.", "ANX-INSP-005"), views: 202, wishlists: 15, offers: 2 },
  { slug: "honda-brio-2022-matic-anx06", id: "ANX-06", brand: "Honda", model: "Brio Satya E", year: 2022, transmission: "Matic", price: 176000000, mileage: 26000, city: "Bandung", sellerId: "garasi-jakarta", seller: "Garasi Jakarta", description: "Honda Brio Satya E untuk penggunaan harian. Data inspeksi mengikuti isian penjual.", inspection: inspection("Mesin menyala dan respons pedal normal.", "Bodi terawat, ada baret pemakaian tipis.", "Kabin bersih dan fungsi interior normal.", "Tidak ada catatan kelainan pada inspeksi.", "ANX-INSP-006"), views: 124, wishlists: 11, offers: 2 },
  { slug: "daihatsu-xenia-2019-manual-anx07", id: "ANX-07", brand: "Daihatsu", model: "Xenia R", year: 2019, transmission: "Manual", price: 155000000, mileage: 59000, city: "Jakarta Timur", sellerId: "garasi-jakarta", seller: "Garasi Jakarta", description: "Daihatsu Xenia R dengan transmisi manual. Laporan inspeksi diisi oleh pemilik iklan.", inspection: inspection("Mesin berfungsi normal.", "Cat terawat dengan pemakaian wajar.", "Kondisi kabin rapi.", "Pemeriksaan visual menunjukkan kondisi baik.", "ANX-INSP-007"), views: 113, wishlists: 7, offers: 1 },
  { slug: "hyundai-creta-2020-matic-anx08", id: "ANX-08", brand: "Hyundai", model: "Creta Style", year: 2020, transmission: "Matic", price: 207000000, mileage: 46000, city: "Surabaya", sellerId: "toko-nusantara", seller: "Dimas Motor Bekasi", description: "Hyundai Creta Style dengan transmisi otomatis. Keterangan kondisi ditulis penjual.", inspection: inspection("Tidak ada catatan khusus pada mesin.", "Terdapat satu baret kecil di bumper belakang.", "Kabin bersih.", "Kondisi sesuai pemakaian.", "ANX-INSP-008"), views: 87, wishlists: 4, offers: 0 },
  { slug: "toyota-rush-2021-manual-anx09", id: "ANX-09", brand: "Toyota", model: "Rush G", year: 2021, transmission: "Manual", price: 238000000, mileage: 42000, city: "Malang", sellerId: "garasi-jakarta", seller: "Ratna Auto Serpong", description: "Toyota Rush G dengan posisi duduk tinggi. Detail kendaraan merujuk pada isian penjual.", inspection: inspection("Mesin stabil saat pemeriksaan.", "Panel bodi rapi.", "Interior terawat.", "Tidak ada bunyi yang dicatat penjual.", "ANX-INSP-009"), views: 134, wishlists: 8, offers: 1 },
  { slug: "mitsubishi-pajero-sport-2019-matic-anx10", id: "ANX-10", brand: "Mitsubishi", model: "Pajero Sport Dakar", year: 2019, transmission: "Matic", price: 428000000, mileage: 67000, city: "Jakarta Selatan", sellerId: "garasi-jakarta", seller: "Garasi Jakarta", description: "Pajero Sport Dakar dengan transmisi otomatis. Rincian pemeriksaan tersedia pada laporan penjual.", inspection: inspection("Mesin menyala normal saat pengecekan.", "Cat memiliki tanda pemakaian ringan.", "Kabin bersih, jok terawat.", "Pemeriksaan visual sesuai pemakaian.", "ANX-INSP-010"), views: 265, wishlists: 20, offers: 4 },
  { slug: "wuling-almaz-2022-matic-anx11", id: "ANX-11", brand: "Wuling", model: "Almaz RS", year: 2022, transmission: "Matic", price: 278000000, mileage: 31000, city: "Bogor", sellerId: "garasi-jakarta", seller: "Ratna Auto Serpong", description: "Wuling Almaz RS dengan beberapa fitur kabin. Informasi fitur dan kondisi dicatat penjual.", inspection: inspection("Mesin dan transmisi berfungsi saat pemeriksaan.", "Bodi terawat.", "Seluruh panel interior terpasang baik.", "Kondisi sesuai usia kendaraan.", "ANX-INSP-011"), views: 179, wishlists: 13, offers: 2 },
  { slug: "suzuki-xl7-2023-matic-anx12", id: "ANX-12", brand: "Suzuki", model: "XL7 Alpha", year: 2023, transmission: "Matic", price: 267000000, mileage: 18000, city: "Bandung", sellerId: "toko-nusantara", seller: "Nusantara Auto", description: "Suzuki XL7 Alpha dengan kilometer tercatat 18.000. Data pada halaman ini adalah contoh.", inspection: inspection("Mesin berjalan normal saat pengecekan.", "Bodi dan cat dalam kondisi baik.", "Kabin terawat.", "Tidak ada kelainan yang dicatat.", "ANX-INSP-012"), views: 91, wishlists: 6, offers: 1 },
];

export const cars: Car[] = seededCars.map((car) => ({ ...car, seller: car.sellerId === "toko-nusantara" ? "Dimas Motor Bekasi" : "Ratna Auto Serpong" }));
export const brands = [...new Set(cars.map((car) => car.brand))].sort();
export const cities = [...new Set(cars.map((car) => car.city))].sort((left, right) => left.localeCompare(right, "id"));
export const featuredCars = cars.slice(0, 3);
export type Rental = {
  id: string; name: string; city: string; address: string; phone: string; email: string;
  hours?: string; lat?: number; lng?: number;
};

// Data kontak dikumpulkan dari situs resmi dan direktori publik masing-masing rental (Desember 2026).
export const rentals: Rental[] = [
  { id: "olxmobbi-cempaka-putih", name: "OLXmobbi Store - Cempaka Putih", city: "Jakarta Pusat", address: "Jl. Jenderal Ahmad Yani No. 51, Cempaka Putih Timur, Jakarta Pusat 10510", phone: "0813-6830-1922", email: "", hours: "Senin-Minggu 13.00-17.00", lat: -6.185628, lng: 106.8752 },
  { id: "olxmobbi-itc-cempaka-mas", name: "OLXmobbi Store - ITC Cempaka Mas", city: "Jakarta Pusat", address: "B1 Parking, ITC Cempaka Mas, Jl. Letjen Suprapto No. Kav. 1, Jakarta Pusat 10640", phone: "0812-3998-8287", email: "", hours: "Senin-Minggu 09.00-17.00", lat: -6.164462, lng: 106.877354 },
  { id: "olxmobbi-roxy-square", name: "OLXmobbi Store - Roxy Square", city: "Jakarta Barat", address: "Roxy Square, area parkir Lt. 6, Jl. Kyai Tapa No. 1, Tomang, Jakarta Barat 11440", phone: "0812-9557-5816", email: "", hours: "Senin-Minggu 13.00-17.00", lat: -6.166782, lng: 106.799589 },
  { id: "trac-kantor-pusat", name: "TRAC - PT Serasi Autoraya", city: "Jakarta Utara", address: "GRHA SERA, Jl. Mitra Sunter Boulevard Kav. 90/C2, Sunter Jaya, Tanjung Priok, Jakarta Utara 14350", phone: "021-2660-5333", email: "rco.nasional@trac.astra.co.id" },
  { id: "mpm-rent-kantor-pusat", name: "MPMRent - PT Mitra Pinasthika Mustika Rent", city: "Tangerang", address: "Sunburst CBD Lot II No. 10, Jl. Kapten Soebijanto Djojohadikusumo, BSD City, Tangerang 15322", phone: "021-5315-7668", email: "contact@mpm-rent.com" },
  { id: "agungrent-jakarta", name: "Agungrent - PT Agung Solusi Trans", city: "Jakarta Timur", address: "Jl. Pinang Ranti II No. 38, Jakarta Timur 13560", phone: "021-298-260-84", email: "cs@agungrent.co.id" },
  { id: "universal-bandung", name: "PT Universal Rental Mobil - Bandung", city: "Bandung", address: "Jl. Maulana Yusuf No. 1, Citarum, Bandung Wetan, Kota Bandung 40115", phone: "022-4202233", email: "bandung@ptuniversal.com" },
  { id: "dewa-rental-bandung", name: "Dewa Rental Mobil Bandung", city: "Bandung", address: "Jl. Dr. Djunjunan No. 103, Sukabungah, Sukajadi, Kota Bandung 40161", phone: "0857-2337-7997", email: "info@dewarentalmobilbandung.com", hours: "Senin-Minggu 07.00-22.00" },
  { id: "universal-surabaya", name: "PT Universal Rental Mobil - Surabaya", city: "Surabaya", address: "Jl. Raya Kupang Baru No. 41, Sonokwijenan, Sukomanunggal, Surabaya 60189", phone: "031-7310000", email: "surabaya@ptuniversal.com" },
  { id: "ws-rent-a-car", name: "WS Rent a Car - PT Wijaya Santoso Rental", city: "Surabaya", address: "Dian Istana Blok F2-35, Wiyung, Surabaya 60228", phone: "0813-1641-3681", email: "wsrentalmobil@gmail.com" },
  { id: "okkarent-surabaya", name: "OKKarent Surabaya", city: "Surabaya", address: "Jl. Gn. Anyar Jaya No. 4, Gunung Anyar, Surabaya 60294", phone: "0813-3460-3687", email: "info@okkarent.com" },
  { id: "satrio-langit-yogyakarta", name: "Satrio Langit Transport", city: "Yogyakarta", address: "Jl. Imogiri Timur 200B, Giwangan, Umbulharjo, Yogyakarta 55163", phone: "0274-4340-635", email: "satriolangit.transport@gmail.com" },
];

export const rentalTelHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits.startsWith("0") ? `+62${digits.slice(1)}` : digits}`;
};

export const rentalMapUrl = (rental: Rental) => {
  const query = rental.lat !== undefined && rental.lng !== undefined ? `${rental.lat},${rental.lng}` : `${rental.name}, ${rental.address}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
};
export const sellerProfile = { id: "toko-nusantara", name: "Dimas Motor Bekasi", city: "Bekasi", phone: "0812XXXXXXXX", email: "nama@contoh.com" };
export const formatRupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
export const formatNumber = (value: number) => new Intl.NumberFormat("id-ID").format(value);
export const carHref = (slug: string) => `/mobil/${slug}`;

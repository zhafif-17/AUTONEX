export type Banner = {
  id: string;
  image: string;
  alt: string;
  href?: string;
};

export const bannerImageOptions = [
  {
    value: "/images/home-banner-autonex.png",
    label: "Banner utama AUTONEX",
  },
  {
    value: "/images/toyota-avanza-front-angle-low-view-844132.webp",
    label: "Toyota Avanza",
  },
  {
    value: "/images/honda-hr-v-1.5-e-2021.jpg",
    label: "Honda HR-V",
  },
  {
    value: "/images/mitsubishi-xpander-ultimate-2020.jpg",
    label: "Mitsubishi Xpander",
  },
];

export const defaultBanners: Banner[] = [
  {
    id: "banner-autonex-utama",
    image: "/images/home-banner-autonex.png",
    alt: "Banner AUTONEX: Temukan mobil impian, mulai perjalanan luar biasa.",
  },
];

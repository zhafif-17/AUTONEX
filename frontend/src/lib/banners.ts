export type Banner = {
  id: string;
  image: string;
  alt: string;
  href?: string;
};

export const defaultBanners: Banner[] = [
  {
    id: "banner-autonex-utama",
    image: "/images/home-banner-autonex.png",
    alt: "Banner AUTONEX: Temukan mobil impian, mulai perjalanan luar biasa.",
  },
];

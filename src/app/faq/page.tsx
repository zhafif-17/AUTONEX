import type { Metadata } from "next";
import { FaqPage } from "@/components/faq-page";
import { faqCategories } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "Pertanyaan yang Sering Diajukan",
  description:
    "Jawaban singkat tentang cara menjual dan membeli mobil, inspeksi, simulasi cicilan, tukar tambah, dan akun AUTONEX.",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqCategories.flatMap((category) =>
    category.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: [...item.answer, ...(item.steps ?? [])].join(" "),
      },
    })),
  ),
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqPage />
    </>
  );
}

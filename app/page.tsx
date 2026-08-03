import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";
import { siteMeta } from "@/lib/site";

const socialPreviewImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "Héctor Vargas, Backend Software Developer at hivvan.dev.",
};

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteMeta.title,
    description: siteMeta.description,
    url: "/",
    siteName: siteMeta.name,
    type: "website",
    images: [socialPreviewImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteMeta.title,
    description: siteMeta.description,
    images: [socialPreviewImage],
  },
};

export default HomePage;

import "./globals.css";
import type { Metadata } from "next";

const siteUrl = "https://romit-bhattacharjee.vercel.app";
const title = "Romit Bhattacharjee | Associate Software Engineer – AI & ML";
const description = "Explore Romit Bhattacharjee’s applied AI projects in agentic workflows, document intelligence, RAG, machine learning and Python backend engineering.";
const image = "https://4kdxyuz7qoxapows.public.blob.vercel-storage.com/romit-data-intelligence-hero.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Romit Bhattacharjee | Portfolio",
    title,
    description,
    images: [{ url: image, width: 1254, height: 1254, alt: "Emerald neural network and data intelligence artwork" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

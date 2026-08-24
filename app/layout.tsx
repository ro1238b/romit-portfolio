import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Romit Bhattacharjee | Associate Software Engineer",
  description: "Romit Bhattacharjee — Associate Software Engineer, AI/ML, Generative AI, RAG, LLMs and Computer Vision.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

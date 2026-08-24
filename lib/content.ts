import "server-only";
import { list, put } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";
import type { Content } from "./types";

const BLOB_PATH = "portfolio/content.json";

const BLOB_TOKEN =
  process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.PORTFOLIO_READ_WRITE_TOKEN;

async function localDefault(): Promise<Content> {
  const file = path.join(process.cwd(), "data", "content.default.json");
  return JSON.parse(await fs.readFile(file, "utf8")) as Content;
}

export async function getContent(): Promise<Content> {
  if (!BLOB_TOKEN) return localDefault();

  try {
    const result = await list({
      prefix: BLOB_PATH,
      limit: 10,
      token: BLOB_TOKEN,
    });

    const exact =
      result.blobs.find((b) => b.pathname === BLOB_PATH) ??
      result.blobs[0];

    if (!exact) return localDefault();

    const response = await fetch(exact.url, { cache: "no-store" });

    if (!response.ok) return localDefault();

    return (await response.json()) as Content;
  } catch {
    return localDefault();
  }
}

export async function saveContent(content: Content) {
  if (!BLOB_TOKEN) {
    throw new Error("Blob token is not configured.");
  }

  const blob = await put(
    BLOB_PATH,
    JSON.stringify(content, null, 2),
    {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json; charset=utf-8",
      token: BLOB_TOKEN,
    }
  );

  return blob.url;
}
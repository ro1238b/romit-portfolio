import "server-only";

import { get, list, put } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";
import type { Content } from "./types";

const BLOB_PATH = "portfolio/content.json";

const BLOB_TOKEN =
  process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.PORTFOLIO_READ_WRITE_TOKEN;

const PROJECT_MIGRATION = "2026-12-ai-project-cards";
const projectCards: Content["projects"] = [
  {
    name: "Multi-Agent Retail Returns Management",
    category: "Agentic AI · Proof of Concept",
    description: "A multi-agent prototype for retail returns decision support, coordinating policy checks, visual product verification, fraud risk assessment and refund recommendations.",
    highlights: [
      "Designed specialized agents for policy, visual verification, fraud scoring and LLM-assisted decisions.",
      "Used CLIP embeddings and FAISS retrieval for product-image similarity. The linked public demo uses synthetic embedding vectors.",
      "Combined agent outputs into reviewable recommendations with real-time workflow monitoring."
    ],
    tech: ["Python", "Multi-Agent Workflows", "LLMs", "CLIP", "FAISS", "SSE"],
    githubUrl: "https://github.com/ro1238b/applied-ai-workflows/blob/main/returns_agent.py"
  },
  {
    name: "AI-Powered Invoice Intelligence & EDI Automation",
    category: "Document Intelligence · AI Workflow",
    description: "An end-to-end document intelligence workflow for extracting and validating structured invoice information and preparing EDI for downstream retail systems.",
    highlights: [
      "Used OCR and vision-language models to extract invoice fields and line items from multi-page documents.",
      "Implemented asynchronous OCR, extraction and validation workflows with FastAPI, RabbitMQ and MinIO.",
      "Applied SQL-based business validation, human review and EDI 801 generation for enterprise retail integration. The linked public demo uses synthetic OCR-like text and illustrative export."
    ],
    tech: ["Python", "PaddleOCR", "LLMs", "FastAPI", "RabbitMQ", "MinIO", "SQL", "Docker", "EDI"],
    githubUrl: "https://github.com/ro1238b/applied-ai-workflows/blob/main/invoice_workflow.py"
  }
];

// Add the new cards to existing saved content without overwriting its fields.
// The migration marker is persisted the next time the editor saves content.
function withProjectCards(content: Content): Content {
  const current = content as Content & { appliedPortfolioMigrations?: string[] };
  if (current.appliedPortfolioMigrations?.includes(PROJECT_MIGRATION)) return content;
  const existingNames = new Set(content.projects.map((p) => p.name.trim().toLowerCase()));
  const additions = projectCards.filter((p) => !existingNames.has(p.name.trim().toLowerCase()));
  const migrated: Content & { appliedPortfolioMigrations: string[] } = {
    ...content,
    projects: [...content.projects, ...additions],
    appliedPortfolioMigrations: [...(current.appliedPortfolioMigrations ?? []), PROJECT_MIGRATION]
  };
  return migrated;
}

async function localDefault(): Promise<Content> {
  const file = path.join(
    process.cwd(),
    "data",
    "content.default.json"
  );

  return withProjectCards(JSON.parse(
    await fs.readFile(file, "utf8")
  ) as Content);
}

export async function getContent(): Promise<Content> {
  if (!BLOB_TOKEN) {
    return localDefault();
  }

  try {
    const result = await list({
      prefix: BLOB_PATH,
      limit: 10,
      token: BLOB_TOKEN,
    });

    const exact =
      result.blobs.find(
        (b) => b.pathname === BLOB_PATH
      ) ?? result.blobs[0];

    if (!exact) {
      return localDefault();
    }

    const blob = await get(exact.pathname, {
      access: "private",
      token: BLOB_TOKEN,
    });

    if (!blob) {
      return localDefault();
    }

    const text = await new Response(blob.stream).text();

    return withProjectCards(JSON.parse(text) as Content);
  } catch (error) {
    console.error("Failed to load content from Blob:", error);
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
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
      token: BLOB_TOKEN,
    }
  );

  return blob.url;
}

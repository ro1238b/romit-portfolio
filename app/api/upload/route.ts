import { NextResponse } from "next/server";
import {
  handleUpload,
  type HandleUploadBody,
} from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";

const MEDIA_TOKEN =
  process.env.user_portfolio_media_READ_WRITE_TOKEN;

export async function POST(request: Request) {
  // Only admin can generate upload tokens
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  if (!MEDIA_TOKEN) {
    return NextResponse.json(
      {
        error:
          "Public media Blob token is not configured.",
      },
      { status: 500 }
    );
  }

  try {
    const body =
      (await request.json()) as HandleUploadBody;

    const result = await handleUpload({
      token: MEDIA_TOKEN,
      body,
      request,

      onBeforeGenerateToken: async (
        pathname,
        clientPayload
      ) => {
        const payload = clientPayload
          ? JSON.parse(clientPayload)
          : {};

        const kind =
          payload.kind === "model"
            ? "models"
            : payload.kind === "resume"
              ? "resume"
              : payload.kind === "recommendation"
                ? "recommendation"
                : "videos";

        const safeName = pathname.replace(
          /[^a-zA-Z0-9._-]/g,
          "-"
        );

        return {
          pathname: `portfolio/${kind}/${Date.now()}-${safeName}`,

          // IMPORTANT:
          // This store is PUBLIC
          access: "public",

          allowedContentTypes: [
            // Videos
            "video/mp4",
            "video/webm",
            "video/quicktime",

            // Models / archives
            "application/octet-stream",
            "application/zip",
            "application/x-zip-compressed",
            "application/json",
            "text/plain",

            // Images
            "image/jpeg",
            "image/png",
            "image/webp",

            // Documents
            "application/pdf",
          ],

          maximumSizeInBytes:
            500 * 1024 * 1024,

          tokenPayload: JSON.stringify({
            kind,
          }),
        };
      },

      onUploadCompleted: async ({ blob }) => {
        console.log(
          "Public portfolio upload completed:",
          blob.url
        );
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(
      "Portfolio media upload error:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Upload failed",
      },
      { status: 400 }
    );
  }
}
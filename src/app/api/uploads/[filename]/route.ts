import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

const SAFE_FILENAME = /^[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/;

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!SAFE_FILENAME.test(filename)) {
    return NextResponse.json({ error: "Archivo inválido." }, { status: 400 });
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "webp";
  const filePath = path.join(process.cwd(), "storage", "uploads", filename);

  try {
    const fileBuffer = await readFile(filePath);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404 });
  }
}

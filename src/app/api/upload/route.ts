import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getAdminSession } from "@/lib/auth";

const MAX_INPUT_BYTES = 5 * 1024 * 1024; // Hasta 5 MB de entrada antes de comprimir

function detectImageExtension(buf: Buffer): "png" | "jpg" | "webp" | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Debes adjuntar una imagen." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_INPUT_BYTES) {
      return NextResponse.json(
        { error: "La imagen debe pesar máximo 5 MB." },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageExtension(inputBuffer);
    if (!detected) {
      return NextResponse.json(
        { error: "Formato no permitido. Solo se aceptan imágenes JPG, PNG o WebP." },
        { status: 400 }
      );
    }

    // Comprimir, redimensionar a máx 1200x1200 (respeta 3:4, 4:3, 16:9) y convertir siempre a WebP
    const webpBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1200,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 5 })
      .toBuffer();

    const filename = `promo-${randomUUID()}.webp`;
    const uploadDir = path.join(process.cwd(), "storage", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), webpBuffer);

    return NextResponse.json(
      {
        url: `/api/uploads/${filename}`,
        sizeBytes: webpBuffer.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/upload:", error);
    return NextResponse.json(
      { error: "No fue posible procesar y convertir la imagen." },
      { status: 500 }
    );
  }
}

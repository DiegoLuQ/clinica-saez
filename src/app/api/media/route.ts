import { NextResponse } from "next/server";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface MediaItem {
  url: string;
  name: string;
  folder: string;
  sizeBytes: number;
  modifiedAt: number;
}

async function scanWebpDir(
  absDir: string,
  urlPrefix: string,
  folderName: string,
  recursive: boolean
): Promise<MediaItem[]> {
  const results: MediaItem[] = [];
  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    const fullPath = path.join(absDir, entry.name);
    if (entry.isDirectory() && recursive) {
      const subPrefix = `${urlPrefix}/${entry.name}`;
      const subItems = await scanWebpDir(fullPath, subPrefix, entry.name, true);
      results.push(...subItems);
    } else if (entry.isFile() && /\.webp$/i.test(entry.name)) {
      try {
        const info = await stat(fullPath);
        results.push({
          url: `${urlPrefix}/${entry.name}`,
          name: entry.name,
          folder: folderName,
          sizeBytes: info.size,
          modifiedAt: info.mtimeMs,
        });
      } catch {
        // Ignorar archivo ilegible
      }
    }
  }
  return results;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const cwd = process.cwd();
    const publicWebp = path.join(cwd, "public", "imgs", "webp");
    const runtimeUploads = path.join(cwd, "storage", "uploads");

    const [publicItems, uploadItems] = await Promise.all([
      scanWebpDir(publicWebp, "/imgs/webp", "general", true),
      scanWebpDir(runtimeUploads, "/api/uploads", "subidas", false),
    ]);

    uploadItems.sort((a, b) => b.modifiedAt - a.modifiedAt);
    publicItems.sort((a, b) => {
      if (a.folder !== b.folder) return a.folder.localeCompare(b.folder);
      return a.name.localeCompare(b.name);
    });

    const items = [...publicItems, ...uploadItems];
    return NextResponse.json({ items });
  } catch (error) {
    console.error("Error en GET /api/media:", error);
    return NextResponse.json(
      { error: "No fue posible cargar la biblioteca de imágenes." },
      { status: 500 }
    );
  }
}

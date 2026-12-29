"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

interface MediaItem {
  url: string;
  name: string;
  folder: string;
  sizeBytes: number;
  modifiedAt: number;
}

interface MediaLibraryModalProps {
  title?: string;
  currentUrl?: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export default function MediaLibraryModal({
  title = "Biblioteca de Imágenes WebP",
  currentUrl = "",
  onSelect,
  onClose,
}: MediaLibraryModalProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("todas");

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/media");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No fue posible cargar la biblioteca.");
      } else {
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      setError("Error de conexión al cargar la biblioteca.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const folders = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) {
      counts[item.folder] = (counts[item.folder] ?? 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (folderFilter !== "todas" && item.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [items, search, folderFilter]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1150,
        background: "rgba(20, 28, 18, 0.72)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#faf8f3",
          borderRadius: "20px",
          width: "min(920px, 100%)",
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 28px 64px rgba(0,0,0,0.32)",
          border: "1px solid rgba(200,168,112,0.42)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            padding: "1.25rem 1.5rem 0.9rem",
            borderBottom: "1px solid rgba(56,71,53,0.1)",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "1.18rem", color: "#1f2b1d" }}>
              {title}
            </h3>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.82rem", color: "#5e685c" }}>
              Selecciona cualquier imagen WebP optimizada ({items.length} disponibles).
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={loadMedia}
              disabled={loading}
            >
              Recargar
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={onClose}
            >
              Cerrar ×
            </button>
          </div>
        </div>

        <div
          style={{
            padding: "0.85rem 1.5rem",
            display: "grid",
            gap: "0.65rem",
            borderBottom: "1px solid rgba(56,71,53,0.08)",
            background: "#f4f0e7",
          }}
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar imagen por nombre (ej. peeling, toxina, rinolips...)"
            style={{
              width: "100%",
              padding: "0.55rem 0.85rem",
              borderRadius: "10px",
              border: "1px solid rgba(56,71,53,0.2)",
              background: "#ffffff",
              fontSize: "0.88rem",
            }}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            <button
              type="button"
              className={`admin-toggle-chip ${folderFilter === "todas" ? "is-on" : ""}`}
              onClick={() => setFolderFilter("todas")}
            >
              Todas ({items.length})
            </button>
            {folders.map(([folder, count]) => (
              <button
                key={folder}
                type="button"
                className={`admin-toggle-chip ${folderFilter === folder ? "is-on" : ""}`}
                onClick={() => setFolderFilter(folder)}
              >
                {folder} ({count})
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: "1.15rem 1.5rem 1.5rem",
            overflowY: "auto",
            flex: 1,
          }}
        >
          {loading ? (
            <p style={{ textAlign: "center", color: "#5e685c", padding: "2rem 0" }}>
              Cargando biblioteca WebP...
            </p>
          ) : error ? (
            <p style={{ textAlign: "center", color: "#9b1c1c", padding: "2rem 0" }}>
              {error}
            </p>
          ) : filtered.length === 0 ? (
            <p style={{ textAlign: "center", color: "#5e685c", padding: "2rem 0" }}>
              No se encontraron imágenes WebP con ese filtro.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                gap: "0.9rem",
              }}
            >
              {filtered.map((item) => {
                const isSelected = currentUrl === item.url;
                return (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      onSelect(item.url);
                      onClose();
                    }}
                    title={item.url}
                    style={{
                      textAlign: "left",
                      background: "#ffffff",
                      border: isSelected
                        ? "2px solid #2a3826"
                        : "1px solid rgba(200,168,112,0.35)",
                      borderRadius: "14px",
                      overflow: "hidden",
                      padding: 0,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      boxShadow: isSelected
                        ? "0 8px 20px rgba(42,56,38,0.18)"
                        : "0 4px 12px rgba(36,48,34,0.05)",
                      transition: "transform 0.16s ease, border-color 0.16s ease",
                      fontFamily: "inherit",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "1 / 1",
                        background: "#f2ede2",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0.35rem",
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        loading="lazy"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          width: "auto",
                          height: "auto",
                          borderRadius: "8px",
                          display: "block",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        padding: "0.5rem 0.6rem",
                        display: "grid",
                        gap: "0.18rem",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.74rem",
                          fontWeight: 600,
                          color: "#1f2b1d",
                          lineHeight: 1.25,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.name.replace(/\.webp$/i, "")}
                      </span>
                      <span
                        style={{
                          fontSize: "0.68rem",
                          color: "#6b7669",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "0.35rem",
                        }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.folder}
                        </span>
                        <span style={{ flexShrink: 0 }}>{fmtSize(item.sizeBytes)}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

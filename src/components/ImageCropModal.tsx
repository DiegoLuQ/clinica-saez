"use client";

import { useEffect, useRef, useState } from "react";

interface ImageCropModalProps {
  file: File;
  title?: string;
  aspectRatio?: number; // width / height (ej. 16/10 = 1.6)
  outputWidth?: number;
  outputHeight?: number;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

export default function ImageCropModal({
  file,
  title = "Recortar imagen de categoría",
  aspectRatio = 16 / 10,
  outputWidth = 960,
  outputHeight = 600,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [frameWidth, setFrameWidth] = useState(480);

  const frameHeight = Math.round(frameWidth / aspectRatio);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const updateSize = () => {
      if (frameRef.current) {
        setFrameWidth(frameRef.current.clientWidth || 480);
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Escala base para cubrir completamente el marco ("cover")
  const getBaseScale = () => {
    if (!imgSize) return 1;
    const scaleX = frameWidth / imgSize.w;
    const scaleY = frameHeight / imgSize.h;
    return Math.max(scaleX, scaleY);
  };

  const clampOffset = (nextX: number, nextY: number, currentZoom: number) => {
    if (!imgSize) return { x: 0, y: 0 };
    const totalScale = getBaseScale() * currentZoom;
    const drawnW = imgSize.w * totalScale;
    const drawnH = imgSize.h * totalScale;
    const maxX = Math.max(0, (drawnW - frameWidth) / 2);
    const maxY = Math.max(0, (drawnH - frameHeight) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, zoom));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleConfirm = async () => {
    if (!imgRef.current || !imgSize) return;
    setExporting(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outputWidth, outputHeight);

      const ratio = outputWidth / frameWidth;
      const totalScale = getBaseScale() * zoom;
      const drawnW = imgSize.w * totalScale * ratio;
      const drawnH = imgSize.h * totalScale * ratio;
      const drawX = (outputWidth - drawnW) / 2 + offset.x * ratio;
      const drawY = (outputHeight - drawnH) / 2 + offset.y * ratio;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(imgRef.current, drawX, drawY, drawnW, drawnH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92)
      );
      if (!blob) return;

      const baseName = file.name.replace(/\.[^.]+$/, "") || "categoria";
      const croppedFile = new File([blob], `${baseName}-crop.jpg`, {
        type: "image/jpeg",
      });
      onConfirm(croppedFile);
    } finally {
      setExporting(false);
    }
  };

  const totalScale = getBaseScale() * zoom;
  const renderedW = imgSize ? imgSize.w * totalScale : 0;
  const renderedH = imgSize ? imgSize.h * totalScale : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(20, 28, 18, 0.72)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !exporting) onCancel();
      }}
    >
      <div
        style={{
          background: "#faf8f3",
          borderRadius: "20px",
          width: "min(560px, 100%)",
          padding: "1.5rem",
          boxShadow: "0 28px 64px rgba(0,0,0,0.32)",
          border: "1px solid rgba(200,168,112,0.4)",
          display: "grid",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "1.15rem", color: "#1f2b1d" }}>
              {title}
            </h3>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.82rem", color: "#5e685c" }}>
              Arrastra para encuadrar y usa el zoom · Salida uniforme{" "}
              <strong>
                {outputWidth} × {outputHeight} px
              </strong>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={onCancel}
            disabled={exporting}
          >
            Cerrar ×
          </button>
        </div>

        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: `${outputWidth} / ${outputHeight}`,
            borderRadius: "14px",
            overflow: "hidden",
            background: "#1b2419",
            border: "2px solid rgba(200,168,112,0.7)",
            cursor: dragging ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
          }}
        >
          {imageUrl && (
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Vista previa de recorte"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
                setZoom(1);
                setOffset({ x: 0, y: 0 });
                if (frameRef.current) {
                  setFrameWidth(frameRef.current.clientWidth || 480);
                }
              }}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: renderedW ? `${renderedW}px` : "100%",
                height: renderedH ? `${renderedH}px` : "100%",
                maxWidth: "none",
                maxHeight: "none",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Guías suaves de tercios */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
              backgroundSize: "33.333% 33.333%",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.2)",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <span style={{ fontSize: "0.82rem", color: "#4d584b", fontWeight: 600 }}>
            Zoom
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom de la imagen"
            style={{ flex: 1, accentColor: "#2a3826" }}
          />
          <span
            style={{
              fontSize: "0.8rem",
              color: "#5e685c",
              minWidth: "38px",
              textAlign: "right",
            }}
          >
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
          >
            Centrar
          </button>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.65rem",
          }}
        >
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={onCancel}
            disabled={exporting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleConfirm}
            disabled={exporting || !imgSize}
          >
            {exporting ? "Recortando..." : "Recortar y subir"}
          </button>
        </div>
      </div>
    </div>
  );
}

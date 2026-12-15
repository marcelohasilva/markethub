"use client";

import { useEffect, useRef, useState } from "react";
import { FiCamera, FiImage, FiUpload } from "react-icons/fi";

type StoreMediaCropperProps = {
  kind: "logo" | "banner";
  currentUrl?: string | null;
  onFileReady: (file: File | null) => void;
};

const dimensions = {
  logo: { width: 400, height: 400, label: "Foto de perfil" },
  banner: { width: 1600, height: 400, label: "Capa da loja" },
};

export default function StoreMediaCropper({
  kind,
  currentUrl,
  onFileReady,
}: StoreMediaCropperProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState("");
  const config = dimensions[kind];

  useEffect(() => {
    return () => {
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
      }
    };
  }, [sourceUrl]);

  function selectFile(file?: File) {
    setError("");

    if (!file) {
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Use uma imagem JPG, PNG ou WebP.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("A imagem deve ter no máximo 10 MB.");
      return;
    }

    if (sourceUrl) {
      URL.revokeObjectURL(sourceUrl);
    }

    setSourceUrl(URL.createObjectURL(file));
    setZoom(1);
    setPositionX(50);
    setPositionY(50);
  }

  async function prepareFile() {
    if (!sourceUrl) {
      return;
    }

    setIsPreparing(true);
    setError("");

    try {
      const image = new Image();
      image.src = sourceUrl;
      await image.decode();

      const canvas = document.createElement("canvas");
      canvas.width = config.width;
      canvas.height = config.height;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Não foi possível preparar a imagem.");
      }

      const scale = Math.max(
        config.width / image.naturalWidth,
        config.height / image.naturalHeight,
      ) * zoom;
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const extraX = Math.max(0, drawWidth - config.width);
      const extraY = Math.max(0, drawHeight - config.height);
      const drawX = -extraX * (positionX / 100);
      const drawY = -extraY * (positionY / 100);

      context.drawImage(image, drawX, drawY, drawWidth, drawHeight);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) =>
            result
              ? resolve(result)
              : reject(new Error("Não foi possível recortar a imagem.")),
          "image/jpeg",
          0.92,
        );
      });

      onFileReady(
        new File([blob], `${kind}.jpg`, {
          type: "image/jpeg",
        }),
      );
    } catch (prepareError) {
      setError(
        prepareError instanceof Error
          ? prepareError.message
          : "Não foi possível preparar a imagem.",
      );
    } finally {
      setIsPreparing(false);
    }
  }

  const previewUrl = sourceUrl || currentUrl;
  const isBanner = kind === "banner";

  return (
    <div className="rounded-xl border border-[#E4E8F3] bg-[#FBFCFF] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#1B2744]">{config.label}</p>
          <p className="mt-1 text-sm font-semibold text-[#5B34E8]">
            {isBanner
              ? "Use 1600 x 400 px — proporção 4:1"
              : "Use 400 x 400 px — imagem quadrada"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {isBanner
              ? "A imagem será recortada automaticamente para essa medida."
              : "A imagem será recortada automaticamente para esse quadrado."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#F1EEFF] px-4 text-sm font-bold text-[#5B34E8] transition hover:bg-[#E5DEFF]"
        >
          {isBanner ? <FiImage /> : <FiCamera />}
          {previewUrl ? "Trocar imagem" : "Adicionar imagem"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => selectFile(event.target.files?.[0])}
      />

      <div
        className={
          isBanner
            ? "mt-4 aspect-[4/1] overflow-hidden rounded-xl bg-gradient-to-r from-[#6B3CF1] to-[#1A7FF0]"
            : "mt-4 h-44 overflow-hidden rounded-xl bg-[#EEF0F7]"
        }
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={`Prévia da ${config.label.toLowerCase()}`}
            className={
              isBanner
                ? "h-full w-full object-cover"
                : "h-full w-full object-cover"
            }
            style={{
              transform: sourceUrl ? `scale(${zoom})` : undefined,
              objectPosition: sourceUrl
                ? `${positionX}% ${positionY}%`
                : "center",
            }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-white">
            {isBanner ? <FiImage className="h-8 w-8" /> : <FiCamera className="h-8 w-8" />}
            <span className="mt-2 text-sm font-semibold">
              Nenhuma imagem selecionada
            </span>
          </div>
        )}
      </div>

      {sourceUrl ? (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="text-xs font-semibold text-gray-600">
            Zoom
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="mt-1 w-full accent-[#6B3DF2]"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Posição horizontal
            <input
              type="range"
              min="0"
              max="100"
              value={positionX}
              onChange={(event) => setPositionX(Number(event.target.value))}
              className="mt-1 w-full accent-[#6B3DF2]"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Posição vertical
            <input
              type="range"
              min="0"
              max="100"
              value={positionY}
              onChange={(event) => setPositionY(Number(event.target.value))}
              className="mt-1 w-full accent-[#6B3DF2]"
            />
          </label>
        </div>
      ) : null}

      {sourceUrl ? (
        <button
          type="button"
          onClick={prepareFile}
          disabled={isPreparing}
          className="mt-4 flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#6B3DF2] px-4 text-sm font-bold text-white transition hover:bg-[#582ED9] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiUpload />
          {isPreparing ? "Preparando..." : "Aplicar recorte"}
        </button>
      ) : null}

      {error ? (
        <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>
      ) : null}
    </div>
  );
}

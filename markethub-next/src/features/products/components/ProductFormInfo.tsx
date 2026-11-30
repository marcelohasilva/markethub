
"use client";

import { useEffect, useState } from "react";
import {
  FiChevronDown,
  FiSend,
  FiStar,
  FiImage,
  FiVideo,
  FiTrash2,
  FiCheck,
} from "react-icons/fi";

interface ProductFormInfoProps {
  name: string;
  price: number | "";
  stock: number | "";
  description: string;
  categoryId: string;
  featured: boolean;

  mediaFiles: File[];
  coverIndex: number;
  isSubmitting: boolean;

  onAddMedia: (files: File[]) => void;
  onRemoveMedia: (index: number) => void;
  onSetCover: (index: number) => void;

  onNameChange: (value: string) => void;
  onPriceChange: (value: number | "") => void;
  onStockChange: (value: number | "") => void;
  onDescriptionChange: (value: string) => void;
  onCategoryIdChange: (value: string) => void;
  onToggleFeatured: () => void;
  descriptionLength: number;
}

export default function ProductFormInfo({
  name,
  price,
  stock,
  description,
  categoryId,
  featured,
  mediaFiles,
  coverIndex,
  isSubmitting,
  onAddMedia,
  onRemoveMedia,
  onSetCover,
  onNameChange,
  onPriceChange,
  onStockChange,
  onDescriptionChange,
  onCategoryIdChange,
  onToggleFeatured,
  descriptionLength,
}: ProductFormInfoProps) {
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    const urls = mediaFiles.map((file) => URL.createObjectURL(file));

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [mediaFiles]);

  return (
    <section className="p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#7B2FFF] to-[#0B78F6] text-sm font-bold text-white">
          2
        </span>

        <h2 className="text-lg font-bold text-[#4D22F2]">
          Informações do produto
        </h2>
      </div>

      <div className="space-y-5">
        {/* NOME */}
        <div>
          <label className="text-sm font-bold text-[#1B2744]">
            Nome do Produto
          </label>

          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#DDE3F0] px-4 text-sm text-[#1B2744] outline-none transition focus:border-[#6B3DF2] focus:ring-2 focus:ring-[#6B3DF2]/10"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
          />
        </div>

        {/* PREÇO */}
        <div>
          <label className="text-sm font-bold text-[#1B2744]">
            Preço
          </label>

          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#DDE3F0] px-4 text-sm text-[#1B2744] outline-none transition focus:border-[#6B3DF2] focus:ring-2 focus:ring-[#6B3DF2]/10"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) =>
              onPriceChange(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </div>

        {/* ESTOQUE */}
        <div>
          <label className="text-sm font-bold text-[#1B2744]">
            Estoque
          </label>

          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#DDE3F0] px-4 text-sm text-[#1B2744] outline-none transition focus:border-[#6B3DF2] focus:ring-2 focus:ring-[#6B3DF2]/10"
            type="number"
            min="0"
            value={stock}
            onChange={(e) =>
              onStockChange(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </div>

        {/* DESCRIÇÃO */}
        <div>
          <label className="text-sm font-bold text-[#1B2744]">
            Descrição
          </label>

          <textarea
            className="mt-2 min-h-[138px] w-full resize-none rounded-lg border border-[#DDE3F0] px-4 py-4 text-sm leading-6 text-[#1B2744] outline-none transition focus:border-[#6B3DF2] focus:ring-2 focus:ring-[#6B3DF2]/10"
            maxLength={5000}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
          />

          <p className="mt-[-28px] pr-4 text-right text-xs text-[#68748F]">
            {descriptionLength}/5000
          </p>
        </div>

        {/* GALERIA DE MÍDIAS */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm font-bold text-[#1B2744]">
              Fotos e vídeos do produto
            </label>

            <span className="text-xs text-[#68748F]">
              {mediaFiles.length} arquivo(s)
            </span>
          </div>

          <div className="mt-2 rounded-xl border-2 border-dashed border-[#DDE3F0] bg-[#FAFBFF] p-5">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1EEFF] text-[#5F2CF2]">
                <FiImage className="h-6 w-6" />
              </div>

              <p className="mt-3 text-sm font-bold text-[#1B2744]">
                Adicione fotos e vídeos
              </p>

              <p className="mt-1 text-xs text-[#68748F]">
                Selecione vários arquivos de uma vez.
              </p>

              <label className="mt-4 cursor-pointer rounded-lg bg-gradient-to-r from-[#7B2FFF] to-[#0B78F6] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
                Adicionar mídias

                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);

                    if (files.length > 0) {
                      onAddMedia(files);
                    }

                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>

          {/* ARQUIVOS SELECIONADOS */}
          {mediaFiles.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {mediaFiles.map((file, index) => {
                const isImage = file.type.startsWith("image/");
                const isCover = index === coverIndex;

                return (
                  <div
                    key={`${file.name}-${index}`}
                    className={`relative overflow-hidden rounded-xl border-2 ${
                      isCover
                        ? "border-[#5F2CF2]"
                        : "border-[#E3E7F1]"
                    }`}
                  >
                    <div className="flex h-32 items-center justify-center bg-[#F7F8FC]">
                      {isImage ? (
                        previewUrls[index] ? (
                          <img
                            src={previewUrls[index]}
                            alt={file.name}
                            className="h-full w-full object-cover"
                          />
                        ) : null
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-[#5F2CF2]">
                          <FiVideo className="h-9 w-9" />
                          <span className="text-xs font-semibold">
                            Vídeo
                          </span>
                        </div>
                      )}
                    </div>

                    {isCover && (
                      <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-[#5F2CF2] px-2 py-1 text-[10px] font-bold text-white">
                        <FiCheck />
                        CAPA
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveMedia(index)}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-500 shadow hover:bg-red-50"
                      aria-label="Remover arquivo"
                    >
                      <FiTrash2 />
                    </button>

                    <div className="p-2">
                      <p
                        className="truncate text-xs font-semibold text-[#1B2744]"
                        title={file.name}
                      >
                        {file.name}
                      </p>

                      {isImage ? (
                        <button
                          type="button"
                          disabled={isCover}
                          onClick={() => onSetCover(index)}
                          className={`mt-2 w-full rounded-md px-2 py-2 text-xs font-bold ${
                            isCover
                              ? "bg-[#F1EEFF] text-[#5F2CF2]"
                              : "bg-[#F3F5FA] text-[#68748F] hover:bg-[#EAE7FF]"
                          }`}
                        >
                          {isCover ? "Imagem de capa" : "Definir como capa"}
                        </button>
                      ) : (
                        <p className="mt-2 text-center text-xs text-[#68748F]">
                          Mídia adicional
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-[#68748F]">
            Escolha uma imagem como capa. Ela será utilizada como imagem
            principal do produto. Os vídeos serão exibidos como mídias
            adicionais.
          </p>
        </div>

        {/* CATEGORIA */}
        <div>
          <label className="text-sm font-bold text-[#1B2744]">
            Categoria (ID)
          </label>

          <div className="mt-2 flex h-12 items-center justify-between rounded-lg border border-[#DDE3F0] px-4">
            <input
              value={categoryId}
              onChange={(e) => onCategoryIdChange(e.target.value)}
              placeholder="Opcional"
              className="min-w-0 flex-1 text-sm text-[#1B2744] outline-none"
            />

            <FiChevronDown className="h-5 w-5 text-[#68748F]" />
          </div>
        </div>

        {/* DESTAQUE */}
        <div className="flex flex-col gap-4 rounded-lg border border-[#E4E8F3] bg-[#F8FAFE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <FiStar className="h-6 w-6 fill-[#FFB31A] text-[#FFB31A]" />

            <div>
              <p className="text-sm font-bold text-[#1B2744]">
                Produto em destaque
              </p>

              <p className="mt-1 text-sm text-[#68748F]">
                Produtos em destaque aparecem na home e coleções especiais.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleFeatured}
            className={`relative h-7 w-12 rounded-full transition cursor-pointer ${
              featured ? "bg-[#5F2CF2]" : "bg-[#D9DEE9]"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                featured ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* PUBLICAR */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-[52px] w-full items-center justify-center cursor-pointer gap-3 rounded-lg bg-gradient-to-r from-[#7B2FFF] to-[#0B78F6] text-base font-bold text-white shadow-[0_14px_28px_rgba(80,70,230,0.22)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSend className="h-5 w-5" />

          {isSubmitting ? "Enviando mídias e cadastrando..." : "Publicar Produto"}
        </button>
      </div>
    </section>
  );
}

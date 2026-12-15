
"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FiBarChart2,
  FiBriefcase,
  FiGrid,
  FiSend,
  FiSettings,
  FiShoppingBag,
  FiTag,
  FiUsers,
} from "react-icons/fi";

import ProductFooterInfo from "./ProductFooterInfo";
import ProductFormInfo from "./ProductFormInfo";
import ProductFormLink from "./ProductFormLink";
import ProductHeader from "./ProductHeader";
import ProductHero from "./ProductHero";
import ProductPreview from "./ProductPreview";
import ProductSidebar, {
  type SidebarItem,
  type SidebarTab,
} from "./ProductSidebar";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

const DEFAULT_CATEGORY_ID = "66cc74a5-ab16-44b9-9e92-48e25cffa41e";

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", Icon: FiGrid, to: "/dashboard" },
  { label: "Produtos", Icon: FiTag, to: "/produtos" },
  { label: "Pedidos", Icon: FiShoppingBag, to: "/pedidos" },
  { label: "Clientes", Icon: FiUsers, to: "/clientes" },
  { label: "Financeiro", Icon: FiBriefcase, to: "/financeiro" },
  { label: "Marketing", Icon: FiSend, to: "/marketing" },
  { label: "Relatórios", Icon: FiBarChart2, to: "/relatorios" },
  { label: "Configurações", Icon: FiSettings, to: "/configuracoes" },
];

const configTabs: SidebarTab[] = [
  { label: "Todos os Produtos", to: "/produtos" },
  { label: "Cadastrar Produto", to: "/cadastrarproduto" },
  { label: "Importados", to: "/produtos/importados" },
  { label: "Coleções", to: "/produtos/colecoes" },
  { label: "Configurações da Loja", to: "/configuracoes" },
];

export default function ProductForm() {
  const router = useRouter();
  const pathname = usePathname();

  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(true);

  const [productUrl, setProductUrl] = useState(
    "https://shopee.com.br/Fone-de-Ouvido-Bluetooth-SoundMax-H30-i.123456789.987654321",
  );

  const [name, setName] = useState(
    "Fone de Ouvido Bluetooth SoundMax H30",
  );

  const [price, setPrice] = useState<number | "">(199.9);
  const [stock, setStock] = useState<number | "">(10);

  const [description, setDescription] = useState(
    "Desfrute de um som potente e envolvente com o SoundMax H30.\nConforto, bateria de longa duração e conectividade bluetooth para o seu dia a dia.\nCompatível com smartphones, tablets e notebooks.",
  );

  const [featured, setFeatured] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  function handleAddMedia(files: File[]) {
    const validFiles = files.filter(
      (file) =>
        file.type.startsWith("image/") ||
        file.type.startsWith("video/"),
    );

    if (validFiles.length !== files.length) {
      setFormMessage("Selecione somente imagens ou vídeos.");
    }

    setMediaFiles((current) => {
      const updated = [...current, ...validFiles];

      if (current.length === 0) {
        const firstImageIndex = updated.findIndex((file) =>
          file.type.startsWith("image/"),
        );

        setCoverIndex(firstImageIndex >= 0 ? firstImageIndex : 0);
      }

      return updated;
    });
  }

  function handleRemoveMedia(index: number) {
    setMediaFiles((current) => {
      const updated = current.filter((_, i) => i !== index);

      setCoverIndex((currentCover) => {
        if (updated.length === 0) return 0;

        if (index === currentCover) {
          const firstImageIndex = updated.findIndex((file) =>
            file.type.startsWith("image/"),
          );

          return firstImageIndex >= 0 ? firstImageIndex : 0;
        }

        if (index < currentCover) return currentCover - 1;

        return currentCover;
      });

      return updated;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (
      !productUrl.trim() ||
      !name.trim() ||
      price === "" ||
      stock === "" ||
      !description.trim()
    ) {
      setFormMessage("Preencha todos os campos obrigatórios.");
      return;
    }

    if (Number(price) <= 0 || Number(stock) <= 0) {
      setFormMessage("O preço e o estoque devem ser maiores que 0.");
      return;
    }

    if (mediaFiles.length > 0) {
      if (
        coverIndex < 0 ||
        !mediaFiles[coverIndex]?.type.startsWith("image/")
      ) {
        setFormMessage("Escolha uma imagem para ser a capa do produto.");
        return;
      }
    }

    const token = localStorage.getItem("api_token");

    if (!token) {
      setFormMessage("Você precisa estar logado para cadastrar produtos!");
      return;
    }

    setIsSubmitting(true);

    try {
      const uploadedMedia = [];

      // Envia cada foto ou vídeo para o backend.
      for (let index = 0; index < mediaFiles.length; index++) {
        const file = mediaFiles[index];

        const formData = new FormData();
        formData.append("file", file);

        const uploadResponse = await fetch(
          `${API_BASE_URL}/v1/products/upload-media`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          },
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || `Erro ao enviar o arquivo ${file.name}.`,
          );
        }

        const mediaUrl = uploadData.url ?? uploadData.secure_url;

        if (!mediaUrl) {
          throw new Error(
            `O servidor não retornou a URL do arquivo ${file.name}.`,
          );
        }

        uploadedMedia.push({
          url: mediaUrl,
          mediaType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
          isCover: index === coverIndex,
          order: index,
        });
      }

      // Cria o produto com as URLs retornadas pelo Cloudinary.
      const payload = {
        productUrl: productUrl.trim(),
        name: name.trim(),
        price: Number(price),
        stock: Number(stock),
        description: description.trim(),
        categoryId: DEFAULT_CATEGORY_ID,
        media: uploadedMedia,
      };

      const response = await fetch(`${API_BASE_URL}/v1/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Erro ao cadastrar produto.",
        );
      }

      setFormMessage("Produto cadastrado com sucesso!");

      setName("");
      setPrice("");
      setStock("");
      setDescription("");
      setProductUrl("");
      setMediaFiles([]);
      setCoverIndex(0);
      setFeatured(false);

      router.push("/loja");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro ao conectar ao servidor.";

      setFormMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const compactDescription = useMemo(
    () =>
      description
        .split("\n")
        .filter(Boolean)
        .slice(0, 2)
        .join(" "),
    [description],
  );

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#121A33]">
      <ProductHeader
        onToggleMenu={() => setIsMenuOpen((open) => !open)}
        onNavigateHome={() => router.push("/")}
        onNavigateFavoritos={() => router.push("/favoritos")}
        onNavigateCarrinho={() => router.push("/carrinho")}
      />

      <div className="flex">
        <ProductSidebar
          items={sidebarItems}
          tabs={configTabs}
          pathname={pathname}
          isMenuOpen={isMenuOpen}
          isConfigOpen={isConfigOpen}
          onToggleConfig={() => setIsConfigOpen((open) => !open)}
          onCloseMenu={() => setIsMenuOpen(false)}
          onNavigate={(to) => router.push(to)}
        />

        {isMenuOpen ? (
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 z-40 cursor-pointer bg-[#121A33]/30 lg:hidden"
          />
        ) : null}

        <main className="min-w-0 flex-1">
          <ProductHero />

          <div className="grid gap-6 p-5 lg:gap-5 lg:p-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
            <form
              onSubmit={handleSubmit}
              className="overflow-hidden rounded-xl border border-[#E3E7F1] bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]"
            >
              {formMessage && (
                <p
                  role="status"
                  className="mb-4 rounded-lg bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-800"
                >
                  {formMessage}
                </p>
              )}
              <ProductFormLink
                productUrl={productUrl}
                onChange={setProductUrl}
                onClear={() => setProductUrl("")}
                onImport={() => undefined}
              />

              <ProductFormInfo
                name={name}
                price={price}
                stock={stock}
                description={description}
                featured={featured}
                mediaFiles={mediaFiles}
                coverIndex={coverIndex}
                isSubmitting={isSubmitting}
                onAddMedia={handleAddMedia}
                onRemoveMedia={handleRemoveMedia}
                onSetCover={setCoverIndex}
                onNameChange={setName}
                onPriceChange={setPrice}
                onStockChange={setStock}
                onDescriptionChange={setDescription}
                onToggleFeatured={() => setFeatured((value) => !value)}
                descriptionLength={description.length}
              />
            </form>

            <aside className="space-y-5">
              <ProductPreview
                name={name}
                price={price}
                compactDescription={compactDescription}
                mediaFiles={mediaFiles}
                coverIndex={coverIndex}
              />

              <ProductFooterInfo />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

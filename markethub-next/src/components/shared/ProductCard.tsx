"use client";

import { useState } from "react";
import { FaStar, FaRegStar } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { selectProductImageUrl } from "@/utils/product-images";

export interface ProductImage {
  id: string;
  imageUrl: string;
  productId: string;
  isCover?: boolean;
  order?: number;
  mediaType?: string;
  createdAt?: string;
}

export interface Product {
  id: string | number;
  name: string;
  price: number | string;
  description?: string;
  productUrl?: string | null;
  images?: ProductImage[];
}

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  function handleNavigate() {
    router.push(`/produto/${product.id}`);
  }

  const displayImage = selectProductImageUrl(product.images);

  const parsedPrice = Number(product.price) || 0;

  return (
    <article
      onClick={handleNavigate}
      className="group h-full cursor-pointer"
      aria-label={`Ver ${product.name}`}
    >
      <div className="flex h-full w-full flex-col rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-[#111]">
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#f7f8fa] p-3 dark:bg-[#1b1b1b]">
          {displayImage && !imageError ? (
            <img
              src={displayImage}
              alt={product.name}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <span className="text-sm text-gray-500 dark:text-gray-300">
              Sem imagem
            </span>
          )}
        </div>

        <h3 className="mt-3 min-h-[40px] line-clamp-2 text-sm font-medium leading-5 text-[#1A1C27] dark:text-gray-100">
          {product.name}
        </h3>

        <div className="my-1 flex gap-1 text-indigo-500" aria-label="Avaliação 4 de 5">
          <FaStar />
          <FaStar />
          <FaStar />
          <FaStar />
          <FaRegStar />
        </div>

        <p className="text-sm font-bold text-[#1A1C27] dark:text-gray-100">
          R$ {parsedPrice.toFixed(2)} no Pix
        </p>

        <p className="text-xs text-gray-600 dark:text-gray-300">
          ou 2x de R$ {(parsedPrice / 2).toFixed(2)}
        </p>
      </div>
    </article>
  );
}

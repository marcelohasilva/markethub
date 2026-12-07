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
    <div onClick={handleNavigate} className="cursor-pointer">
      <div className="w-full bg-white rounded-2xl shadow-lg p-3 md:max-w-[220px]">
        <div className="relative /*bg-[#E0E0E0] rounded-xl*/ h-[160px] md:h-[180px] flex items-center justify-center overflow-hidden">
          {displayImage && !imageError ? (
            <img
              src={displayImage}
              alt={product.name} 
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-[120px] md:h-[140px] w-full object-contain hover:scale-110 transition duration-300"
            />
          ) : (
            <span className="text-sm text-gray-500">
              Sem imagem
            </span>
          )}
        </div>

        <h3 className="text-sm font-medium text-[#1A1C27] mt-3 line-clamp-2 min-h-[40px]">
          {product.name}
        </h3>

        <div className="flex gap-1 text-indigo-500 my-1">
          <FaStar />
          <FaStar />
          <FaStar />
          <FaStar />
          <FaRegStar />
        </div>

        <p className="text-sm font-bold text-[#1A1C27]">
          R$ {parsedPrice.toFixed(2)} no Pix
        </p>

        <p className="text-xs text-gray-600">
          ou 2x de R$ {(parsedPrice / 2).toFixed(2)}
        </p>
      </div>
    </div>
  );
}

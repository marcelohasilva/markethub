
"use client";

import { useRef, useState } from "react";
import { API_BASE_URL } from "@/lib/stores";

interface ButtonCartProps {
  productId: string;
  userId?: string | null;
  storeId?: number;
  className?: string;
  label?: string;
}

const ButtonCart = ({
  productId,
  className,
  label,
}: ButtonCartProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const isAddingRef = useRef(false);

  const handleAddToCart = async () => {
    if (isAddingRef.current) {
      return;
    }

    isAddingRef.current = true;
    setIsAdding(true);

    try {
      const token = localStorage.getItem("api_token");

      if (!token) {
        alert("Faça login para adicionar ao carrinho.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/v1/carts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId,
          }),
        }
      );

      const result =
        response.status === 204
          ? null
          : await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message || "Erro ao adicionar ao carrinho."
        );
      }

      alert("Produto adicionado ao carrinho!");
    } catch (error) {
      console.error("Erro ao adicionar produto:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Não foi possível adicionar o produto ao carrinho."
      );
    } finally {
      isAddingRef.current = false;
      setIsAdding(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isAdding}
      aria-busy={isAdding}
      className={
        `${className || "cursor-pointer bg-white py-4 px-6 rounded text-gray-800 font-semibold border border-gray-300 shadow-md mt-4 transition hover:bg-gray-50 hover:shadow-lg"} disabled:cursor-not-allowed disabled:opacity-60`
      }
    >
      {label || "Adicionar ao carrinho"}
    </button>
  );
};

export default ButtonCart;

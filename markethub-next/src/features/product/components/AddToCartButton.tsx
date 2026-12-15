
"use client";

import { useRef, useState } from "react";
import { API_BASE_URL } from "@/lib/stores";

interface ButtonCartProps {
  productId: string;
  userId?: string | null;
  storeId?: number;
  className?: string;
  label?: string;
  disabledReason?: string;
}

const ButtonCart = ({
  productId,
  className,
  label,
  disabledReason,
}: ButtonCartProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "added" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const isAddingRef = useRef(false);

  const handleAddToCart = async () => {
    if (isAddingRef.current) {
      return;
    }

    isAddingRef.current = true;
    setIsAdding(true);
    setStatus("idle");
    setMessage("");

    try {
      const token = localStorage.getItem("api_token");

      if (!token) {
        setStatus("error");
        setMessage("Faça login para adicionar ao carrinho.");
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

      setStatus("added");
      setMessage("Produto adicionado ao carrinho");
    } catch (error) {
      console.error("Erro ao adicionar produto:", error);

      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível adicionar o produto ao carrinho.",
      );
    } finally {
      isAddingRef.current = false;
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isAdding || Boolean(disabledReason)}
        aria-busy={isAdding}
        className={
          `${className || "cursor-pointer bg-white py-4 px-6 rounded text-gray-800 font-semibold border border-gray-300 shadow-md mt-4 transition hover:bg-gray-50 hover:shadow-lg"} disabled:cursor-not-allowed disabled:opacity-60`
        }
      >
        {disabledReason
          ? "Seu próprio produto"
          : status === "added"
            ? "✓ Produto no carrinho"
            : label || "Adicionar ao carrinho"}
      </button>
      {(disabledReason || message) && (
        <p
          role="status"
          className={
            status === "added"
              ? "text-sm font-semibold text-green-700"
              : "text-sm font-semibold text-red-600"
          }
        >
          {disabledReason || message}
        </p>
      )}
    </div>
  );
};

export default ButtonCart;

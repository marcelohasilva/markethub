"use client";

import { useState, useEffect } from "react";
import HeaderMain from "@/components/layout/HeaderMain";
import ProductCard, { type Product } from "@/components/shared/ProductCard";
import HomeCarousel from "./components/HomeCarousel";
import HomeMarketplaces from "./components/HomeMarketplaces";
import HomeCategories from "./components/HomeCategories";
import HomeFooter from "./components/HomeFooter";
import { API_BASE_URL } from "@/lib/stores";

    const Home = () => {
        const[products, setProducts] = useState<Product[]>([])

       useEffect(() => {
  async function loadProducts() {
    try {
      const token = localStorage.getItem("api_token");
      const headers: HeadersInit = token
        ? { Authorization: `Bearer ${token}` }
        : {};

      const response = await fetch(
        `${API_BASE_URL}/v1/products`,
        {
          cache: "no-store",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const list = Array.isArray(data)
        ? data
        : data?.data ?? [];

      const filtered = list.filter((item: Product) => {
        const name = String(item?.name ?? "").toLowerCase();
        return name && !name.includes("adicionar produto");
      });

      setProducts(filtered);
    } catch (err) {
      console.error("Erro ao buscar produtos:", err);
    }
  }

  loadProducts();
}, []);


        return(
            <>
                    <HeaderMain />
                    <div className="min-h-screen">
                            <div className="w-full px-4 md:px-8 lg:px-[97px]">
                                <HomeCarousel />
                                <div className="mt-8 flex items-center justify-between">
                                    <h1 className="text-[#282729] text-xl md:text-3xl font-bold">
                                        Destaques
                                    </h1>
                                    <button
                                        type="button"
                                        className="text-sm font-semibold text-[#6B3DF2] hover:opacity-80"
                                    >
                                        Ver todos
                                    </button>
                                </div>
                                <div className="mt-4 grid grid-cols-2 gap-4 pb-10 sm:grid-cols-3 md:grid-cols-4 lg:max-w-[1164px] lg:grid-cols-5 lg:min-[1610px]:max-w-[1400px] lg:min-[1610px]:grid-cols-6">
                                    {products.map(product => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))}
                                </div>
                                <HomeMarketplaces />
                                <HomeCategories />
                            </div>
                        </div>
                        <HomeFooter />
            </>
        
        )
    }

    export default Home;

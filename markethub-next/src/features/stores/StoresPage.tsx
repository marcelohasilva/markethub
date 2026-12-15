"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchAllStores } from "@/lib/stores";
import StoresFilters from "./components/StoresFilters";
import StoresGrid from "./components/StoresGrid";
import StoresHeader from "./components/StoresHeader";
import StoresPagination from "./components/StoresPagination";
import StoresTabs from "./components/StoresTabs";
import type { StoreDisplay } from "./types/store-display";

export default function StoresPage() {
  const router = useRouter();
  const [stores, setStores] = useState<StoreDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Todas as lojas");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("Todas");
  const [location, setLocation] = useState("Todas");
  const [sortBy, setSortBy] = useState("Mais relevantes");
  const [officialOnly, setOfficialOnly] = useState(false);

  useEffect(() => {
    async function loadStores() {
      try {
        const token = localStorage.getItem("api_token") ?? undefined;
        const data = await fetchAllStores(token);
        setStores(data.map((store) => ({
          ...store,
          logo: store.logo || store.name?.slice(0, 1)?.toUpperCase() || "M",
          rating: 0,
          reviews: 0,
          category: store.description || "Loja",
          tags: [],
          products: store.products?.length ?? 0,
          sales: 0,
          location: "",
          state: "",
          coverImage: store.banner || "",
          verified: false,
          badge: undefined,
        })));
      } catch {
        setError("Erro ao carregar lojas");
        setStores([]);
      } finally {
        setLoading(false);
      }
    }
    loadStores();
  }, []);

  return (
    <div className="stores-page min-h-screen bg-[#fbfcff]">
      <div className="mx-auto max-w-[1690px] px-4 pb-24 pt-7 md:px-7 md:pb-10 md:pt-11 lg:px-[60px]">
        <div className="space-y-5 md:space-y-8 lg:space-y-9">
          <StoresHeader
            title="Todas as lojas"
            subtitle="Encontre as melhores lojas da plataforma e descubra produtos incríveis."
          />

          <StoresTabs activeTab={activeTab} onChange={setActiveTab} />

          <StoresFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            category={category}
            onCategoryChange={setCategory}
            location={location}
            onLocationChange={setLocation}
            officialOnly={officialOnly}
            onToggleOfficial={setOfficialOnly}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>

        <StoresGrid
          loading={loading}
          error={error}
          stores={stores}
          onViewStore={(id) => router.push(`/loja?id=${id}`)}
        />

        <div className="mt-10 hidden md:block">
          <StoresPagination
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        </div>

        <p className="mt-6 hidden text-sm text-[#667085] md:block">
          Mostrando 1 a 6 de 120 lojas
        </p>
      </div>
    </div>
  );
}

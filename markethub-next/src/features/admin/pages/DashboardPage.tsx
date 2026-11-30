"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  RefreshCw,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import HeaderMain from "@/components/layout/HeaderMain";
import { API_BASE_URL } from "@/lib/stores";

type DashboardSale = {
  id: string;
  orderId: string;
  commission: number | string;
  saleAmount: number | string;
  status: "APPROVED" | "PENDING" | "CANCELLED";
  createdAt: string;
};

type FinanceDashboard = {
  wallet: { balance: number | string };
  summary: {
    approvedCommission: number | string;
    pendingCommission: number | string;
    salesCount: number;
  };
  recentSales: DashboardSale[];
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatCurrency(value: number | string) {
  return currencyFormatter.format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

const statusLabels: Record<DashboardSale["status"], string> = {
  APPROVED: "Aprovada",
  PENDING: "Pendente",
  CANCELLED: "Cancelada",
};

const statusStyles: Record<DashboardSale["status"], string> = {
  APPROVED: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<FinanceDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("api_token");

    if (!token) {
      setError("Sua sessão expirou. Entre novamente para consultar seu saldo.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/v1/finance/dashboard`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(`Não foi possível carregar seu saldo (erro ${response.status}).`);
      }

      const data = (await response.json()) as FinanceDashboard;
      setDashboard(data);
    } catch (requestError) {
      console.error("Erro ao carregar o dashboard financeiro", requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível carregar as informações financeiras.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <>
      <HeaderMain />
      <main className="min-h-screen bg-[#F7F8FC] px-4 py-8 md:px-8 md:py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#6B3DF2]">Visão geral</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1A1C27]">
                Meu saldo
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Acompanhe suas comissões e vendas em um só lugar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#6B3DF2] hover:text-[#6B3DF2] disabled:cursor-wait disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Atualizar
            </button>
          </div>

          {error ? (
            <section
              role="alert"
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                className="inline-flex shrink-0 items-center gap-2 font-semibold hover:underline"
              >
                <RefreshCw className="h-4 w-4" />
                Tentar novamente
              </button>
            </section>
          ) : null}

          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#6B3DF2] to-[#8F5CFF] p-6 text-white shadow-lg shadow-[#6B3DF2]/15 md:col-span-2">
              <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full bg-white/10" />
              <div className="relative">
                <div className="flex items-center gap-2 text-sm font-medium text-white/85">
                  <Wallet className="h-4 w-4" />
                  Saldo disponível
                </div>
                <p className="mt-5 text-4xl font-bold tracking-tight">
                  {isLoading && !dashboard ? "—" : formatCurrency(dashboard?.wallet.balance ?? 0)}
                </p>
                <p className="mt-2 text-sm text-white/75">
                  Comissões de vendas aprovadas
                </p>
              </div>
              <CircleDollarSign className="absolute bottom-5 right-6 h-16 w-16 text-white/15" />
            </article>

            <SummaryCard
              icon={<BadgeCheck className="h-5 w-5" />}
              label="Comissões aprovadas"
              value={
                isLoading && !dashboard
                  ? "—"
                  : formatCurrency(dashboard?.summary.approvedCommission ?? 0)
              }
              iconClass="bg-emerald-50 text-emerald-600"
            />
            <SummaryCard
              icon={<Clock3 className="h-5 w-5" />}
              label="Comissões pendentes"
              value={
                isLoading && !dashboard
                  ? "—"
                  : formatCurrency(dashboard?.summary.pendingCommission ?? 0)
              }
              iconClass="bg-amber-50 text-amber-600"
            />
          </section>

          <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 md:px-6">
                <div>
                  <h2 className="font-bold text-[#1A1C27]">Vendas recentes</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Acompanhe o status das suas conversões.
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-gray-400" />
              </div>

              {isLoading && !dashboard ? (
                <div className="space-y-4 p-6" aria-label="Carregando vendas">
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="h-12 animate-pulse rounded-lg bg-gray-100" />
                  ))}
                </div>
              ) : dashboard?.recentSales.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Pedido</th>
                        <th className="px-6 py-3 font-semibold">Data</th>
                        <th className="px-6 py-3 font-semibold">Venda</th>
                        <th className="px-6 py-3 font-semibold">Comissão</th>
                        <th className="px-6 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {dashboard.recentSales.map((sale) => (
                        <tr key={sale.id} className="text-gray-700">
                          <td className="px-6 py-4 font-medium text-[#1A1C27]">
                            #{sale.orderId}
                          </td>
                          <td className="px-6 py-4">{formatDate(sale.createdAt)}</td>
                          <td className="px-6 py-4">{formatCurrency(sale.saleAmount)}</td>
                          <td className="px-6 py-4 font-semibold">
                            {formatCurrency(sale.commission)}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[sale.status]}`}
                            >
                              {statusLabels[sale.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F0FF] text-[#6B3DF2]">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-semibold text-[#1A1C27]">
                    Nenhuma venda por aqui ainda
                  </p>
                  <p className="mt-1 max-w-sm text-sm text-gray-500">
                    Quando uma venda for identificada, ela aparecerá nesta lista.
                  </p>
                </div>
              )}
            </div>

            <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F0FF] text-[#6B3DF2]">
                <ArrowDownToLine className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-bold text-[#1A1C27]">Resumo de vendas</h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                O saldo considera as comissões de vendas aprovadas. Valores pendentes
                são exibidos separadamente até a confirmação.
              </p>
              <div className="mt-6 border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-500">Vendas registradas</p>
                <p className="mt-1 text-2xl font-bold text-[#1A1C27]">
                  {isLoading && !dashboard ? "—" : dashboard?.summary.salesCount ?? 0}
                </p>
              </div>
            </aside>
          </section>
        </div>
      </main>
    </>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  iconClass,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  iconClass: string;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}>
        {icon}
      </div>
      <p className="mt-5 text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-[#1A1C27]">{value}</p>
    </article>
  );
}

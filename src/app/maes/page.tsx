"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Plus, Search, Phone, MapPin, CheckCircle2, Clock } from "lucide-react";

interface Mae {
  id: string;
  nome_completo: string;
  cpf: string | null;
  telefone: string | null;
  bairro: string | null;
  cidade: string | null;
  selecionada: boolean;
  status_acompanhamento: string | null;
  created_at: string;
}

export default function MaesPage() {
  const [maes, setMaes] = useState<Mae[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroSelecao, setFiltroSelecao] = useState<"todas" | "selecionadas" | "pendentes">("todas");
  const [carregando, setCarregando] = useState(true);

  const carregarMaes = useCallback(async () => {
    setCarregando(true);
    const { data, error } = await supabase
      .from("maes")
      .select("id, nome_completo, cpf, telefone, bairro, cidade, selecionada, status_acompanhamento, created_at")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setMaes(data);
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarMaes();
  }, [carregarMaes]);

  const maesFiltradas = maes.filter((mae) => {
    const termo = busca.trim().toLowerCase();
    const bateBusca =
      !termo ||
      mae.nome_completo.toLowerCase().includes(termo) ||
      (mae.cpf && mae.cpf.toLowerCase().includes(termo)) ||
      (mae.bairro && mae.bairro.toLowerCase().includes(termo));

    const bateSelecao =
      filtroSelecao === "todas" ||
      (filtroSelecao === "selecionadas" && mae.selecionada) ||
      (filtroSelecao === "pendentes" && !mae.selecionada);

    return bateBusca && bateSelecao;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 inline-block px-2 py-0.5 rounded">
            Mães
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {maes.length} {maes.length === 1 ? "ficha registada" : "fichas registadas"} no programa
          </p>
        </div>

        <Link
          href="/maes/nova"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova Mãe
        </Link>
      </div>

      {/* Pesquisa e Filtros */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Pesquisar por nome, CPF ou bairro..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { id: "todas", label: "Todas" },
              { id: "selecionadas", label: "Selecionadas" },
              { id: "pendentes", label: "Em análise" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltroSelecao(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtroSelecao === tab.id
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista em Cards */}
      {carregando ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar fichas...
        </div>
      ) : maesFiltradas.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-gray-800">
            Nenhuma mãe encontrada
          </p>
          <p className="text-sm text-gray-500">
            {maes.length === 0
              ? "Comece por registar a primeira ficha no botão Nova Mãe."
              : "Tente ajustar o termo de pesquisa ou o filtro selecionado."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {maesFiltradas.map((mae) => (
            <Link
              key={mae.id}
              href={`/maes/${mae.id}`}
              className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-rose-300 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-gray-900 leading-snug">
                    {mae.nome_completo}
                  </h2>
                  {mae.selecionada ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Selecionada
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      Em análise
                    </span>
                  )}
                </div>

                {mae.cpf && (
                  <p className="text-xs text-gray-500">CPF: {mae.cpf}</p>
                )}
              </div>

              <div className="space-y-1 text-xs text-gray-600 pt-3 border-t border-gray-100">
                {mae.telefone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {mae.telefone}
                  </p>
                )}
                {(mae.bairro || mae.cidade) && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {[mae.bairro, mae.cidade].filter(Boolean).join(" - ")}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
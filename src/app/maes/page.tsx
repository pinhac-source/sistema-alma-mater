"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ArrowRight,
} from "lucide-react";

interface Mae {
  id: string;
  nome_completo: string;
  cpf: string;
  telefone: string;
  bairro: string;
  cidade: string | null;
  selecionada: boolean;
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export default function MaesPage() {
  const [maes, setMaes] = useState<Mae[]>([]);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todas" | "selecionadas" | "analise">("todas");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    const { data } = await supabase
      .from("maes")
      .select("id, nome_completo, cpf, telefone, bairro, cidade, selecionada")
      .order("created_at", { ascending: false });
    setMaes((data as Mae[]) || []);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtradas = maes.filter((m) => {
    const matchBusca =
      m.nome_completo.toLowerCase().includes(busca.toLowerCase()) ||
      m.bairro.toLowerCase().includes(busca.toLowerCase()) ||
      m.cpf.includes(busca);
    if (!matchBusca) return false;
    if (filtro === "selecionadas") return Boolean(m.selecionada);
    if (filtro === "analise") return !m.selecionada;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-white via-white to-rose-50/60 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Mães</h1>
            <p className="text-sm text-gray-500">
              {maes.length} {maes.length === 1 ? "ficha cadastrada" : "fichas cadastradas"}
            </p>
          </div>
        </div>

        <Link
          href="/maes/nova"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 shadow-sm shadow-rose-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nova Mãe
        </Link>
      </div>

      <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, CPF ou bairro..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          {(
            [
              ["todas", "Todas"],
              ["selecionadas", "Selecionadas"],
              ["analise", "Em análise"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFiltro(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filtro === key
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm divide-y divide-gray-100">
        {carregando ? (
          <div className="p-6 space-y-3">
            <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : filtradas.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            Nenhuma mãe encontrada com esse filtro.
          </p>
        ) : (
          filtradas.map((mae) => (
            <Link
              key={mae.id}
              href={`/maes/${mae.id}`}
              className="group p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 hover:bg-rose-50/30 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {iniciais(mae.nome_completo)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {mae.nome_completo}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      {mae.bairro}
                      {mae.cidade ? ` · ${mae.cidade}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      {mae.telefone}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                    mae.selecionada
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {mae.selecionada ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      Selecionada
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" />
                      Em análise
                    </>
                  )}
                </span>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
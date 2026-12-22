"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  Users,
  UserCheck,
  Package,
  Layers,
  Plus,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  FileText,
  Sparkles,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface ResumoDashboard {
  totalMaes: number;
  maesSelecionadas: number;
  totalEntrevistadores: number;
  entrevistadoresAtivos: number;
  totalItens: number;
  itensBaixos: number;
  totalKits: number;
}

interface MaeRecente {
  id: string;
  nome_completo: string;
  bairro: string;
  cidade: string | null;
  selecionada: boolean;
}

function getIniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export default function DashboardPage() {
  const [resumo, setResumo] = useState<ResumoDashboard>({
    totalMaes: 0,
    maesSelecionadas: 0,
    totalEntrevistadores: 0,
    entrevistadoresAtivos: 0,
    totalItens: 0,
    itensBaixos: 0,
    totalKits: 0,
  });
  const [recentes, setRecentes] = useState<MaeRecente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const [maesRes, entRes, itensRes, kitsRes] = await Promise.all([
      supabase
        .from("maes")
        .select("id, nome_completo, bairro, cidade, selecionada")
        .order("created_at", { ascending: false }),
      supabase.from("entrevistadores").select("id, ativo"),
      supabase
        .from("estoque_itens")
        .select("id, quantidade_disponivel, quantidade_minima"),
      supabase.from("estoque_kits").select("id"),
    ]);

    const falha =
      maesRes.error || entRes.error || itensRes.error || kitsRes.error;
    if (falha) {
      setErro(`Erro ao carregar dados do dashboard: ${falha.message}`);
      setCarregando(false);
      return;
    }

    const maes = maesRes.data || [];
    const entrevistadores = entRes.data || [];
    const itens = itensRes.data || [];
    const kits = kitsRes.data || [];

    setResumo({
      totalMaes: maes.length,
      maesSelecionadas: maes.filter((m) => Boolean(m.selecionada)).length,
      totalEntrevistadores: entrevistadores.length,
      entrevistadoresAtivos: entrevistadores.filter((e) => Boolean(e.ativo))
        .length,
      totalItens: itens.length,
      itensBaixos: itens.filter(
        (i) => (i.quantidade_disponivel ?? 0) <= (i.quantidade_minima ?? 0)
      ).length,
      totalKits: kits.length,
    });

    setRecentes(maes.slice(0, 5) as MaeRecente[]);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const percentualSelecionadas =
    resumo.totalMaes > 0
      ? Math.round((resumo.maesSelecionadas / resumo.totalMaes) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho com destaque suave */}
      <div className="bg-gradient-to-r from-white via-white to-rose-50/60 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Painel Geral
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Acompanhe cadastros, equipe e estoque do projeto Alma Mater.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={carregarDados}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-xs transition-all"
          >
            <RefreshCw
              className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`}
            />
            Atualizar
          </button>

          <Link
            href="/maes/nova"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 shadow-sm shadow-rose-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Nova Mãe
          </Link>
        </div>
      </div>

      {erro && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      {/* Cards de métricas com cores por categoria */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/maes"
          className="group bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-rose-200 transition-all"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Mães
            </span>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-500 group-hover:text-white transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : resumo.totalMaes}
          </p>
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {carregando
                  ? ""
                  : `${resumo.maesSelecionadas} ${
                      resumo.maesSelecionadas === 1
                        ? "selecionada"
                        : "selecionadas"
                    }`}
              </span>
              {!carregando && (
                <span className="font-medium text-rose-600">
                  {percentualSelecionadas}%
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${carregando ? 0 : percentualSelecionadas}%` }}
              />
            </div>
          </div>
        </Link>

        <Link
          href="/entrevistadores"
          className="group bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-indigo-200 transition-all"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Entrevistadores
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : resumo.totalEntrevistadores}
          </p>
          <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {carregando
              ? ""
              : `${resumo.entrevistadoresAtivos} ${
                  resumo.entrevistadoresAtivos === 1 ? "ativo" : "ativos"
                } no momento`}
          </p>
        </Link>

        <Link
          href="/estoque/itens"
          className="group bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-amber-200 transition-all"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Itens em Estoque
            </span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : resumo.totalItens}
          </p>
          <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5">
            {!carregando && resumo.itensBaixos > 0 ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-amber-700 font-medium">
                  {resumo.itensBaixos}{" "}
                  {resumo.itensBaixos === 1
                    ? "em alerta baixo"
                    : "em alerta baixo"}
                </span>
              </>
            ) : (
              <span>{carregando ? "" : "Níveis de estoque normais"}</span>
            )}
          </p>
        </Link>

        <Link
          href="/estoque/kits"
          className="group bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-emerald-200 transition-all"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Kits
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : resumo.totalKits}
          </p>
          <p className="text-xs text-gray-500 mt-3">
            {resumo.totalKits === 1
              ? "Conjunto registrado"
              : "Conjuntos registrados"}
          </p>
        </Link>
      </div>

      {/* Área inferior */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Cadastros recentes de mães
              </h2>
              <p className="text-xs text-gray-500">
                Últimas fichas adicionadas ao sistema
              </p>
            </div>
            <Link
              href="/maes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Ver todas
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {carregando ? (
            <div className="space-y-3 py-2">
              <div className="h-14 rounded-xl bg-gray-100 animate-pulse" />
              <div className="h-14 rounded-xl bg-gray-100 animate-pulse" />
            </div>
          ) : recentes.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
              Nenhuma mãe cadastrada ainda.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentes.map((mae) => (
                <Link
                  key={mae.id}
                  href={`/maes/${mae.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-gray-50/80 -mx-2 px-3 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {getIniciais(mae.nome_completo)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {mae.nome_completo}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {mae.bairro}
                        {mae.cidade ? ` · ${mae.cidade}` : ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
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
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Atalhos rápidos
            </h2>
            <p className="text-xs text-gray-500">
              Ações mais usadas no dia a dia
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/maes/nova"
              className="group flex items-center justify-between p-3.5 rounded-xl border border-gray-200/80 hover:border-rose-200 hover:bg-rose-50/40 transition-all"
            >
              <span className="inline-flex items-center gap-3 text-sm font-medium text-gray-800">
                <span className="p-2 rounded-lg bg-rose-50 text-rose-600">
                  <Plus className="w-4 h-4" />
                </span>
                Cadastrar nova mãe
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/estoque/itens"
              className="group flex items-center justify-between p-3.5 rounded-xl border border-gray-200/80 hover:border-amber-200 hover:bg-amber-50/40 transition-all"
            >
              <span className="inline-flex items-center gap-3 text-sm font-medium text-gray-800">
                <span className="p-2 rounded-lg bg-amber-50 text-amber-600">
                  <Package className="w-4 h-4" />
                </span>
                Gerenciar itens do estoque
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/relatorios"
              className="group flex items-center justify-between p-3.5 rounded-xl border border-gray-200/80 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all"
            >
              <span className="inline-flex items-center gap-3 text-sm font-medium text-gray-800">
                <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                  <FileText className="w-4 h-4" />
                </span>
                Exportar relatórios (CSV)
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
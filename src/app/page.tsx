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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">
            Visão geral do sistema Alma Mater
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={carregarDados}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className="w-4 h-4" />
            Atualizar
          </button>

          <Link
            href="/maes/nova"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Mãe
          </Link>
        </div>
      </div>

      {erro && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/maes"
          className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2 hover:border-rose-200 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Mães</span>
            <Users className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalMaes}
          </p>
          <p className="text-xs text-gray-500">
            {carregando ? "" : `${resumo.maesSelecionadas} selecionadas`}
          </p>
        </Link>

        <Link
          href="/entrevistadores"
          className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2 hover:border-rose-200 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Entrevistadores</span>
            <UserCheck className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalEntrevistadores}
          </p>
          <p className="text-xs text-gray-500">
            {carregando ? "" : `${resumo.entrevistadoresAtivos} ativos`}
          </p>
        </Link>

        <Link
          href="/estoque/itens"
          className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2 hover:border-rose-200 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Itens em Estoque</span>
            <Package className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalItens}
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            {!carregando && resumo.itensBaixos > 0 && (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            )}
            {carregando ? "" : `${resumo.itensBaixos} em alerta baixo`}
          </p>
        </Link>

        <Link
          href="/estoque/kits"
          className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2 hover:border-rose-200 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Kits</span>
            <Layers className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalKits}
          </p>
          <p className="text-xs text-gray-500">Conjuntos registados</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Cadastros recentes de mães
            </h2>
            <Link
              href="/maes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              Ver todas
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {carregando ? (
            <p className="text-sm text-gray-500 py-4">A carregar...</p>
          ) : recentes.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">
              Nenhuma mãe cadastrada ainda.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentes.map((mae) => (
                <Link
                  key={mae.id}
                  href={`/maes/${mae.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {mae.nome_completo}
                    </p>
                    <p className="text-xs text-gray-500">
                      {mae.bairro}
                      {mae.cidade ? ` · ${mae.cidade}` : ""}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      mae.selecionada
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {mae.selecionada ? "Selecionada" : "Em análise"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">Atalhos rápidos</h2>

          <div className="space-y-2">
            <Link
              href="/maes/nova"
              className="flex items-center justify-between p-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <span>Cadastrar nova mãe</span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </Link>

            <Link
              href="/estoque/itens"
              className="flex items-center justify-between p-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <span>Gerenciar itens do estoque</span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </Link>

            <Link
              href="/relatorios"
              className="flex items-center justify-between p-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="w-4 h-4 text-rose-500" />
                Exportar relatórios (CSV)
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
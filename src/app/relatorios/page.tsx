"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Download, RefreshCw, Users, UserCheck, Package, Layers } from "lucide-react";

interface ResumoRelatorio {
  totalMaes: number;
  maesSelecionadas: number;
  totalEntrevistadores: number;
  entrevistadoresAtivos: number;
  totalItens: number;
  itensBaixos: number;
  totalKits: number;
}

export default function RelatoriosPage() {
  const [resumo, setResumo] = useState<ResumoRelatorio>({
    totalMaes: 0,
    maesSelecionadas: 0,
    totalEntrevistadores: 0,
    entrevistadoresAtivos: 0,
    totalItens: 0,
    itensBaixos: 0,
    totalKits: 0,
  });
  const [carregando, setCarregando] = useState(true);
  const [exportando, setExportando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregarResumo = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const [maesRes, entRes, itensRes, kitsRes] = await Promise.all([
      supabase.from("maes").select("id, selecionada"),
      supabase.from("entrevistadores").select("id, ativo"),
      supabase
        .from("estoque_itens")
        .select("id, quantidade_disponivel, quantidade_minima"),
      supabase.from("estoque_kits").select("id"),
    ]);

    const primeiraFalha =
      maesRes.error || entRes.error || itensRes.error || kitsRes.error;
    if (primeiraFalha) {
      setErro(`Erro ao carregar dados: ${primeiraFalha.message}`);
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
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarResumo();
  }, [carregarResumo]);

  const exportarCsv = async (tabela: "maes" | "estoque_itens" | "estoque_kits") => {
    setExportando(tabela);
    setErro(null);

    const { data, error } = await supabase.from(tabela).select("*");
    setExportando(null);

    if (error) {
      setErro(`Erro ao exportar ${tabela}: ${error.message}`);
      return;
    }

    const linhas = (data || []) as Record<string, unknown>[];
    if (linhas.length === 0) {
      setErro(`Não há registos em ${tabela} para exportar.`);
      return;
    }

    const colunas = Array.from(
      new Set(linhas.flatMap((linha) => Object.keys(linha)))
    );
    const escapar = (valor: unknown) => {
      const texto = valor === null || valor === undefined ? "" : String(valor);
      return `"${texto.replace(/"/g, '""')}"`;
    };

    const csv = [
      colunas.map(escapar).join(";"),
      ...linhas.map((linha) => colunas.map((col) => escapar(linha[col])).join(";")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tabela}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-sm text-gray-500">
            Resumo consolidado e exportação em CSV
          </p>
        </div>

        <button
          type="button"
          onClick={carregarResumo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      {erro && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2">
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
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2">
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
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Itens em Estoque</span>
            <Package className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalItens}
          </p>
          <p className="text-xs text-gray-500">
            {carregando ? "" : `${resumo.itensBaixos} em alerta baixo`}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase">Kits</span>
            <Layers className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {carregando ? "—" : resumo.totalKits}
          </p>
          <p className="text-xs text-gray-500">Conjuntos registados</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-gray-900">Exportar dados (CSV)</h2>
          <p className="text-sm text-gray-500">
            Transferência compatível com Excel e Google Sheets (separador ponto e vírgula).
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={exportando === "maes"}
            onClick={() => exportarCsv("maes")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {exportando === "maes" ? "A exportar..." : "Exportar Mães"}
          </button>

          <button
            type="button"
            disabled={exportando === "estoque_itens"}
            onClick={() => exportarCsv("estoque_itens")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {exportando === "estoque_itens" ? "A exportar..." : "Exportar Itens"}
          </button>

          <button
            type="button"
            disabled={exportando === "estoque_kits"}
            onClick={() => exportarCsv("estoque_kits")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-800 text-sm font-semibold hover:bg-gray-200 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {exportando === "estoque_kits" ? "A exportar..." : "Exportar Kits"}
          </button>
        </div>
      </div>
    </div>
  );
}
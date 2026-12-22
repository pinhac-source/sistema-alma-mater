"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  FileText,
  Download,
  RefreshCw,
  Users,
  UserCheck,
  Package,
  Layers,
  CheckCircle2,
} from "lucide-react";

interface Contagens {
  maes: number;
  entrevistadores: number;
  itens: number;
  kits: number;
}

function escaparCsv(valor: unknown): string {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  const limpo = texto.replace(/"/g, '""');
  return `"${limpo}"`;
}

function baixarCsv(nomeArquivo: string, linhas: Record<string, unknown>[]) {
  if (linhas.length === 0) return;

  const colunas = Object.keys(linhas[0]);
  const cabecalho = colunas.map(escaparCsv).join(";");
  const corpo = linhas.map((linha) =>
    colunas.map((col) => escaparCsv(linha[col])).join(";")
  );

  const conteudo = "\uFEFF" + [cabecalho, ...corpo].join("\n");
  const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  link.click();

  URL.revokeObjectURL(url);
}

export default function RelatoriosPage() {
  const [contagens, setContagens] = useState<Contagens>({
    maes: 0,
    entrevistadores: 0,
    itens: 0,
    kits: 0,
  });
  const [carregando, setCarregando] = useState(true);
  const [exportando, setExportando] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregarContagens = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const [maesRes, entRes, itensRes, kitsRes] = await Promise.all([
      supabase.from("maes").select("id", { count: "exact", head: true }),
      supabase
        .from("entrevistadores")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("estoque_itens")
        .select("id", { count: "exact", head: true }),
      supabase.from("estoque_kits").select("id", { count: "exact", head: true }),
    ]);

    const falha =
      maesRes.error || entRes.error || itensRes.error || kitsRes.error;
    if (falha) {
      setErro(`Erro ao consultar bases: ${falha.message}`);
      setCarregando(false);
      return;
    }

    setContagens({
      maes: maesRes.count ?? 0,
      entrevistadores: entRes.count ?? 0,
      itens: itensRes.count ?? 0,
      kits: kitsRes.count ?? 0,
    });
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarContagens();
  }, [carregarContagens]);

  const exportarTabela = async (
    chave: "maes" | "entrevistadores" | "estoque_itens" | "estoque_kits",
    nomeArquivo: string
  ) => {
    setExportando(chave);
    setErro(null);
    setMensagem(null);

    const { data, error } = await supabase.from(chave).select("*");

    setExportando(null);

    if (error) {
      setErro(`Falha ao exportar ${nomeArquivo}: ${error.message}`);
      return;
    }

    if (!data || data.length === 0) {
      setErro(`Não há registos em ${chave} para exportar.`);
      return;
    }

    baixarCsv(nomeArquivo, data as Record<string, unknown>[]);
    setMensagem(`CSV gerado: ${nomeArquivo} (${data.length} registos).`);
  };

  const cartoes = [
    {
      chave: "maes" as const,
      titulo: "Mães cadastradas",
      descricao: "Fichas, contactos, localização e estado de seleção.",
      total: contagens.maes,
      arquivo: "alma-mater-maes.csv",
      icon: Users,
      corIcone: "bg-rose-50 text-rose-600",
      corBotao: "bg-rose-500 hover:bg-rose-600",
    },
    {
      chave: "entrevistadores" as const,
      titulo: "Entrevistadores",
      descricao: "Equipa técnica, contactos e estado ativo/inativo.",
      total: contagens.entrevistadores,
      arquivo: "alma-mater-entrevistadores.csv",
      icon: UserCheck,
      corIcone: "bg-indigo-50 text-indigo-600",
      corBotao: "bg-indigo-600 hover:bg-indigo-700",
    },
    {
      chave: "estoque_itens" as const,
      titulo: "Estoque · Itens",
      descricao: "Quantidades totais, disponíveis, mínimas e locais.",
      total: contagens.itens,
      arquivo: "alma-mater-estoque-itens.csv",
      icon: Package,
      corIcone: "bg-amber-50 text-amber-600",
      corBotao: "bg-amber-500 hover:bg-amber-600",
    },
    {
      chave: "estoque_kits" as const,
      titulo: "Estoque · Kits",
      descricao: "Conjuntos registados, disponibilidade e alertas.",
      total: contagens.kits,
      arquivo: "alma-mater-estoque-kits.csv",
      icon: Layers,
      corIcone: "bg-emerald-50 text-emerald-600",
      corBotao: "bg-emerald-600 hover:bg-emerald-700",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-white via-white to-violet-50/70 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-violet-50 text-violet-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Relatórios
            </h1>
            <p className="text-sm text-gray-500">
              Exporte dados atualizados do Supabase em formato CSV.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={carregarContagens}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`} />
          Atualizar contagens
        </button>
      </div>

      {erro && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {mensagem}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cartoes.map((card) => {
          const Icon = card.icon;
          const estaExportando = exportando === card.chave;

          return (
            <div
              key={card.chave}
              className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className={`p-3 rounded-2xl ${card.corIcone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      {card.titulo}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      {card.descricao}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                    Registos
                  </span>
                  <span className="text-2xl font-bold text-gray-900">
                    {carregando ? "—" : card.total}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 gap-3">
                <span className="text-xs text-gray-400 truncate">
                  {card.arquivo}
                </span>
                <button
                  type="button"
                  disabled={estaExportando || card.total === 0}
                  onClick={() => exportarTabela(card.chave, card.arquivo)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all disabled:opacity-50 ${card.corBotao}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  {estaExportando ? "A exportar..." : "Exportar CSV"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
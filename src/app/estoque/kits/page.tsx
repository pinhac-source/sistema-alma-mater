"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  Layers,
  Plus,
  Search,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Minus,
  CheckCircle2,
} from "lucide-react";

interface KitEstoque {
  id: string;
  nome: string;
  local_estoque: string | null;
  quantidade_total: number;
  quantidade_disponivel: number;
  quantidade_minima: number;
  observacao: string | null;
}

export default function EstoqueKitsPage() {
  const [kits, setKits] = useState<KitEstoque[]>([]);
  const [busca, setBusca] = useState("");
  const [apenasAlerta, setApenasAlerta] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    local_estoque: "",
    quantidade_total: "0",
    quantidade_disponivel: "0",
    quantidade_minima: "3",
    observacao: "",
  });

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("estoque_kits")
      .select(
        "id, nome, local_estoque, quantidade_total, quantidade_disponivel, quantidade_minima, observacao"
      )
      .order("nome", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar kits: ${error.message}`);
      setCarregando(false);
      return;
    }

    setKits((data as KitEstoque[]) || []);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const handleCriar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return;

    setSalvando(true);
    setErro(null);

    const total = Math.max(0, Number(form.quantidade_total) || 0);
    const disponivel = Math.min(
      total,
      Math.max(0, Number(form.quantidade_disponivel) || 0)
    );
    const minima = Math.max(0, Number(form.quantidade_minima) || 0);

    const { error } = await supabase.from("estoque_kits").insert([
      {
        nome: form.nome.trim(),
        local_estoque: form.local_estoque.trim() || null,
        quantidade_total: total,
        quantidade_disponivel: disponivel,
        quantidade_minima: minima,
        observacao: form.observacao.trim() || null,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Não foi possível guardar o kit: ${error.message}`);
      return;
    }

    setForm({
      nome: "",
      local_estoque: "",
      quantidade_total: "0",
      quantidade_disponivel: "0",
      quantidade_minima: "3",
      observacao: "",
    });
    setMostrarForm(false);
    carregar();
  };

  const ajustarDisponivel = async (kit: KitEstoque, delta: number) => {
    const novoDisponivel = Math.max(
      0,
      Math.min(kit.quantidade_total, (kit.quantidade_disponivel ?? 0) + delta)
    );

    const { error } = await supabase
      .from("estoque_kits")
      .update({ quantidade_disponivel: novoDisponivel })
      .eq("id", kit.id);

    if (!error) {
      carregar();
    }
  };

  const isAlerta = (kit: KitEstoque) =>
    (kit.quantidade_disponivel ?? 0) <= (kit.quantidade_minima ?? 0);

  const totalAlertas = kits.filter(isAlerta).length;
  const somaDisponivel = kits.reduce(
    (acc, k) => acc + (k.quantidade_disponivel ?? 0),
    0
  );

  const filtrados = kits.filter((k) => {
    const termo = busca.toLowerCase();
    const matchBusca =
      k.nome.toLowerCase().includes(termo) ||
      (k.local_estoque || "").toLowerCase().includes(termo) ||
      (k.observacao || "").toLowerCase().includes(termo);
    if (!matchBusca) return false;
    if (apenasAlerta) return isAlerta(k);
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="bg-gradient-to-r from-white via-white to-emerald-50/70 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Estoque · Kits
            </h1>
            <p className="text-sm text-gray-500">
              Conjuntos montados, disponibilidade e alertas de reposição.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={carregar}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`} />
            Atualizar
          </button>

          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Novo Kit
          </button>
        </div>
      </div>

      {erro && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Kits cadastrados
          </span>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : kits.length}
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Kits disponíveis
          </span>
          <p className="text-3xl font-bold text-emerald-600 mt-2">
            {carregando ? "—" : somaDisponivel}
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Em alerta baixo
          </span>
          <p className="text-3xl font-bold text-rose-600 mt-2">
            {carregando ? "—" : totalAlertas}
          </p>
        </div>
      </div>

      {/* Formulário */}
      {mostrarForm && (
        <form
          onSubmit={handleCriar}
          className="bg-white border border-emerald-200/80 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-gray-900">
            Adicionar kit ao estoque
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Nome do kit *
              </label>
              <input
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Local de estoque
              </label>
              <input
                value={form.local_estoque}
                onChange={(e) =>
                  setForm({ ...form, local_estoque: e.target.value })
                }
                placeholder="Ex.: Sala 1 / Estante B"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Quantidade mínima
              </label>
              <input
                type="number"
                min={0}
                value={form.quantidade_minima}
                onChange={(e) =>
                  setForm({ ...form, quantidade_minima: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Quantidade total
              </label>
              <input
                type="number"
                min={0}
                value={form.quantidade_total}
                onChange={(e) =>
                  setForm({ ...form, quantidade_total: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Quantidade disponível
              </label>
              <input
                type="number"
                min={0}
                value={form.quantidade_disponivel}
                onChange={(e) =>
                  setForm({ ...form, quantidade_disponivel: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Observação
              </label>
              <input
                value={form.observacao}
                onChange={(e) =>
                  setForm({ ...form, observacao: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-60"
            >
              {salvando ? "A guardar..." : "Guardar kit"}
            </button>
          </div>
        </form>
      )}

      {/* Filtros */}
      <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por kit, local ou observação..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-
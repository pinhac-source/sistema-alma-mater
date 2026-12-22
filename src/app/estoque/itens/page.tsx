"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  Plus,
  Search,
  AlertTriangle,
  Package,
  Trash2,
  X,
  Minus,
} from "lucide-react";

interface ItemEstoque {
  id: string;
  nome: string;
  local_estoque: string;
  quantidade_total: number;
  quantidade_disponivel: number;
  quantidade_minima: number;
  observacao: string | null;
  created_at?: string;
}

export default function ItensEstoquePage() {
  const [itens, setItens] = useState<ItemEstoque[]>([]);
  const [busca, setBusca] = useState("");
  const [apenasBaixo, setApenasBaixo] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    local_estoque: "Estoque Geral/Sertório",
    quantidade_total: "0",
    quantidade_disponivel: "0",
    quantidade_minima: "5",
    observacao: "",
  });

  const carregarItens = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("estoque_itens")
      .select(
        "id, nome, local_estoque, quantidade_total, quantidade_disponivel, quantidade_minima, observacao, created_at"
      )
      .order("nome", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar itens: ${error.message}`);
      setCarregando(false);
      return;
    }

    setItens((data || []) as ItemEstoque[]);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarItens();
  }, [carregarItens]);

  const handleCriar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return;

    setSalvando(true);
    setErro(null);

    const total = Number(form.quantidade_total) || 0;
    const disponivelInput =
      form.quantidade_disponivel.trim() === ""
        ? total
        : Number(form.quantidade_disponivel) || 0;

    const { error } = await supabase.from("estoque_itens").insert([
      {
        nome: form.nome.trim(),
        local_estoque: form.local_estoque.trim() || "Estoque Geral/Sertório",
        quantidade_total: Math.max(total, disponivelInput),
        quantidade_disponivel: disponivelInput,
        quantidade_minima: Number(form.quantidade_minima) || 0,
        observacao: form.observacao.trim() || null,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Erro ao guardar item: ${error.message}`);
      return;
    }

    setForm({
      nome: "",
      local_estoque: "Estoque Geral/Sertório",
      quantidade_total: "0",
      quantidade_disponivel: "0",
      quantidade_minima: "5",
      observacao: "",
    });
    setModalAberto(false);
    carregarItens();
  };

  const ajustarDisponivel = async (item: ItemEstoque, delta: number) => {
    const novaDisponivel = Math.max(0, (item.quantidade_disponivel ?? 0) + delta);
    const novaTotal = Math.max(item.quantidade_total ?? 0, novaDisponivel);

    setErro(null);

    const { error } = await supabase
      .from("estoque_itens")
      .update({
        quantidade_disponivel: novaDisponivel,
        quantidade_total: novaTotal,
      })
      .eq("id", item.id);

    if (error) {
      setErro(`Erro ao atualizar quantidade: ${error.message}`);
      return;
    }

    setItens((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? {
              ...i,
              quantidade_disponivel: novaDisponivel,
              quantidade_total: novaTotal,
            }
          : i
      )
    );
  };

  const handleExcluir = async (item: ItemEstoque) => {
    const ok = window.confirm(`Excluir o item "${item.nome}"?`);
    if (!ok) return;

    setErro(null);
    const { error } = await supabase
      .from("estoque_itens")
      .delete()
      .eq("id", item.id);

    if (error) {
      setErro(`Erro ao excluir: ${error.message}`);
      return;
    }

    setItens((prev) => prev.filter((i) => i.id !== item.id));
  };

  const itensBaixos = itens.filter(
    (i) => (i.quantidade_disponivel ?? 0) <= (i.quantidade_minima ?? 0)
  );

  const filtrados = itens.filter((item) => {
    const termo = busca.trim().toLowerCase();
    const bateBusca =
      !termo ||
      item.nome.toLowerCase().includes(termo) ||
      item.local_estoque.toLowerCase().includes(termo);
    const bateBaixo =
      !apenasBaixo ||
      (item.quantidade_disponivel ?? 0) <= (item.quantidade_minima ?? 0);
    return bateBusca && bateBaixo;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Estoque — Itens</h1>
          <p className="text-sm text-gray-500">
            {itens.length} {itens.length === 1 ? "item" : "itens"} ·{" "}
            {itensBaixos.length} em alerta de estoque baixo
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Item
        </button>
      </div>

      {erro && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Pesquisar item ou local..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setApenasBaixo((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            apenasBaixo
              ? "bg-amber-50 text-amber-800 border border-amber-200"
              : "bg-gray-50 text-gray-700 hover:bg-gray-100"
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          Estoque baixo ({itensBaixos.length})
        </button>
      </div>

      {carregando ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar itens...
        </div>
      ) : filtrados.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-semibold text-gray-800">
            Nenhum item encontrado
          </p>
          <p className="text-sm text-gray-500">
            Clique em <strong>Novo Item</strong> para registar insumos no estoque.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((item) => {
            const baixo =
              (item.quantidade_disponivel ?? 0) <= (item.quantidade_minima ?? 0);
            return (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400 shrink-0" />
                      <h2 className="font-semibold text-gray-900">{item.nome}</h2>
                    </div>

                    {baixo ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Baixo
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 shrink-0">
                        OK
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-500">
                    Local: {item.local_estoque} · Mínimo: {item.quantidade_minima ?? 0}
                  </p>
                  <p className="text-xs text-gray-500">
                    Total: {item.quantidade_total ?? 0}
                  </p>
                  {item.observacao && (
                    <p className="text-xs text-gray-600">{item.observacao}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => ajustarDisponivel(item, -1)}
                      className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
                      aria-label="Diminuir quantidade disponível"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="min-w-[64px] text-center text-sm font-bold text-gray-900">
                      {item.quantidade_disponivel} disp.
                    </span>
                    <button
                      type="button"
                      onClick={() => ajustarDisponivel(item, 1)}
                      className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
                      aria-label="Aumentar quantidade disponível"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleExcluir(item)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Excluir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Novo Item</h2>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCriar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do item *
                </label>
                <input
                  type="text"
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Local de estoque
                </label>
                <input
                  type="text"
                  value={form.local_estoque}
                  onChange={(e) =>
                    setForm({ ...form, local_estoque: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantidade_total}
                    onChange={(e) =>
                      setForm({ ...form, quantidade_total: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Disponível
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantidade_disponivel}
                    onChange={(e) =>
                      setForm({ ...form, quantidade_disponivel: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mínimo
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantidade_minima}
                    onChange={(e) =>
                      setForm({ ...form, quantidade_minima: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observação
                </label>
                <textarea
                  rows={2}
                  value={form.observacao}
                  onChange={(e) =>
                    setForm({ ...form, observacao: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-4 py-2 text-sm font-semibold text-white bg-rose-500 rounded-lg hover:bg-rose-600 disabled:opacity-60"
                >
                  {salvando ? "A guardar..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Search, Layers, Trash2, X } from "lucide-react";

interface KitEstoque {
  id: string;
  nome: string;
  local_estoque: string;
  quantidade_total: number;
  quantidade_disponivel: number;
  quantidade_minima: number;
  observacao: string | null;
  created_at?: string;
}

export default function KitsEstoquePage() {
  const [kits, setKits] = useState<KitEstoque[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    local_estoque: "Estoque Geral/Sertório",
    quantidade_total: "0",
    quantidade_disponivel: "0",
    quantidade_minima: "0",
    observacao: "",
  });

  const carregarKits = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("estoque_kits")
      .select(
        "id, nome, local_estoque, quantidade_total, quantidade_disponivel, quantidade_minima, observacao, created_at"
      )
      .order("nome", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar kits: ${error.message}`);
      setCarregando(false);
      return;
    }

    setKits((data || []) as KitEstoque[]);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarKits();
  }, [carregarKits]);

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

    const { error } = await supabase.from("estoque_kits").insert([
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
      setErro(`Erro ao guardar kit: ${error.message}`);
      return;
    }

    setForm({
      nome: "",
      local_estoque: "Estoque Geral/Sertório",
      quantidade_total: "0",
      quantidade_disponivel: "0",
      quantidade_minima: "0",
      observacao: "",
    });
    setModalAberto(false);
    carregarKits();
  };

  const handleExcluir = async (kit: KitEstoque) => {
    const ok = window.confirm(`Excluir o kit "${kit.nome}"?`);
    if (!ok) return;

    setErro(null);
    const { error } = await supabase
      .from("estoque_kits")
      .delete()
      .eq("id", kit.id);

    if (error) {
      setErro(`Erro ao excluir: ${error.message}`);
      return;
    }

    setKits((prev) => prev.filter((k) => k.id !== kit.id));
  };

  const filtrados = kits.filter((kit) => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return true;
    return (
      kit.nome.toLowerCase().includes(termo) ||
      kit.local_estoque.toLowerCase().includes(termo) ||
      (kit.observacao && kit.observacao.toLowerCase().includes(termo))
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Estoque — Kits</h1>
          <p className="text-sm text-gray-500">
            {kits.length} {kits.length === 1 ? "kit" : "kits"} registados
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Kit
        </button>
      </div>

      {erro && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {erro}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Pesquisar kit, local ou observação..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      {carregando ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar kits...
        </div>
      ) : filtrados.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-semibold text-gray-800">
            Nenhum kit encontrado
          </p>
          <p className="text-sm text-gray-500">
            Clique em <strong>Novo Kit</strong> para registar conjuntos de enxoval ou apoio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((kit) => (
            <div
              key={kit.id}
              className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-gray-400 shrink-0" />
                  <h2 className="font-semibold text-gray-900">{kit.nome}</h2>
                </div>
                <p className="text-xs text-gray-500">
                  Local: {kit.local_estoque} · Mínimo: {kit.quantidade_minima ?? 0}
                </p>
                <p className="text-xs text-gray-500">
                  Total: {kit.quantidade_total ?? 0} · Disponíveis:{" "}
                  {kit.quantidade_disponivel ?? 0}
                </p>
                {kit.observacao && (
                  <p className="text-xs text-gray-600">{kit.observacao}</p>
                )}
              </div>

              <div className="flex justify-end pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => handleExcluir(kit)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Novo Kit</h2>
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
                  Nome do kit *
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
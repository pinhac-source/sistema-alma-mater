"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Minus,
  CheckCircle2,
} from "lucide-react";

interface ItemEstoque {
  id: string;
  nome: string;
  local_estoque: string | null;
  quantidade_total: number;
  quantidade_disponivel: number;
  quantidade_minima: number;
  observacao: string | null;
}

export default function EstoqueItensPage() {
  const [itens, setItens] = useState<ItemEstoque[]>([]);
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
    quantidade_minima: "5",
    observacao: "",
  });

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("estoque_itens")
      .select(
        "id, nome, local_estoque, quantidade_total, quantidade_disponivel, quantidade_minima, observacao"
      )
      .order("nome", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar itens: ${error.message}`);
      setCarregando(false);
      return;
    }

    setItens((data as ItemEstoque[]) || []);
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

    const { error } = await supabase.from("estoque_itens").insert([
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
      setErro(`Não foi possível guardar o item: ${error.message}`);
      return;
    }

    setForm({
      nome: "",
      local_estoque: "",
      quantidade_total: "0",
      quantidade_disponivel: "0",
      quantidade_minima: "5",
      observacao: "",
    });
    setMostrarForm(false);
    carregar();
  };

  const ajustarDisponivel = async (item: ItemEstoque, delta: number) => {
    const novoDisponivel = Math.max(
      0,
      Math.min(item.quantidade_total, (item.quantidade_disponivel ?? 0) + delta)
    );

    const { error } = await supabase
      .from("estoque_itens")
      .update({ quantidade_disponivel: novoDisponivel })
      .eq("id", item.id);

    if (!error) {
      carregar();
    }
  };

  const isAlerta = (item: ItemEstoque) =>
    (item.quantidade_disponivel ?? 0) <= (item.quantidade_minima ?? 0);

  const totalAlertas = itens.filter(isAlerta).length;
  const somaDisponivel = itens.reduce(
    (acc, i) => acc + (i.quantidade_disponivel ?? 0),
    0
  );

  const filtrados = itens.filter((i) => {
    const termo = busca.toLowerCase();
    const matchBusca =
      i.nome.toLowerCase().includes(termo) ||
      (i.local_estoque || "").toLowerCase().includes(termo) ||
      (i.observacao || "").toLowerCase().includes(termo);
    if (!matchBusca) return false;
    if (apenasAlerta) return isAlerta(i);
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="bg-gradient-to-r from-white via-white to-amber-50/70 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Estoque · Itens
            </h1>
            <p className="text-sm text-gray-500">
              Controlo de disponibilidade, locais de guarda e alertas mínimos.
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 shadow-sm shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Novo Item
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
            Itens cadastrados
          </span>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : itens.length}
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Unidades disponíveis
          </span>
          <p className="text-3xl font-bold text-amber-600 mt-2">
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
          className="bg-white border border-amber-200/80 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-gray-900">
            Adicionar item ao estoque
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Nome do item *
              </label>
              <input
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
                placeholder="Ex.: Sala 2 / Prateleira A"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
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
              className="px-4 py-2 text-sm font-semibold text-white bg-amber-500 rounded-xl hover:bg-amber-600 disabled:opacity-60"
            >
              {salvando ? "A guardar..." : "Guardar item"}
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
            placeholder="Buscar por item, local ou observação..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
          />
        </div>

        <button
          type="button"
          onClick={() => setApenasAlerta((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
            apenasAlerta
              ? "bg-amber-50 text-amber-700 border-amber-300"
              : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Apenas alerta baixo
        </button>
      </div>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {carregando ? (
          <div className="h-32 bg-white border border-gray-200 rounded-2xl animate-pulse" />
        ) : filtrados.length === 0 ? (
          <div className="md:col-span-2 bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-500">
            Nenhum item encontrado.
          </div>
        ) : (
          filtrados.map((item) => {
            const alerta = isAlerta(item);
            const pct =
              item.quantidade_total > 0
                ? Math.min(
                    100,
                    Math.round(
                      ((item.quantidade_disponivel ?? 0) /
                        item.quantidade_total) *
                        100
                    )
                  )
                : 0;

            return (
              <div
                key={item.id}
                className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-gray-900 truncate">
                      {item.nome}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {item.local_estoque || "Sem local definido"}
                      </span>
                      <span>· Mínimo: {item.quantidade_minima ?? 0}</span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
                      alerta
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    {alerta ? (
                      <>
                        <AlertTriangle className="w-3 h-3" />
                        Alerta baixo
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        Normal
                      </>
                    )}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Disponibilidade</span>
                    <span className="font-semibold text-gray-900">
                      {item.quantidade_disponivel ?? 0} /{" "}
                      {item.quantidade_total ?? 0} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        alerta ? "bg-rose-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {item.observacao && (
                  <p className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-xl">
                    {item.observacao}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => ajustarDisponivel(item, -1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    <Minus className="w-3.5 h-3.5" />
                    Saída 1
                  </button>
                  <button
                    type="button"
                    onClick={() => ajustarDisponivel(item, 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Entrada 1
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
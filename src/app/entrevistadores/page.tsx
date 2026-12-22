"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  UserCheck,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  RefreshCw,
} from "lucide-react";

interface Entrevistador {
  id: string;
  nome_completo: string;
  email: string | null;
  telefone: string | null;
  ativo: boolean;
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export default function EntrevistadoresPage() {
  const [lista, setLista] = useState<Entrevistador[]>([]);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todos" | "ativos" | "inativos">("todos");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    nome_completo: "",
    email: "",
    telefone: "",
    ativo: true,
  });

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("entrevistadores")
      .select("id, nome_completo, email, telefone, ativo")
      .order("nome_completo", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar entrevistadores: ${error.message}`);
      setCarregando(false);
      return;
    }

    setLista((data as Entrevistador[]) || []);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const handleCriar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome_completo.trim()) return;

    setSalvando(true);
    setErro(null);

    const { error } = await supabase.from("entrevistadores").insert([
      {
        nome_completo: form.nome_completo.trim(),
        email: form.email.trim() || null,
        telefone: form.telefone.trim() || null,
        ativo: form.ativo,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Não foi possível guardar: ${error.message}`);
      return;
    }

    setForm({ nome_completo: "", email: "", telefone: "", ativo: true });
    setMostrarForm(false);
    carregar();
  };

  const alternarAtivo = async (item: Entrevistador) => {
    const { error } = await supabase
      .from("entrevistadores")
      .update({ ativo: !item.ativo })
      .eq("id", item.id);

    if (!error) {
      carregar();
    }
  };

  const totalAtivos = lista.filter((e) => Boolean(e.ativo)).length;

  const filtrados = lista.filter((e) => {
    const termo = busca.toLowerCase();
    const matchBusca =
      e.nome_completo.toLowerCase().includes(termo) ||
      (e.email || "").toLowerCase().includes(termo) ||
      (e.telefone || "").includes(busca);

    if (!matchBusca) return false;
    if (filtro === "ativos") return Boolean(e.ativo);
    if (filtro === "inativos") return !e.ativo;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="bg-gradient-to-r from-white via-white to-indigo-50/70 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Entrevistadores
            </h1>
            <p className="text-sm text-gray-500">
              Equipa responsável pelas entrevistas e acompanhamento.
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Novo Entrevistador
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
            Total na equipa
          </span>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {carregando ? "—" : lista.length}
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Ativos
          </span>
          <p className="text-3xl font-bold text-emerald-600 mt-2">
            {carregando ? "—" : totalAtivos}
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Inativos
          </span>
          <p className="text-3xl font-bold text-gray-500 mt-2">
            {carregando ? "—" : lista.length - totalAtivos}
          </p>
        </div>
      </div>

      {/* Formulário rápido */}
      {mostrarForm && (
        <form
          onSubmit={handleCriar}
          className="bg-white border border-indigo-200/80 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-gray-900">
            Adicionar entrevistador
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Nome completo *
              </label>
              <input
                required
                value={form.nome_completo}
                onChange={(e) =>
                  setForm({ ...form, nome_completo: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                Telefone
              </label>
              <input
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Ativo no sistema
            </label>

            <div className="flex items-center gap-2">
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
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-60"
              >
                {salvando ? "A guardar..." : "Guardar"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Barra de busca e filtro */}
      <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail ou telefone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          {(
            [
              ["todos", "Todos"],
              ["ativos", "Ativos"],
              ["inativos", "Inativos"],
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

      {/* Lista */}
      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm divide-y divide-gray-100">
        {carregando ? (
          <div className="p-6 space-y-3">
            <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : filtrados.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            Nenhum entrevistador encontrado.
          </p>
        ) : (
          filtrados.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 hover:bg-indigo-50/30 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {iniciais(item.nome_completo)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {item.nome_completo}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-0.5">
                    {item.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {item.email}
                      </span>
                    )}
                    {item.telefone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {item.telefone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                    item.ativo
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-gray-100 text-gray-600 border border-gray-200"
                  }`}
                >
                  {item.ativo ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      Ativo
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3" />
                      Inativo
                    </>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => alternarAtivo(item)}
                  className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {item.ativo ? "Desativar" : "Ativar"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
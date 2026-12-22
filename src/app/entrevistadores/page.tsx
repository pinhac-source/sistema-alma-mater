"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  UserPlus,
  Search,
  Mail,
  Briefcase,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

interface Entrevistador {
  id: string;
  nome: string;
  email: string;
  cargo: string | null;
  ativo: boolean;
  created_at?: string;
}

export default function EntrevistadoresPage() {
  const [lista, setLista] = useState<Entrevistador[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    cargo: "entrevistador",
    ativo: true,
  });

  const carregarEntrevistadores = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("entrevistadores")
      .select("id, nome, email, cargo, ativo, created_at")
      .order("nome", { ascending: true });

    if (error) {
      setErro(`Erro ao carregar entrevistadores: ${error.message}`);
      setCarregando(false);
      return;
    }

    setLista(data || []);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarEntrevistadores();
  }, [carregarEntrevistadores]);

  const handleCriar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim() || !form.email.trim()) return;

    setSalvando(true);
    setErro(null);

    const { error } = await supabase.from("entrevistadores").insert([
      {
        nome: form.nome.trim(),
        email: form.email.trim(),
        cargo: form.cargo.trim() || "entrevistador",
        ativo: form.ativo,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Erro ao guardar entrevistador: ${error.message}`);
      return;
    }

    setForm({ nome: "", email: "", cargo: "entrevistador", ativo: true });
    setModalAberto(false);
    carregarEntrevistadores();
  };

  const alternarAtivo = async (item: Entrevistador) => {
    setErro(null);
    const { error } = await supabase
      .from("entrevistadores")
      .update({ ativo: !item.ativo })
      .eq("id", item.id);

    if (error) {
      setErro(`Erro ao atualizar estado: ${error.message}`);
      return;
    }

    setLista((prev) =>
      prev.map((e) => (e.id === item.id ? { ...e, ativo: !e.ativo } : e))
    );
  };

  const handleExcluir = async (item: Entrevistador) => {
    const ok = window.confirm(`Excluir o entrevistador "${item.nome}"?`);
    if (!ok) return;

    setErro(null);
    const { error } = await supabase
      .from("entrevistadores")
      .delete()
      .eq("id", item.id);

    if (error) {
      setErro(`Erro ao excluir: ${error.message}`);
      return;
    }

    setLista((prev) => prev.filter((e) => e.id !== item.id));
  };

  const filtrados = lista.filter((item) => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return true;
    return (
      item.nome.toLowerCase().includes(termo) ||
      item.email.toLowerCase().includes(termo) ||
      (item.cargo && item.cargo.toLowerCase().includes(termo))
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Entrevistadores</h1>
          <p className="text-sm text-gray-500">
            {lista.length} {lista.length === 1 ? "registo" : "registos"} na equipa
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Novo Entrevistador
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
            placeholder="Pesquisar por nome, e-mail ou cargo..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      {carregando ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar entrevistadores...
        </div>
      ) : filtrados.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-semibold text-gray-800">
            Nenhum entrevistador encontrado
          </p>
          <p className="text-sm text-gray-500">
            Clique em <strong>Novo Entrevistador</strong> para adicionar alguém à equipa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-gray-900">{item.nome}</h2>
                  <button
                    type="button"
                    onClick={() => alternarAtivo(item)}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                      item.ativo
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {item.ativo ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ativo
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        Inativo
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1 text-xs text-gray-600 pt-1">
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {item.email}
                  </p>
                  {item.cargo && (
                    <p className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                      {item.cargo}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => handleExcluir(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700"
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
              <h2 className="text-lg font-bold text-gray-900">Novo Entrevistador</h2>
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
                  Nome *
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
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cargo
                </label>
                <input
                  type="text"
                  value={form.cargo}
                  onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.ativo}
                  onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                  className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                Entrevistador ativo
              </label>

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
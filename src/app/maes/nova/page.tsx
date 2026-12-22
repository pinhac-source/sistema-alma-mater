"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Save,
  UserPlus,
  User,
  MapPin,
  CheckCircle2,
} from "lucide-react";

export default function NovaMaePage() {
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [form, setForm] = useState({
    nome_completo: "",
    cpf: "",
    telefone: "",
    bairro: "",
    cidade: "",
    selecionada: false,
    status_acompanhamento: "Em análise",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!form.nome_completo.trim()) {
      setErro("Informe o nome completo.");
      return;
    }

    setSalvando(true);

    const { error } = await supabase.from("maes").insert([
      {
        nome_completo: form.nome_completo.trim(),
        cpf: form.cpf.trim() || null,
        telefone: form.telefone.trim() || null,
        bairro: form.bairro.trim() || null,
        cidade: form.cidade.trim() || null,
        selecionada: form.selecionada,
        status_acompanhamento: form.selecionada
          ? "Selecionada"
          : form.status_acompanhamento,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Não foi possível salvar a ficha: ${error.message}`);
      return;
    }

    router.push("/maes");
    router.refresh();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Cabeçalho padronizado */}
      <div className="bg-gradient-to-r from-white via-white to-rose-50/60 border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-3">
        <Link
          href="/maes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para Mães
        </Link>

        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Nova Mãe
            </h1>
            <p className="text-sm text-gray-500">
              Preencha os dados para registrar uma nova ficha no programa.
            </p>
          </div>
        </div>
      </div>

      {/* Formulário */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-6"
      >
        {erro && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {erro}
          </div>
        )}

        {/* Seção 1: Dados pessoais */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
            <User className="w-4 h-4 text-rose-500" />
            Dados pessoais
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Nome completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ex.: Maria Silva Santos"
                value={form.nome_completo}
                onChange={(e) =>
                  setForm({ ...form, nome_completo: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                CPF
              </label>
              <input
                type="text"
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Telefone
              </label>
              <input
                type="text"
                placeholder="(00) 00000-0000"
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Seção 2: Endereço e status */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
            <MapPin className="w-4 h-4 text-rose-500" />
            Localização e seleção
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Bairro
              </label>
              <input
                type="text"
                placeholder="Ex.: Centro"
                value={form.bairro}
                onChange={(e) => setForm({ ...form, bairro: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Cidade
              </label>
              <input
                type="text"
                placeholder="Ex.: Porto Alegre"
                value={form.cidade}
                onChange={(e) => setForm({ ...form, cidade: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-rose-50/40 hover:border-rose-200 cursor-pointer transition-all">
            <input
              type="checkbox"
              checked={form.selecionada}
              onChange={(e) =>
                setForm({ ...form, selecionada: e.target.checked })
              }
              className="mt-0.5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
            />
            <div className="space-y-0.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Marcar como selecionada no programa
              </span>
              <p className="text-xs text-gray-500">
                Se ficar desmarcado, a ficha entrará com o status{" "}
                <strong>Em análise</strong>.
              </p>
            </div>
          </label>
        </div>

        {/* Botões */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <Link
            href="/maes"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-rose-500 rounded-xl hover:bg-rose-600 shadow-sm shadow-rose-500/20 disabled:opacity-60 transition-all"
          >
            <Save className="w-4 h-4" />
            {salvando ? "Salvando..." : "Salvar ficha"}
          </button>
        </div>
      </form>
    </div>
  );
}
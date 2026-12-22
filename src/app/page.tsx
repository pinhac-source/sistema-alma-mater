"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Save } from "lucide-react";

export default function NovaMaePage() {
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [form, setForm] = useState({
    nome_completo: "",
    cpf: "",
    data_nascimento: "",
    telefone: "",
    nacionalidade: "Brasileira",
    raca_cor: "",
    endereco: "",
    bairro: "",
    cidade: "",
    selecionada: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (
      !form.nome_completo.trim() ||
      !form.cpf.trim() ||
      !form.data_nascimento ||
      !form.telefone.trim() ||
      !form.nacionalidade.trim() ||
      !form.raca_cor.trim() ||
      !form.endereco.trim() ||
      !form.bairro.trim()
    ) {
      setErro("Preencha todos os campos obrigatórios (*).");
      return;
    }

    setSalvando(true);

    const { error } = await supabase.from("maes").insert([
      {
        nome_completo: form.nome_completo.trim(),
        cpf: form.cpf.trim(),
        data_nascimento: form.data_nascimento,
        telefone: form.telefone.trim(),
        nacionalidade: form.nacionalidade.trim(),
        raca_cor: form.raca_cor.trim(),
        endereco: form.endereco.trim(),
        bairro: form.bairro.trim(),
        cidade: form.cidade.trim() || null,
        selecionada: form.selecionada,
      },
    ]);

    setSalvando(false);

    if (error) {
      setErro(`Não foi possível guardar a ficha: ${error.message}`);
      return;
    }

    router.push("/maes");
    router.refresh();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/maes"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-white mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Mães
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 inline-block px-2 py-0.5 rounded">
            Nova Mãe
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5"
      >
        {erro && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {erro}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome completo *
            </label>
            <input
              type="text"
              required
              value={form.nome_completo}
              onChange={(e) => setForm({ ...form, nome_completo: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CPF *
            </label>
            <input
              type="text"
              required
              value={form.cpf}
              onChange={(e) => setForm({ ...form, cpf: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data de nascimento *
            </label>
            <input
              type="date"
              required
              value={form.data_nascimento}
              onChange={(e) => setForm({ ...form, data_nascimento: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telefone *
            </label>
            <input
              type="text"
              required
              value={form.telefone}
              onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nacionalidade *
            </label>
            <input
              type="text"
              required
              value={form.nacionalidade}
              onChange={(e) => setForm({ ...form, nacionalidade: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Raça / Cor *
            </label>
            <input
              type="text"
              required
              placeholder="Ex.: Parda, Branca, Preta, Amarela, Indígena"
              value={form.raca_cor}
              onChange={(e) => setForm({ ...form, raca_cor: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Endereço *
            </label>
            <input
              type="text"
              required
              value={form.endereco}
              onChange={(e) => setForm({ ...form, endereco: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bairro *
            </label>
            <input
              type="text"
              required
              value={form.bairro}
              onChange={(e) => setForm({ ...form, bairro: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cidade
            </label>
            <input
              type="text"
              value={form.cidade}
              onChange={(e) => setForm({ ...form, cidade: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-gray-700 pt-1">
          <input
            type="checkbox"
            checked={form.selecionada}
            onChange={(e) => setForm({ ...form, selecionada: e.target.checked })}
            className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
          />
          Marcar como selecionada no programa
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <Link
            href="/maes"
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-500 rounded-lg hover:bg-rose-600 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {salvando ? "A guardar..." : "Guardar ficha"}
          </button>
        </div>
      </form>
    </div>
  );
}
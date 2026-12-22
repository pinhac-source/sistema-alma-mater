"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Save, Trash2, CheckCircle2, Clock } from "lucide-react";

interface MaeDetalhe {
  id: string;
  nome_completo: string;
  cpf: string;
  data_nascimento: string;
  telefone: string;
  nacionalidade: string;
  raca_cor: string;
  endereco: string;
  bairro: string;
  cidade: string | null;
  selecionada: boolean;
}

function DetalheMaeConteudo() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [form, setForm] = useState<MaeDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregarMae = useCallback(async () => {
    if (!id) return;
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("maes")
      .select(
        "id, nome_completo, cpf, data_nascimento, telefone, nacionalidade, raca_cor, endereco, bairro, cidade, selecionada"
      )
      .eq("id", id)
      .single();

    if (error || !data) {
      setErro("Não foi possível carregar a ficha desta mãe.");
      setCarregando(false);
      return;
    }

    setForm({
      id: data.id,
      nome_completo: data.nome_completo ?? "",
      cpf: data.cpf ?? "",
      data_nascimento: data.data_nascimento ? data.data_nascimento.slice(0, 10) : "",
      telefone: data.telefone ?? "",
      nacionalidade: data.nacionalidade ?? "",
      raca_cor: data.raca_cor ?? "",
      endereco: data.endereco ?? "",
      bairro: data.bairro ?? "",
      cidade: data.cidade ?? "",
      selecionada: Boolean(data.selecionada),
    });
    setCarregando(false);
  }, [id]);

  useEffect(() => {
    carregarMae();
  }, [carregarMae]);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    setErro(null);
    setMensagem(null);
    setSalvando(true);

    const { error } = await supabase
      .from("maes")
      .update({
        nome_completo: form.nome_completo.trim(),
        cpf: form.cpf.trim(),
        data_nascimento: form.data_nascimento,
        telefone: form.telefone.trim(),
        nacionalidade: form.nacionalidade.trim(),
        raca_cor: form.raca_cor.trim(),
        endereco: form.endereco.trim(),
        bairro: form.bairro.trim(),
        cidade: form.cidade?.trim() ? form.cidade.trim() : null,
        selecionada: form.selecionada,
      })
      .eq("id", form.id);

    setSalvando(false);

    if (error) {
      setErro(`Erro ao atualizar: ${error.message}`);
      return;
    }

    setMensagem("Alterações guardadas com sucesso.");
    router.refresh();
  };

  const handleExcluir = async () => {
    if (!form) return;
    const confirmar = window.confirm(
      `Tem certeza de que deseja excluir a ficha de "${form.nome_completo}"?`
    );
    if (!confirmar) return;

    setErro(null);
    setExcluindo(true);

    const { error } = await supabase.from("maes").delete().eq("id", form.id);

    setExcluindo(false);

    if (error) {
      setErro(`Erro ao excluir: ${error.message}`);
      return;
    }

    router.push("/maes");
    router.refresh();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/maes"
            className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Mães
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Ficha da Mãe</h1>
        </div>

        {form && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              form.selecionada
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {form.selecionada ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Selecionada
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" />
                Em análise
              </>
            )}
          </span>
        )}
      </div>

      {carregando ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar ficha...
        </div>
      ) : !form ? (
        <div className="bg-white border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {erro || "Ficha não encontrada."}
        </div>
      ) : (
        <form
          onSubmit={handleSalvar}
          className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5"
        >
          {erro && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {erro}
            </div>
          )}

          {mensagem && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              {mensagem}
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
                value={form.cidade ?? ""}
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleExcluir}
              disabled={excluindo}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              {excluindo ? "A excluir..." : "Excluir ficha"}
            </button>

            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-500 rounded-lg hover:bg-rose-600 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {salvando ? "A guardar..." : "Guardar alterações"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function DetalheMaePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          A carregar ficha...
        </div>
      }
    >
      <DetalheMaeConteudo />
    </Suspense>
  );
}
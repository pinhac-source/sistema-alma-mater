"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Save,
  RotateCcw,
  CheckCircle2,
  Building2,
  BellRing,
  ShieldCheck,
} from "lucide-react";

interface ConfiguracoesSistema {
  nomeInstituicao: string;
  emailContato: string;
  alertaEstoqueAtivo: boolean;
  margemPadraoMinima: number;
  mostrarPercentualDashboard: boolean;
}

const CHAVE_STORAGE = "alma_mater_configuracoes_v1";

const CONFIG_PADRAO: ConfiguracoesSistema = {
  nomeInstituicao: "Alma Mater",
  emailContato: "coordenacao@almamater.org",
  alertaEstoqueAtivo: true,
  margemPadraoMinima: 5,
  mostrarPercentualDashboard: true,
};

export default function ConfiguracoesPage() {
  const [form, setForm] = useState<ConfiguracoesSistema>(CONFIG_PADRAO);
  const [salvo, setSalvo] = useState(false);

  const temUrlSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const temAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  useEffect(() => {
    try {
      const bruto = localStorage.getItem(CHAVE_STORAGE);
      if (bruto) {
        const parsed = JSON.parse(bruto) as Partial<ConfiguracoesSistema>;
        setForm({ ...CONFIG_PADRAO, ...parsed });
      }
    } catch {
      // Ignora erros de leitura do storage
    }
  }, []);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(form));
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  };

  const handleRestaurar = () => {
    setForm(CONFIG_PADRAO);
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(CONFIG_PADRAO));
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-white via-white to-slate-100/80 border border-gray-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-slate-100 text-slate-700">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Configurações
            </h1>
            <p className="text-sm text-gray-500">
              Preferências gerais do painel, alertas de estoque e diagnóstico.
            </p>
          </div>
        </div>
      </div>

      {salvo && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Preferências guardadas neste navegador.
        </div>
      )}

      <form onSubmit={handleSalvar} className="space-y-6">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
            <Building2 className="w-4 h-4 text-rose-500" />
            Identidade institucional
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Nome do projeto
              </label>
              <input
                value={form.nomeInstituicao}
                onChange={(e) =>
                  setForm({ ...form, nomeInstituicao: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                E-mail da coordenação
              </label>
              <input
                type="email"
                value={form.emailContato}
                onChange={(e) =>
                  setForm({ ...form, emailContato: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
            <BellRing className="w-4 h-4 text-amber-500" />
            Alertas e visualização
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                Margem mínima padrão (referência)
              </label>
              <input
                type="number"
                min={0}
                value={form.margemPadraoMinima}
                onChange={(e) =>
                  setForm({
                    ...form,
                    margemPadraoMinima: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"
              />
            </div>

            <div className="space-y-3 pt-2 sm:pt-5">
              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.alertaEstoqueAtivo}
                  onChange={(e) =>
                    setForm({ ...form, alertaEstoqueAtivo: e.target.checked })
                  }
                  className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                Destacar alertas de estoque baixo
              </label>

              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.mostrarPercentualDashboard}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mostrarPercentualDashboard: e.target.checked,
                    })
                  }
                  className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                Mostrar barra percentual no card de Mães
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Estado do ambiente e Supabase
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/70 flex items-center justify-between">
              <span className="text-gray-600">NEXT_PUBLIC_SUPABASE_URL</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  temUrlSupabase
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {temUrlSupabase ? "Configurada" : "Em falta"}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/70 flex items-center justify-between">
              <span className="text-gray-600">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  temAnonKey
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {temAnonKey ? "Configurada" : "Em falta"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleRestaurar}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar padrão
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 shadow-sm shadow-rose-500/20 transition-all"
          >
            <Save className="w-4 h-4" />
            Guardar configurações
          </button>
        </div>
      </form>
    </div>
  );
}
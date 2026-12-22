"use client";

import { useState, useEffect } from "react";
import { Save, CheckCircle2, Database } from "lucide-react";

interface ConfiguracaoSistema {
  nomeInstituicao: string;
  emailCoordenacao: string;
  localEstoquePadrao: string;
  nacionalidadePadrao: string;
}

const STORAGE_KEY = "alma_mater_config_v1";

const PADRAO: ConfiguracaoSistema = {
  nomeInstituicao: "Alma Mater",
  emailCoordenacao: "coordenacao@almamater.org",
  localEstoquePadrao: "Estoque Geral/Sertório",
  nacionalidadePadrao: "Brasileira",
};

export default function ConfiguracoesPage() {
  const [form, setForm] = useState<ConfiguracaoSistema>(PADRAO);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (bruto) {
        setForm({ ...PADRAO, ...JSON.parse(bruto) });
      }
    } catch {
      // Ignora erro de leitura em ambientes restritos
    }
  }, []);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      setSalvo(true);
      setTimeout(() => setSalvo(false), 3000);
    } catch {
      setSalvo(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500">
          Preferências locais da coordenação e valores padrão do sistema
        </p>
      </div>

      <form
        onSubmit={handleSalvar}
        className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5"
      >
        {salvo && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Preferências guardadas neste navegador.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome da instituição
            </label>
            <input
              type="text"
              value={form.nomeInstituicao}
              onChange={(e) =>
                setForm({ ...form, nomeInstituicao: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail da coordenação
            </label>
            <input
              type="email"
              value={form.emailCoordenacao}
              onChange={(e) =>
                setForm({ ...form, emailCoordenacao: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Local de estoque padrão
            </label>
            <input
              type="text"
              value={form.localEstoquePadrao}
              onChange={(e) =>
                setForm({ ...form, localEstoquePadrao: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nacionalidade padrão (Mães)
            </label>
            <input
              type="text"
              value={form.nacionalidadePadrao}
              onChange={(e) =>
                setForm({ ...form, nacionalidadePadrao: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-500 rounded-lg hover:bg-rose-600"
          >
            <Save className="w-4 h-4" />
            Guardar preferências
          </button>
        </div>
      </form>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-gray-900 font-semibold text-sm">
          <Database className="w-4 h-4 text-rose-500" />
          Conexão e banco de dados
        </div>
        <p className="text-xs text-gray-500">
          As credenciais do Supabase ficam em <code className="text-gray-700">.env.local</code>{" "}
          e as alterações de colunas ou permissões continuam centralizadas no SQL Editor do Supabase.
        </p>
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  FileText,
  Package,
  Box,
  Layers,
  Settings,
  LogOut,
  HeartHandshake,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const linkClass = (href: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href));
    return `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-rose-50 text-rose-600"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`;
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col justify-between p-4 shrink-0">
      <div>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-2 py-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-rose-600 tracking-tight">
            Alma Mater
          </span>
        </div>

        {/* Cartão do Utilizador */}
        <div className="bg-rose-50/60 border border-rose-100 rounded-xl p-3 mb-6 flex items-center justify-between">
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-gray-800 truncate">
              Coordenação
            </p>
            <p className="text-xs text-gray-500 truncate">
              coordenacao@almamater...
            </p>
          </div>
          <Settings className="w-4 h-4 text-gray-400 shrink-0" />
        </div>

        {/* Navegação */}
        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Menu Principal
        </p>

        <nav className="space-y-1">
          <Link href="/" className={linkClass("/")}>
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Link>

          <Link href="/maes" className={linkClass("/maes")}>
            <Users className="w-4 h-4" />
            Mães
          </Link>

          <Link href="/entrevistadores" className={linkClass("/entrevistadores")}>
            <UserCheck className="w-4 h-4" />
            Entrevistadores
          </Link>

          <Link href="/relatorios" className={linkClass("/relatorios")}>
            <FileText className="w-4 h-4" />
            Relatórios
          </Link>

          {/* Submenu Estoque */}
          <div className="pt-2">
            <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-700">
              <Package className="w-4 h-4 text-gray-500" />
              Estoque
            </div>
            <div className="pl-7 space-y-1">
              <Link href="/estoque/itens" className={linkClass("/estoque/itens")}>
                <Box className="w-4 h-4" />
                Itens
              </Link>
              <Link href="/estoque/kits" className={linkClass("/estoque/kits")}>
                <Layers className="w-4 h-4" />
                Kits
              </Link>
            </div>
          </div>

          <Link href="/configuracoes" className={linkClass("/configuracoes")}>
            <Settings className="w-4 h-4" />
            Configurações
          </Link>
        </nav>
      </div>

      {/* Rodapé */}
      <button
        type="button"
        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors w-full"
      >
        <LogOut className="w-4 h-4" />
        Sair
      </button>
    </aside>
  );
}
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  FileText,
  Boxes,
  Package,
  Layers,
  Settings,
  HeartHandshake,
  LogOut,
} from "lucide-react";

function SidebarContent() {
  const pathname = usePathname();

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const navItemClass = (active: boolean) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      active
        ? "bg-rose-50 text-rose-600 shadow-xs ring-1 ring-rose-100"
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`;

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-gray-200/80 min-h-screen flex flex-col justify-between p-4">
      <div className="space-y-6">
        <Link href="/" className="flex items-center gap-2.5 px-2 pt-1">
          <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-sm shadow-rose-500/25">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-rose-600 block leading-none">
              Alma Mater
            </span>
            <span className="text-[11px] text-gray-400">Gestão Social</span>
          </div>
        </Link>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50/80 to-white border border-rose-100/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-900 truncate">
              Coordenação
            </p>
            <p className="text-[11px] text-gray-500 truncate">
              coordenacao@almamater...
            </p>
          </div>
          <Link
            href="/configuracoes"
            aria-label="Configurações"
            className="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>

        <nav className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Menu Principal
          </p>

          <Link href="/" className={navItemClass(isActive("/", true))}>
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Link>

          <Link href="/maes" className={navItemClass(isActive("/maes"))}>
            <Users className="w-4 h-4" />
            Mães
          </Link>

          <Link
            href="/entrevistadores"
            className={navItemClass(isActive("/entrevistadores"))}
          >
            <UserCheck className="w-4 h-4" />
            Entrevistadores
          </Link>

          <Link
            href="/relatorios"
            className={navItemClass(isActive("/relatorios"))}
          >
            <FileText className="w-4 h-4" />
            Relatórios
          </Link>

          <div className="pt-3 space-y-1">
            <div className="flex items-center gap-2 px-3 pb-1 text-xs font-semibold text-gray-400">
              <Boxes className="w-3.5 h-3.5" />
              Estoque
            </div>

            <Link
              href="/estoque/itens"
              className={`pl-7 ${navItemClass(isActive("/estoque/itens"))}`}
            >
              <Package className="w-4 h-4" />
              Itens
            </Link>

            <Link
              href="/estoque/kits"
              className={`pl-7 ${navItemClass(isActive("/estoque/kits"))}`}
            >
              <Layers className="w-4 h-4" />
              Kits
            </Link>
          </div>

          <div className="pt-3">
            <Link
              href="/configuracoes"
              className={navItemClass(isActive("/configuracoes"))}
            >
              <Settings className="w-4 h-4" />
              Configurações
            </Link>
          </div>
        </nav>
      </div>

      <button
        type="button"
        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-rose-600 hover:bg-rose-50/60 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Sair
      </button>
    </aside>
  );
}

export default function Sidebar() {
  return (
    <Suspense fallback={<aside className="w-64 shrink-0 bg-white border-r border-gray-200 min-h-screen" />}>
      <SidebarContent />
    </Suspense>
  );
}
import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Alma Mater - Sistema de Gestão",
  description: "Gestão de mães, entrevistas, doações e estoque",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <div className="flex min-h-screen">
          <Suspense
            fallback={
              <aside className="w-64 bg-white border-r border-gray-200 shrink-0" />
            }
          >
            <Sidebar />
          </Suspense>
          <main className="flex-1 bg-slate-50 text-gray-900 p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
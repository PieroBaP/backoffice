'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#070708] text-white/60 text-xs py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-head font-bold text-base text-white">AGENDA KODO</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent text-black">
              TALLER BACKOFFICE
            </span>
            <span className="text-white/40">• 7 Sedes · 1 Solo Calendario</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-white/50">
            <Link href="/tablero" className="hover:text-accent transition-colors">Tablero Bahías</Link>
            <Link href="/agenda" className="hover:text-accent transition-colors">Agenda Central</Link>
            <Link href="/ordenes" className="hover:text-accent transition-colors">Órdenes</Link>
            <Link href="/repuestos" className="hover:text-accent transition-colors">Repuestos</Link>
            <Link href="/indicadores" className="hover:text-accent transition-colors">KPIs</Link>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.06] mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/40">
          <div>
            © 2026 Kodo Motors S.A.C. · Sistema Operativo de Taller (Restringido para Personal Autorizado).
          </div>
          <div className="flex items-center gap-2">
            <span className="text-accent font-semibold">Node.js Express + MySQL kodo_db</span>
          </div>
        </div>
      </div>
    </footer>
  );
}


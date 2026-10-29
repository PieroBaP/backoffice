'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Calendar, Wrench, ShieldCheck, CheckCircle2, BarChart3, 
  Package, MapPin, Car, Menu, X, ChevronDown, RefreshCw
} from 'lucide-react';
import { api } from '../lib/api';

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [salud, setSalud] = useState<'online' | 'error' | 'loading'>('loading');

  useEffect(() => {
    async function checkHealth() {
      try {
        const data = await api.getSalud();
        setSalud(data?.ok ? 'online' : 'error');
      } catch {
        setSalud('error');
      }
    }
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { href: '/', label: 'Centro de Control' },
    { href: '/tablero', label: 'Tablero Bahías (Kanban)' },
    { href: '/agenda', label: 'Agenda 7 Sedes' },
    { href: '/ordenes', label: 'Órdenes de Trabajo' },
    { href: '/postventa', label: 'Post-Venta & CSAT' },
    { href: '/indicadores', label: 'KPIs Gerenciales' },
  ];

  const adminLinks = [
    { href: '/repuestos', label: 'Repuestos & Inventario', icon: Package },
    { href: '/sedes', label: 'Sedes Operativas', icon: MapPin },
    { href: '/servicios', label: 'Servicios de Taller', icon: Wrench },
    { href: '/catalogo', label: 'Catálogo Unidades', icon: Car },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0be6] backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/30 to-accent/10 border border-accent/40 flex items-center justify-center text-accent group-hover:scale-105 transition-transform shadow-[0_0_15px_rgba(243,255,52,0.25)]">
              <span className="font-head font-bold text-lg text-accent">K</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-head font-bold text-base tracking-wider text-white">AGENDA KODO</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-accent text-black">
                  TALLER & STAFF
                </span>
              </div>
              <span className="text-[11px] text-white/50 block font-normal tracking-wide">
                Sistema de Operaciones · 7 Sedes
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Dropdown for Master Data / CRUD */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
              >
                <span>Administración</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1c1c1e] border border-white/10 shadow-2xl p-2 z-50">
                  <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-white/40 font-semibold">
                    Maestros CRUD
                  </div>
                  {adminLinks.map((al) => {
                    const Icon = al.icon;
                    return (
                      <Link
                        key={al.href}
                        href={al.href}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-white/80 hover:text-white hover:bg-white/5"
                      >
                        <Icon className="w-4 h-4 text-accent" />
                        <span>{al.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right Status */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px]">
              <span
                className={`w-2 h-2 rounded-full ${
                  salud === 'online'
                    ? 'bg-ok shadow-[0_0_8px_#3ddc84]'
                    : salud === 'error'
                    ? 'bg-bad shadow-[0_0_8px_#ff5a4f]'
                    : 'bg-white/40 animate-pulse'
                }`}
              />
              <span className="text-white/60">
                {salud === 'online' ? 'API 4000 Sincronizada' : salud === 'error' ? 'API Desconectada' : 'Conectando...'}
              </span>
            </div>

            <Link href="/tablero" className="btn !h-9 !px-4 text-xs font-semibold">
              Tablero Bahías
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0e0e10] border-b border-white/10 px-4 pt-3 pb-6 space-y-2">
          <div className="grid grid-cols-2 gap-2 mb-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl text-xs font-medium text-center ${
                  pathname === link.href
                    ? 'bg-accent text-black font-semibold'
                    : 'bg-white/5 text-white/80'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="h-px bg-white/10 my-2" />
          <div className="text-[11px] uppercase tracking-wider text-white/40 px-1 font-semibold">
            Módulos CRUD
          </div>
          <div className="grid grid-cols-2 gap-2">
            {adminLinks.map((al) => (
              <Link
                key={al.href}
                href={al.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs bg-white/5 text-white/70 hover:text-white text-center"
              >
                {al.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}


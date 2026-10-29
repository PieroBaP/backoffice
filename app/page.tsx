'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Calendar, Wrench, ShieldCheck, CheckCircle2, BarChart3, 
  Package, MapPin, Car, ArrowRight, Star, Clock, AlertTriangle
} from 'lucide-react';
import { api } from '../lib/api';

export default function TallerHomePage() {
  const [data, setData] = useState({
    sedesCount: 0,
    serviciosCount: 0,
    reservasCount: 0,
    ordenesCount: 0,
    ordenesEnProceso: 0,
    repuestosAlerta: 0,
    csat: '5.0',
    loading: true,
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [sedes, servicios, reservas, ordenes, repuestos, encuestas] = await Promise.allSettled([
          api.getSedes(),
          api.getServicios(),
          api.getReservas(),
          api.getOrdenes(),
          api.getRepuestos({ bajo_stock: 'true' }),
          api.getEncuestas(),
        ]);

        const sList = sedes.status === 'fulfilled' ? sedes.value || [] : [];
        const svList = servicios.status === 'fulfilled' ? servicios.value || [] : [];
        const rList = reservas.status === 'fulfilled' ? reservas.value || [] : [];
        const oList = ordenes.status === 'fulfilled' ? ordenes.value || [] : [];
        const repList = repuestos.status === 'fulfilled' ? repuestos.value || [] : [];
        const encList = encuestas.status === 'fulfilled' ? encuestas.value || [] : [];

        let promedioCsat = '5.0';
        if (encList.length > 0) {
          const suma = encList.reduce((acc, curr) => acc + (Number(curr.puntuacion) || 5), 0);
          promedioCsat = (suma / encList.length).toFixed(1);
        }

        setData({
          sedesCount: sList.length,
          serviciosCount: svList.length,
          reservasCount: rList.length,
          ordenesCount: oList.length,
          ordenesEnProceso: oList.filter((o) => o.estado === 'en_proceso').length,
          repuestosAlerta: repList.length,
          csat: promedioCsat,
          loading: false,
        });
      } catch {
        setData((prev) => ({ ...prev, loading: false }));
      }
    }
    loadDashboard();
  }, []);

  const modulos = [
    {
      title: 'Tablero del Día (Kanban)',
      href: '/tablero',
      desc: 'Control de bahías físicas en vivo para los turnos mañana y tarde. Avanza los vehículos por las 5 etapas operativas.',
      icon: Wrench,
      badge: 'Jefe de Taller',
      color: 'accent',
    },
    {
      title: 'Agenda Central (7 Sedes)',
      href: '/agenda',
      desc: 'Matriz horizontal de elevadores y bahías unificada. Evita la sobreventa de citas y coordina disponibilidad.',
      icon: Calendar,
      badge: 'Call Center',
      color: 'info',
    },
    {
      title: 'Órdenes de Servicio',
      href: '/ordenes',
      desc: 'Emisión de OT, inspección técnica de 21 puntos Mazda, inventario de ingreso y liquidación de costos.',
      icon: ShieldCheck,
      badge: 'Asesores',
      color: 'ok',
    },
    {
      title: 'Bandeja Post-Venta & CSAT',
      href: '/postventa',
      desc: 'Llamadas de seguimiento a las 48 horas de entrega y encuestas de satisfacción con validación de trigger.',
      icon: CheckCircle2,
      badge: 'Calidad',
      color: 'ok',
    },
    {
      title: 'Indicadores & KPIs',
      href: '/indicadores',
      desc: 'Panel de control de operaciones: cero citas fuera de sistema, ocupación de red y métricas por técnico.',
      icon: BarChart3,
      badge: 'Gerencia',
      color: 'warn',
    },
    {
      title: 'Inventario de Repuestos',
      href: '/repuestos',
      desc: 'Stock de repuestos genuinos Mazda con alertas automáticas de nivel crítico y protección de borrado lógico.',
      icon: Package,
      badge: 'Almacén',
      color: 'warn',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
            Consola Operativa de Kodo Motors
          </span>
          <span className="text-white/30">•</span>
          <span className="text-xs text-white/60">Red Mazda 7 Sedes</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight font-head">
          Centro de Control de Taller & Backoffice
        </h1>
        <p className="text-xs text-white/60 mt-1 max-w-3xl">
          Monitoreo unificado de la capacidad física de elevadores, flujo de órdenes de servicio e inventario en tiempo real sobre la base de datos común de Kodo Motors.
        </p>
      </div>

      {/* Hero KPIs Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="hero-kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-[#3d4200] font-bold">
            Elevadores Activos (En Taller)
          </span>
          <strong>{data.ordenesEnProceso}</strong>
          <span className="text-xs font-semibold text-black/80">Vehículos en proceso físico</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Total Órdenes Registradas
          </span>
          <strong className="text-white">{data.ordenesCount}</strong>
          <span className="text-[10px] text-white/50">{data.reservasCount} citas en agenda</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Repuestos en Alerta de Stock
          </span>
          <strong className={data.repuestosAlerta > 0 ? 'text-warn' : 'text-ok'}>
            {data.repuestosAlerta}
          </strong>
          <span className="text-[10px] text-white/50">Por debajo del mínimo</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Satisfacción General CSAT
          </span>
          <strong className="text-ok flex items-center gap-1.5">
            {data.csat} <Star className="w-4 h-4 fill-ok" />
          </strong>
          <span className="text-[10px] text-white/50">Encuestas validadas</span>
        </div>
      </div>

      {/* Modules Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white font-head">
            Módulos del Sistema Operativo
          </h2>
          <span className="text-xs text-white/40">Puertas 2 y 3: Taller y Asesores</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modulos.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="card p-6 rounded-3xl hover:border-accent/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white group-hover:text-accent group-hover:scale-105 transition-all">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-head font-bold uppercase px-2 py-0.5 rounded bg-white/5 border border-white/10 text-accent">
                      {mod.badge}
                    </span>
                  </div>

                  <h3 className="font-head font-bold text-lg text-white group-hover:text-accent transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 mt-6 flex items-center justify-between text-xs text-accent font-semibold">
                  <span>Acceder al módulo</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Access to CRUD Maestros */}
      <div className="card p-6 rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-head text-base font-bold text-white">
            Módulos de Gestión de Datos Maestros (CRUD)
          </h3>
          <span className="text-xs text-white/40">Borrado lógico activo en toda la base</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <Link
            href="/sedes"
            className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all block"
          >
            <div className="font-head font-bold text-white text-sm">Sedes ({data.sedesCount})</div>
            <div className="text-[11px] text-white/50">Direcciones y horarios</div>
          </Link>
          <Link
            href="/servicios"
            className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all block"
          >
            <div className="font-head font-bold text-white text-sm">Servicios ({data.serviciosCount})</div>
            <div className="text-[11px] text-white/50">Precios y duraciones</div>
          </Link>
          <Link
            href="/repuestos"
            className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all block"
          >
            <div className="font-head font-bold text-white text-sm">Repuestos</div>
            <div className="text-[11px] text-white/50">Inventario y stock</div>
          </Link>
          <Link
            href="/catalogo"
            className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all block"
          >
            <div className="font-head font-bold text-white text-sm">Catálogo Mazda</div>
            <div className="text-[11px] text-white/50">Unidades 2026</div>
          </Link>
        </div>
      </div>
    </div>
  );
}


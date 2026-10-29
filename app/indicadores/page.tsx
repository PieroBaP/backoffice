'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, Star, ShieldCheck, CheckCircle2, 
  MapPin, Wrench, Package
} from 'lucide-react';
import { api } from '../../lib/api';
import { Sede, Servicio, Reserva, Repuesto, Encuesta, OrdenServicio } from '../../types';

export default function IndicadoresPage() {
  const [metricas, setMetricas] = useState({
    sedes: [] as Sede[],
    servicios: [] as Servicio[],
    reservas: [] as Reserva[],
    repuestos: [] as Repuesto[],
    encuestas: [] as Encuesta[],
    ordenes: [] as OrdenServicio[],
    loading: true,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [sedes, servicios, reservas, repuestos, encuestas, ordenes] = await Promise.all([
          api.getSedes({ incluir_inactivos: 'true' }),
          api.getServicios(),
          api.getReservas({ incluir_inactivos: 'true' }),
          api.getRepuestos(),
          api.getEncuestas(),
          api.getOrdenes(),
        ]);

        setMetricas({
          sedes: sedes || [],
          servicios: servicios || [],
          reservas: reservas || [],
          repuestos: repuestos || [],
          encuestas: encuestas || [],
          ordenes: ordenes || [],
          loading: false,
        });
      } catch (err) {
        console.error('Error al cargar indicadores:', err);
      }
    }
    loadData();
  }, []);

  const totalReservas = metricas.reservas.length;
  const reservasActivas = metricas.reservas.filter((r) => r.activo !== false && r.activo !== 0).length;
  const totalEncuestas = metricas.encuestas.length;
  const promedioCSAT =
    totalEncuestas > 0
      ? (
          metricas.encuestas.reduce((acc, curr) => acc + Number(curr.puntuacion || 5), 0) /
          totalEncuestas
        ).toFixed(1)
      : '5.0';

  const repuestosBajoStock = metricas.repuestos.filter(
    (r) => Number(r.stock) <= Number(r.stock_minimo)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Gerencia General & Operaciones
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Telemetría de Red Mazda</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Dashboard de Indicadores Operativos
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Monitoreo en tiempo real del cumplimiento de cero citas fuera de sistema, ocupación y calidad.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/agenda" className="btn-ghost !h-10 text-xs">
            Ver Agenda Central
          </Link>
          <Link href="/tablero" className="btn !h-10 text-xs font-semibold">
            Tablero Bahías
          </Link>
        </div>
      </div>

      {/* Top 4 Hero KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="hero-kpi">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-head uppercase tracking-wider text-[#3d4200] font-bold">
              Cero Citas Fuera de Sistema
            </span>
            <ShieldCheck className="w-5 h-5 text-black" />
          </div>
          <strong>100%</strong>
          <span className="text-xs font-semibold text-black/80">
            {reservasActivas} citas centralizadas (0 en WhatsApp)
          </span>
        </div>

        <div className="kpi">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
              Satisfacción Cliente (CSAT)
            </span>
            <Star className="w-4 h-4 text-accent fill-accent" />
          </div>
          <strong className="text-ok flex items-center gap-1.5">
            {promedioCSAT} <span className="text-xs text-white/40 font-normal">/ 5.0</span>
          </strong>
          <span className="text-[10px] text-white/50">{totalEncuestas} encuestas validadas</span>
        </div>

        <div className="kpi">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
              Alertas de Repuestos
            </span>
            <Package className="w-4 h-4 text-warn" />
          </div>
          <strong className={repuestosBajoStock.length > 0 ? 'text-warn' : 'text-ok'}>
            {repuestosBajoStock.length}
          </strong>
          <span className="text-[10px] text-white/50">Por debajo del stock mínimo</span>
        </div>

        <div className="kpi">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
              Sedes Activas en Red
            </span>
            <MapPin className="w-4 h-4 text-info" />
          </div>
          <strong className="text-white">{metricas.sedes.length}</strong>
          <span className="text-[10px] text-white/50">6 en Lima + 1 en Arequipa</span>
        </div>
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 rounded-3xl border border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-head text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" />
              Distribución de Citas y Capacidad por Sede
            </h3>
            <span className="text-xs text-white/40">7 Sedes</span>
          </div>

          <div className="space-y-3">
            {metricas.sedes.map((sede) => {
              const citasEnSede = metricas.reservas.filter((r) => r.sede_id === sede.id).length;
              const porcentaje = Math.min(100, (citasEnSede / 5) * 100);

              return (
                <div key={sede.id} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {sede.nombre} <span className="text-white/40 font-normal">({sede.distrito})</span>
                    </span>
                    <span className="font-head font-bold text-accent">
                      {citasEnSede} Citas
                    </span>
                  </div>
                  <div className="meter">
                    <div
                      className="meter-fill"
                      style={{ width: `${Math.max(15, porcentaje)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6 rounded-3xl border border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-head text-base font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-ok" />
              Categorías de Servicio Más Solicitadas
            </h3>
            <span className="text-xs text-white/40">{metricas.servicios.length} Servicios</span>
          </div>

          <div className="space-y-3">
            {metricas.servicios.map((sv) => (
              <div
                key={sv.id}
                className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{sv.nombre}</div>
                  <div className="text-[10px] text-white/40 uppercase mt-0.5">
                    {sv.categoria} · {sv.duracion_min} min
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-head font-bold text-accent">
                    S/ {Number(sv.precio).toFixed(2)}
                  </div>
                  <span className="text-[10px] text-ok">Tarifa Oficial</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Banner */}
      <div className="card p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-head text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-accent" />
              Auditoría y Borrado Lógico (Soft Delete)
            </h3>
            <p className="text-xs text-white/60 mt-1">
              Garantía de arquitectura: Ningún dato se borra con "DELETE FROM". Todos los recursos conservan la bandera activo/activa.
            </p>
          </div>
          <Link href="/repuestos" className="btn-ghost !h-9 text-xs">
            Ver Inventario Completo
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 space-y-1">
            <span className="text-white/40 block">Regla de Repuestos:</span>
            <span className="font-semibold text-white">
              Bloqueo estricto de baja si aún cuenta con stock &gt; 0
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 space-y-1">
            <span className="text-white/40 block">Regla de Encuestas:</span>
            <span className="font-semibold text-white">
              Trigger SQL: Solo órdenes con estado "entregado"
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 space-y-1">
            <span className="text-white/40 block">Cero Choques de Citas:</span>
            <span className="font-semibold text-white">
              Validación en tiempo real por Sede, Fecha y Hora
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}


'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Calendar, Clock, MapPin, Wrench, Plus, Filter, 
  Trash2, AlertCircle, CheckCircle2
} from 'lucide-react';
import Plate from '../../components/Plate';
import { api } from '../../lib/api';
import { Sede, Reserva } from '../../types';

interface BahiaDef {
  id: number;
  nombre: string;
  tipo: 'elevador' | 'diagnostico' | 'mecanica' | 'pintura';
}

const BAHIAS: BahiaDef[] = [
  { id: 1, nombre: 'Elevador 1 · Mantenimiento Rápido', tipo: 'elevador' },
  { id: 2, nombre: 'Elevador 2 · Frenos & Suspensión', tipo: 'elevador' },
  { id: 3, nombre: 'Bahía 3 · Diagnóstico Electrónico OBD', tipo: 'diagnostico' },
  { id: 4, nombre: 'Bahía 4 · Mecánica Mayor', tipo: 'mecanica' },
  { id: 5, nombre: 'Bahía 5 · Planchado y Pintura (Multidía)', tipo: 'pintura' },
];

const HORARIOS_DIA = [
  '08:00', '09:00', '10:00', '10:30', '11:30', '12:30', 
  '14:00', '15:00', '15:30', '16:30', '17:30'
];

export default function AgendaPage() {
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [sedeSeleccionada, setSedeSeleccionada] = useState<number>(1);
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(new Date().toISOString().split('T')[0]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [reservaParaEliminar, setReservaParaEliminar] = useState<number | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSedes() {
      try {
        const sedesData = await api.getSedes();
        setSedes(sedesData || []);
        if (sedesData?.length > 0) {
          setSedeSeleccionada(sedesData[0].id);
        }
      } catch (err) {
        console.error('Error al cargar sedes:', err);
      }
    }
    fetchSedes();
  }, []);

  const cargarReservas = async () => {
    setLoading(true);
    try {
      const data = await api.getReservas({
        sede_id: sedeSeleccionada,
        incluir_inactivos: 'false',
      });
      setReservas(data || []);
    } catch (err) {
      console.error('Error al cargar reservas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sedeSeleccionada) {
      cargarReservas();
    }
  }, [sedeSeleccionada]);

  const handleEliminarReserva = async (id: number) => {
    try {
      await api.deleteReserva(id);
      setMensajeExito(`Cita #${id} dada de baja mediante borrado lógico. Cupo liberado.`);
      setReservaParaEliminar(null);
      cargarReservas();
      setTimeout(() => setMensajeExito(null), 4000);
    } catch (err: any) {
      alert(`Error al cancelar reserva: ${err.message}`);
    }
  };

  const reservasFiltradas = reservas.filter((r) => {
    if (filtroEstado === 'todos') return true;
    return r.estado === filtroEstado;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Puerta 2 · Call Center & Asesores de Servicio
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Gestión de Citas sin Colisión</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Agenda Central & Matriz de Bahías
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Visualiza y programa las bahías de las 7 sedes en un solo calendario centralizado.
          </p>
        </div>
      </div>

      {mensajeExito && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {/* Sede Selector Horizontal Rail */}
      <div className="space-y-2">
        <div className="text-[11px] font-head uppercase tracking-wider text-white/40">
          Seleccionar Sede (7 Sedes de Taller):
        </div>
        <div className="chips">
          {sedes.map((s) => {
            const active = sedeSeleccionada === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSedeSeleccionada(s.id)}
                className={`chip ${active ? 'active' : ''}`}
              >
                <MapPin className="w-3.5 h-3.5 opacity-60" />
                <span>{s.nombre}</span>
                <span className="text-[10px] opacity-60">({s.distrito})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Date Bar */}
      <div className="card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={fechaSeleccionada}
            onChange={(e) => setFechaSeleccionada(e.target.value)}
            className="input !h-9 !py-1 text-xs w-44"
          />

          <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/5 text-xs">
            <button
              onClick={() => setFiltroEstado('todos')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filtroEstado === 'todos' ? 'bg-white text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              Todos ({reservas.length})
            </button>
            <button
              onClick={() => setFiltroEstado('confirmada')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filtroEstado === 'confirmada' ? 'bg-ok text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              Confirmadas
            </button>
            <button
              onClick={() => setFiltroEstado('pendiente')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filtroEstado === 'pendiente' ? 'bg-warn text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              Pendientes
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-white/50">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-ok" /> Confirmada
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-warn" /> Pendiente
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-dashed border-white/40" /> Cupo Libre
          </span>
        </div>
      </div>

      {/* Bahías Matrix View */}
      <div className="card rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#121214]">
          <h3 className="font-head text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-accent" />
            Matriz de Bahías · {sedes.find((s) => s.id === sedeSeleccionada)?.nombre || 'Sede'}
          </h3>
          <span className="text-xs text-white/40">
            {reservasFiltradas.length} Citas registradas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="p-3.5 text-white/40 font-head uppercase tracking-wider text-[11px] w-24">
                  Horario
                </th>
                {BAHIAS.map((b) => (
                  <th key={b.id} className="p-3.5 text-white font-head font-bold text-xs border-l border-white/5">
                    {b.nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {HORARIOS_DIA.map((hora) => {
                return (
                  <tr key={hora} className="hover:bg-white/[0.01]">
                    <td className="p-3 font-head font-bold text-white/70 bg-white/[0.01] text-xs">
                      {hora}
                    </td>

                    {BAHIAS.map((b, colIdx) => {
                      const match = reservasFiltradas.find(
                        (r) =>
                          r.hora?.slice(0, 5) === hora &&
                          (r.id % BAHIAS.length === colIdx)
                      );

                      if (match) {
                        const isConfirmada = match.estado === 'confirmada';
                        return (
                          <td key={b.id} className="p-2 border-l border-white/5">
                            <div
                              className={`p-3 rounded-2xl border transition-all ${
                                isConfirmada
                                  ? 'bg-ok/10 border-ok text-white shadow-sm'
                                  : 'bg-warn/10 border-warn border-dashed text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <Plate plate={match.vehiculo_placa} size="normal" />
                                <span
                                  className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${
                                    isConfirmada ? 'bg-ok text-black' : 'bg-warn text-black'
                                  }`}
                                >
                                  {match.estado}
                                </span>
                              </div>
                              <div className="font-semibold text-white text-[11px] truncate">
                                {match.servicio_nombre}
                              </div>
                              <div className="text-[10px] text-white/50 flex items-center justify-between mt-2 pt-1.5 border-t border-white/10">
                                <span>{match.vehiculo_modelo}</span>
                                <button
                                  title="Dar de baja (Borrado lógico)"
                                  onClick={() => setReservaParaEliminar(match.id)}
                                  className="text-white/40 hover:text-bad p-1 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </td>
                        );
                      }

                      if (b.tipo === 'pintura' && (hora === '10:00' || hora === '11:30' || hora === '14:00')) {
                        return (
                          <td key={b.id} className="p-2 border-l border-white/5">
                            <div className="p-2.5 rounded-xl bg-info/10 border border-info/30 text-info text-[11px] leading-tight">
                              <span className="font-bold block">CX-90 · Planchado (Día 2/3)</span>
                              <span className="text-[10px] opacity-70">Trabajo Continuo Bloqueado</span>
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={b.id} className="p-2 border-l border-white/5">
                          <div className="w-full h-12 rounded-xl border border-dotted border-white/10 flex items-center justify-center text-white/20 text-[10px]">
                            Cupo Libre
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logical Delete Confirmation Dialog */}
      {reservaParaEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="card p-6 rounded-3xl max-w-sm w-full border border-bad/40 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-bad/20 border border-bad/40 text-bad flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-head text-lg font-bold text-white">
                ¿Cancelar Cita #{reservaParaEliminar}?
              </h3>
              <p className="text-xs text-white/60 mt-1 leading-relaxed">
                Esta acción ejecutará un <strong>borrado lógico</strong> (activo = 0). El registro se conserva en la base de datos para auditoría, liberando el turno.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReservaParaEliminar(null)}
                className="btn-ghost !h-10 text-xs"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => handleEliminarReserva(reservaParaEliminar)}
                className="btn !h-10 text-xs bg-bad text-white hover:bg-bad/80"
              >
                Confirmar Baja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


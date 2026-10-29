'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, Wrench, CheckCircle2, User, Clock, 
  Car, Plus, Filter, FileText, Check, AlertCircle, Sparkles
} from 'lucide-react';
import Plate from '../../components/Plate';
import { api } from '../../lib/api';
import { OrdenServicio, Sede, Servicio, Vehiculo } from '../../types';

const CHECKLIST_21_PUNTOS = [
  'Escaneo electrónico OBD-II de módulos de motor y transmisión',
  'Comprobación de batería y sistema de carga Skyactiv',
  'Nivel y estado de aceite de motor y filtro genuino',
  'Revisión de pastillas y discos de freno delanteros y traseros',
  'Presión y profundidad de banda de rodadura de los 4 neumáticos',
  'Inspección de amortiguadores, rótulas y terminales de dirección',
  'Comprobación de luces LED frontales, posteriores e intermitentes',
  'Líquido refrigerante y mangueras del sistema de enfriamiento',
];

const INVENTARIO_RECEPCION = [
  'Llanta de repuesto original',
  'Gata hidráulica y llave de ruedas',
  'Dado de seguridad antirrobo para tuercas',
  'Tarjeta de propiedad vehicular',
  'Sin objetos de valor personales en habitáculo',
  'Manual de usuario y libreta de garantía Mazda',
];

export default function OrdenesPage() {
  const [ordenes, setOrdenes] = useState<OrdenServicio[]>([]);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState<OrdenServicio | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [modalNueva, setModalNueva] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [guardando, setGuardando] = useState<boolean>(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const [sedes, setSedes] = useState<Sede[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);

  const [nuevaOrden, setNuevaOrden] = useState({
    vehiculo_id: '',
    sede_id: '',
    servicio_id: '',
    tecnico: 'Jorge Salas',
    km_ingreso: 30000,
    diagnostico: 'Revisión periódica de 30 000 km',
    costo: 380,
    estado: 'recibido' as OrdenServicio['estado'],
  });

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [ordList, sedList, servList, vehList] = await Promise.all([
        api.getOrdenes(),
        api.getSedes(),
        api.getServicios(),
        api.getVehiculos(),
      ]);

      setOrdenes(ordList || []);
      if (ordList?.length > 0 && !ordenSeleccionada) {
        setOrdenSeleccionada(ordList[0]);
      }

      setSedes(sedList || []);
      setServicios(servList || []);
      setVehiculos(vehList || []);

      if (vehList?.length > 0) {
        setNuevaOrden((prev) => ({
          ...prev,
          vehiculo_id: String(vehList[0].id),
          sede_id: String(sedList[0]?.id || 1),
          servicio_id: String(servList[0]?.id || 1),
        }));
      }
    } catch (err) {
      console.error('Error al cargar órdenes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCrearOrden = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const creada = await api.createOrden({
        ...nuevaOrden,
        vehiculo_id: Number(nuevaOrden.vehiculo_id),
        sede_id: Number(nuevaOrden.sede_id),
        servicio_id: Number(nuevaOrden.servicio_id),
        costo: Number(nuevaOrden.costo),
        km_ingreso: Number(nuevaOrden.km_ingreso),
      });

      setMensaje('Orden de servicio generada exitosamente.');
      setModalNueva(false);
      await cargarDatos();
      setOrdenSeleccionada(creada);
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      alert(`Error al crear orden: ${err.message}`);
    } finally {
      setGuardando(false);
    }
  };

  const handleCambiarEstado = async (id: number, nuevoEstado: OrdenServicio['estado']) => {
    try {
      const actualizada = await api.patchOrdenEstado(id, nuevoEstado);
      setOrdenSeleccionada(actualizada);
      setMensaje(`Estado actualizado a "${nuevoEstado.toUpperCase()}".`);
      cargarDatos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      alert(`Error al cambiar estado: ${err.message}`);
    }
  };

  const ordenesFiltradas = ordenes.filter((o) => {
    if (filtroEstado === 'todos') return true;
    return o.estado === filtroEstado;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Taller & Asesoría Técnica
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Ficha Técnica e Inspección</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Órdenes de Trabajo de Taller
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Recepción vehicular, checklist de 21 puntos Mazda e historial técnico por matrícula.
          </p>
        </div>

        <button
          onClick={() => setModalNueva(true)}
          className="btn !h-10 text-xs font-semibold"
        >
          <Plus className="w-4 h-4 mr-1" />
          Nueva Orden de Trabajo
        </button>
      </div>

      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {/* Main Grid: List + Tech Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-head font-bold text-white">Órdenes Registradas</span>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="select !h-8 !py-0 text-xs w-36"
            >
              <option value="todos">Todos ({ordenes.length})</option>
              <option value="recibido">Recibidos</option>
              <option value="en_proceso">En Proceso</option>
              <option value="listo">Listos</option>
              <option value="entregado">Entregados</option>
            </select>
          </div>

          <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
            {ordenesFiltradas.map((ord) => {
              const active = ordenSeleccionada?.id === ord.id;
              return (
                <div
                  key={ord.id}
                  onClick={() => setOrdenSeleccionada(ord)}
                  className={`card p-4 rounded-2xl cursor-pointer transition-all ${
                    active
                      ? 'border-accent bg-accent/5 ring-1 ring-accent/50 shadow-md'
                      : 'hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Plate plate={ord.vehiculo_placa} size="normal" />
                    <span
                      className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                        ord.estado === 'entregado'
                          ? 'bg-ok text-black'
                          : ord.estado === 'listo'
                          ? 'bg-info text-black'
                          : ord.estado === 'en_proceso'
                          ? 'bg-accent text-black'
                          : 'bg-white/10 text-white'
                      }`}
                    >
                      {ord.estado}
                    </span>
                  </div>

                  <div className="font-head font-bold text-sm text-white truncate">
                    {ord.vehiculo_modelo} · {ord.servicio_nombre}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-white/50 mt-2 pt-2 border-t border-white/5">
                    <span>OT #{ord.id} · {ord.sede_nombre}</span>
                    <span className="text-accent font-semibold">S/ {Number(ord.costo).toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {ordenSeleccionada ? (
            <div className="card p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-head uppercase tracking-wider text-accent font-semibold px-2 py-0.5 rounded bg-accent/15 border border-accent/30">
                      ORDEN DE SERVICIO #{ordenSeleccionada.id}
                    </span>
                    <span className="text-xs text-white/40">
                      Ingreso: {new Date(ordenSeleccionada.fecha_ingreso).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-white font-head">
                    {ordenSeleccionada.vehiculo_modelo} {ordenSeleccionada.vehiculo_anio || '2023'}
                  </h2>
                </div>

                <Plate plate={ordenSeleccionada.vehiculo_placa} size="lg" />
              </div>

              <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 space-y-2">
                <div className="text-[11px] font-head uppercase tracking-wider text-white/50">
                  Actualizar Etapa de la Orden (Base de Datos):
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['recibido', 'en_proceso', 'listo', 'entregado'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleCambiarEstado(ordenSeleccionada.id, st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-head font-bold uppercase transition-all ${
                        ordenSeleccionada.estado === st
                          ? 'bg-accent text-black ring-2 ring-accent ring-offset-2 ring-offset-black'
                          : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-white/40 block mb-1">Técnico Asignado</span>
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-accent" />
                    {ordenSeleccionada.tecnico}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-white/40 block mb-1">Kilometraje Ingreso</span>
                  <span className="font-semibold text-white">
                    {Number(ordenSeleccionada.km_ingreso).toLocaleString()} km
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-white/40 block mb-1">Sede de Taller</span>
                  <span className="font-semibold text-white">{ordenSeleccionada.sede_nombre}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-white/40 block mb-1">Costo Presupuesto</span>
                  <span className="font-head font-bold text-accent text-sm">
                    S/ {Number(ordenSeleccionada.costo).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                <div className="font-head text-xs uppercase tracking-wider text-white/50">
                  Diagnóstico Técnico
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  {ordenSeleccionada.diagnostico || 'Revisión sin observaciones anómalas.'}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-head text-xs uppercase tracking-wider text-accent font-bold">
                  Inspección Oficial Mazda de 21 Puntos
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {CHECKLIST_21_PUNTOS.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5"
                    >
                      <div className="w-4 h-4 rounded bg-ok/20 border border-ok/40 text-ok flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-white/70 leading-tight">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="font-head text-xs uppercase tracking-wider text-white/50 font-bold">
                  Inventario de Pertenencias al Ingreso
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {INVENTARIO_RECEPCION.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5"
                    >
                      <div className="w-4 h-4 rounded bg-accent/20 border border-accent/40 text-accent flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-white/70">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-12 text-center text-white/40">
              Selecciona una orden de trabajo para ver los detalles.
            </div>
          )}
        </div>
      </div>

      {/* Modal Nueva Orden */}
      {modalNueva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="card p-6 md:p-8 rounded-3xl max-w-lg w-full border border-white/10 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-head text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-accent" />
                Registrar Orden de Trabajo
              </h3>
              <button
                onClick={() => setModalNueva(false)}
                className="text-white/40 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCrearOrden} className="space-y-4 text-xs">
              <div className="field">
                <label className="label">Vehículo del Cliente</label>
                <select
                  value={nuevaOrden.vehiculo_id}
                  onChange={(e) => setNuevaOrden({ ...nuevaOrden, vehiculo_id: e.target.value })}
                  className="select font-semibold"
                  required
                >
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id} className="bg-[#121214]">
                      {v.placa} · {v.modelo} ({v.anio})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Sede</label>
                  <select
                    value={nuevaOrden.sede_id}
                    onChange={(e) => setNuevaOrden({ ...nuevaOrden, sede_id: e.target.value })}
                    className="select"
                    required
                  >
                    {sedes.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#121214]">
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="label">Servicio</label>
                  <select
                    value={nuevaOrden.servicio_id}
                    onChange={(e) => {
                      const sv = servicios.find((s) => s.id === Number(e.target.value));
                      setNuevaOrden({
                        ...nuevaOrden,
                        servicio_id: e.target.value,
                        costo: sv ? sv.precio : nuevaOrden.costo,
                      });
                    }}
                    className="select"
                    required
                  >
                    {servicios.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#121214]">
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Técnico Especialista</label>
                  <input
                    type="text"
                    value={nuevaOrden.tecnico}
                    onChange={(e) => setNuevaOrden({ ...nuevaOrden, tecnico: e.target.value })}
                    className="input"
                    required
                  />
                </div>

                <div className="field">
                  <label className="label">Kilometraje Ingreso</label>
                  <input
                    type="number"
                    value={nuevaOrden.km_ingreso}
                    onChange={(e) => setNuevaOrden({ ...nuevaOrden, km_ingreso: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Diagnóstico Inicial</label>
                <textarea
                  value={nuevaOrden.diagnostico}
                  onChange={(e) => setNuevaOrden({ ...nuevaOrden, diagnostico: e.target.value })}
                  className="input !h-20 py-2 resize-none"
                />
              </div>

              <div className="field">
                <label className="label">Costo Presupuesto (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={nuevaOrden.costo}
                  onChange={(e) => setNuevaOrden({ ...nuevaOrden, costo: Number(e.target.value) })}
                  className="input font-head font-bold text-accent"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalNueva(false)}
                  className="btn-ghost !h-10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="btn !h-10 text-xs font-bold"
                >
                  {guardando ? 'Guardando...' : 'Crear Orden'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


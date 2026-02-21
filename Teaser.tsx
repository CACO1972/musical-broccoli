
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants';
import { AlertTriangle, UserPlus, Trash2, TrendingUp, Users, ShieldCheck } from 'lucide-react';

interface Cita {
  id: string;
  nombre: string;
  distancia: number;
  tratamiento: string;
  historial: string;
  riesgo: number;
  tiempo: string;
}

const SmartAgenda: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [form, setForm] = useState({
    nombre: '',
    distancia: '',
    tratamiento: '',
    historial: ''
  });

  const umbralRiesgo = 70;

  const calcularRiesgoIA = (distancia: number, tratamiento: string, historial: string) => {
    let riesgoBase = 20;
    if (distancia > 15) riesgoBase += 15;
    else if (distancia > 5) riesgoBase += 5;
    
    if (historial === 'frecuente') riesgoBase += 40;
    else if (historial === 'ocasional') riesgoBase += 15;

    if (tratamiento === 'rutina') riesgoBase += 15;
    else if (tratamiento === 'implante') riesgoBase += 5;
    
    return Math.min(Math.max(riesgoBase + Math.floor(Math.random() * 10), 10), 99);
  };

  const agregarCita = () => {
    if (!form.nombre || !form.distancia || !form.tratamiento || !form.historial) return;

    const riesgo = calcularRiesgoIA(Number(form.distancia), form.tratamiento, form.historial);
    const nuevaCita: Cita = {
      id: Math.random().toString(36).substr(2, 9),
      nombre: form.nombre,
      distancia: Number(form.distancia),
      tratamiento: form.tratamiento.charAt(0).toUpperCase() + form.tratamiento.slice(1),
      historial: form.historial,
      riesgo,
      tiempo: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };

    setCitas([nuevaCita, ...citas]);
    setForm({ nombre: '', distancia: '', tratamiento: '', historial: '' });
  };

  const eliminarCita = (id: string) => {
    setCitas(citas.filter(c => c.id !== id));
  };

  const stats = useMemo(() => {
    const altoRiesgo = citas.filter(c => c.riesgo >= umbralRiesgo).length;
    const eficiencia = citas.length > 0 ? Math.round(((citas.length - altoRiesgo) / citas.length) * 100) : 0;
    return { total: citas.length, altoRiesgo, eficiencia };
  }, [citas]);

  return (
    <div className="h-full flex flex-col space-y-6 p-4 md:p-8 overflow-y-auto custom-scrollbar">
      {/* Header Section */}
      <div className="flex flex-col space-y-2">
        <h2 className="text-3xl font-extralight tracking-[0.3em] text-[#C9A86C] uppercase">Analítica Predictiva</h2>
        <p className="text-white/40 text-xs tracking-widest uppercase">Simulador de Gestión de Riesgos No-Show</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI Panel */}
        <div className="lg:col-span-1 flex flex-col space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col justify-between h-full">
            <h3 className="text-[10px] tracking-[0.4em] text-white/30 uppercase mb-6">Métricas del Día</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/5 rounded-lg"><Users size={16} className="text-[#C9A86C]" /></div>
                  <span className="text-[10px] tracking-widest text-white/50 uppercase">Citas</span>
                </div>
                <span className="text-2xl font-light tracking-tighter">{stats.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-500/10 rounded-lg"><AlertTriangle size={16} className="text-red-400" /></div>
                  <span className="text-[10px] tracking-widest text-white/50 uppercase">Alto Riesgo</span>
                </div>
                <span className="text-2xl font-light tracking-tighter text-red-400">{stats.altoRiesgo}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-500/10 rounded-lg"><TrendingUp size={16} className="text-green-400" /></div>
                  <span className="text-[10px] tracking-widest text-white/50 uppercase">Eficiencia</span>
                </div>
                <span className="text-2xl font-light tracking-tighter text-green-400">{stats.eficiencia}%</span>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5">
              <p className="text-[9px] leading-relaxed text-white/20 uppercase tracking-widest">
                Umbral Crítico: 70% <br />
                La IA analiza distancia, historial y complejidad clínica.
              </p>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl">
          <div className="flex items-center space-x-3 mb-8">
            <UserPlus size={18} className="text-[#C9A86C]" />
            <h3 className="text-[10px] tracking-[0.4em] text-white/60 uppercase">Nueva Admisión Inteligente</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] tracking-widest text-white/30 uppercase ml-1">Paciente</label>
              <input 
                type="text" 
                placeholder="Nombre completo"
                value={form.nombre}
                onChange={e => setForm({...form, nombre: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-[#C9A86C]/50 transition-colors placeholder:text-white/10"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] tracking-widest text-white/30 uppercase ml-1">Distancia (KM)</label>
              <input 
                type="number" 
                placeholder="Ej: 12"
                value={form.distancia}
                onChange={e => setForm({...form, distancia: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-[#C9A86C]/50 transition-colors placeholder:text-white/10"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] tracking-widest text-white/30 uppercase ml-1">Tratamiento</label>
              <select 
                value={form.tratamiento}
                onChange={e => setForm({...form, tratamiento: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-[#C9A86C]/50 transition-colors appearance-none text-white/60"
              >
                <option value="" className="bg-[#111]">Seleccionar...</option>
                <option value="rutina" className="bg-[#111]">Revisión Rutina</option>
                <option value="implante" className="bg-[#111]">Cirugía Implante</option>
                <option value="endodoncia" className="bg-[#111]">Endodoncia Compleja</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] tracking-widest text-white/30 uppercase ml-1">Historial</label>
              <select 
                value={form.historial}
                onChange={e => setForm({...form, historial: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-[#C9A86C]/50 transition-colors appearance-none text-white/60"
              >
                <option value="" className="bg-[#111]">Seleccionar...</option>
                <option value="limpio" className="bg-[#111]">Sin incidencias</option>
                <option value="ocasional" className="bg-[#111]">Cancelación ocasional</option>
                <option value="frecuente" className="bg-[#111]">No-Show recurrente</option>
              </select>
            </div>
          </div>

          <button 
            onClick={agregarCita}
            className="mt-10 w-full py-4 bg-[#C9A86C] text-black text-[10px] font-bold tracking-[0.4em] uppercase rounded-xl hover:bg-[#D4B982] transition-colors shadow-lg shadow-[#C9A86C]/10"
          >
            Procesar con Humana IA
          </button>
        </div>
      </div>

      {/* List Section */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <ShieldCheck size={18} className="text-[#C9A86C]" />
            <h3 className="text-[10px] tracking-[0.4em] text-white/60 uppercase">Agenda de Hoy — Análisis Predictivo</h3>
          </div>
          <span className="text-[9px] tracking-widest text-white/20 uppercase">{citas.length} Registros</span>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {citas.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="py-20 text-center border border-dashed border-white/5 rounded-2xl"
              >
                <p className="text-[10px] tracking-[0.3em] text-white/10 uppercase">No hay datos proyectados para hoy</p>
              </motion.div>
            ) : (
              citas.map((cita) => (
                <motion.div
                  key={cita.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`group p-5 rounded-xl border transition-all duration-500 ${
                    cita.riesgo >= umbralRiesgo 
                      ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
                      : 'bg-white/5 border-white/5 hover:border-[#C9A86C]/30'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <span className="text-sm font-light tracking-wide">{cita.nombre}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-white/5 text-white/40 uppercase tracking-widest">{cita.tiempo}</span>
                      </div>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest font-medium">
                        {cita.tratamiento} • {cita.distancia}km • {cita.historial}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-8">
                      <div className="text-right">
                        <p className={`text-[9px] uppercase tracking-[0.2em] mb-1 ${cita.riesgo >= umbralRiesgo ? 'text-red-400' : 'text-green-400/60'}`}>
                          {cita.riesgo >= umbralRiesgo ? 'Alerta Crítica' : 'Riesgo Controlado'}
                        </p>
                        <div className="flex items-center justify-end space-x-2">
                          <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${cita.riesgo}%` }}
                              className={`h-full ${cita.riesgo >= umbralRiesgo ? 'bg-red-400' : 'bg-[#C9A86C]'}`}
                            />
                          </div>
                          <span className="text-xs font-mono text-white/60">{cita.riesgo}%</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => eliminarCita(cita.id)}
                        className="p-2 text-white/10 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SmartAgenda;

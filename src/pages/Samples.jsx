import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Beaker, Check, Filter } from 'lucide-react';

const Samples = () => {
    const [samples, setSamples] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('Pendiente'); // Pendiente, Procesada, etc.

    useEffect(() => {
        fetchSamples();
    }, [filter]);

    const fetchSamples = async () => {
        setLoading(true);
        // Traemos Detalle de Orden (que son las muestras individuales)
        // unidas con Orden (para ver estado general y paciente)
        const { data, error } = await supabase
            .from('detalle_orden')
            .select(`
                *,
                examen (nombre, codigo_interno, tipo_muestra),
                orden_servicio!inner (
                    id_orden, 
                    estado,
                    paciente (nombre_completo)
                )
            `)
            .eq('estado_examen', filter) // Filtrar por estado de la muestra
            .order('id_orden', { ascending: true });

        if (data) setSamples(data);
        setLoading(false);
    };

    const markAsProcessed = async (id_detalle) => {
        const { error } = await supabase
            .from('detalle_orden')
            .update({ estado_examen: 'Procesado' })
            .eq('id_detalle', id_detalle);

        if (!error) {
            // Recargar lista removiendo el item procesado
            setSamples(samples.filter(s => s.id_detalle !== id_detalle));
            // Opcional: Mostrar toast de éxito
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h1 className="text-xl font-bold text-slate-800 flex items-center">
                    <Beaker className="w-6 h-6 mr-2 text-brand-500" /> Gestión de Muestras
                </h1>
                <div className="flex space-x-2">
                    {['Pendiente', 'Procesado'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === status
                                    ? 'bg-brand-600 text-white shadow-md'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {status}s
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4">Muestra / Examen</th>
                                <th className="px-6 py-4">Paciente</th>
                                <th className="px-6 py-4">Orden</th>
                                <th className="px-6 py-4">Tipo Muestra</th>
                                <th className="px-6 py-4 text-center">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Cargando muestras...</td></tr>
                            ) : samples.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No hay muestras en estado "{filter}"</td></tr>
                            ) : (
                                samples.map(sample => (
                                    <tr key={sample.id_detalle} className="hover:bg-slate-50">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-800">{sample.examen.nombre}</div>
                                            <div className="text-xs text-slate-400 font-mono">{sample.examen.codigo_interno}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-700">
                                            {sample.orden_servicio.paciente.nombre_completo}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            #{sample.orden_servicio.id_orden}
                                            <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 text-xs text-slate-500">
                                                {sample.orden_servicio.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {sample.examen.tipo_muestra}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {filter === 'Pendiente' && (
                                                <button
                                                    onClick={() => markAsProcessed(sample.id_detalle)}
                                                    className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors border border-emerald-200"
                                                >
                                                    <Check className="w-4 h-4 mr-1.5" />
                                                    Procesar
                                                </button>
                                            )}
                                            {filter === 'Procesado' && (
                                                <span className="text-emerald-600 text-sm flex items-center justify-center">
                                                    <Check className="w-4 h-4 mr-1" /> Listo
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Samples;

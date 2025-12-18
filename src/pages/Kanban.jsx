import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';
import { Calendar, Truck, Beaker, MapPin, CheckCircle, Clock } from 'lucide-react';

const COLUMNS = [
    { id: 'Programada', label: 'Programada', icon: Calendar, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'En Camino', label: 'En Camino', icon: Truck, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'Recolectada', label: 'Recolectada', icon: Beaker, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { id: 'En Laboratorio', label: 'En Lab', icon: MapPin, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { id: 'Procesada', label: 'Procesada', icon: CheckCircle, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
];

const Kanban = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        // Traemos órdenes recientes (últimas 50 para no saturar vista)
        const { data, error } = await supabase
            .from('orden_servicio')
            .select(`
                *,
                paciente (nombre_completo),
                domicilio_paciente ( 
                    barrio (nombre) 
                )
            `)
            .order('fecha_solicitud', { ascending: false })
            .limit(100);

        if (data) setOrders(data);
        setLoading(false);
    };

    const getOrdersByStatus = (status) => {
        return orders.filter(o => o.estado === status);
    };

    return (
        <div className="h-full flex flex-col space-y-4">
            <h1 className="text-xl font-bold text-slate-800 flex items-center">
                <Clock className="w-6 h-6 mr-2 text-brand-500" /> Tablero de Control de Operaciones
            </h1>

            <div className="flex-1 overflow-x-auto pb-4">
                <div className="flex space-x-6 min-w-max h-full">
                    {COLUMNS.map(col => {
                        const colOrders = getOrdersByStatus(col.id);
                        const Icon = col.icon;

                        return (
                            <div key={col.id} className="w-72 flex flex-col bg-slate-50 rounded-xl border border-slate-200 max-h-[calc(100vh-12rem)]">
                                {/* Header Columna */}
                                <div className={`p-4 rounded-t-xl border-b ${col.color} border-opacity-50 flex justify-between items-center sticky top-0 bg-inherit z-10`}>
                                    <div className="flex items-center space-x-2 font-bold">
                                        <Icon className="w-4 h-4" />
                                        <span>{col.label}</span>
                                    </div>
                                    <span className="bg-white/50 px-2 py-0.5 rounded text-xs font-bold">
                                        {colOrders.length}
                                    </span>
                                </div>

                                {/* Cards */}
                                <div className="p-3 space-y-3 overflow-y-auto flex-1">
                                    {colOrders.length === 0 && (
                                        <div className="text-center py-8 text-slate-400 text-sm italic">
                                            Sin órdenes
                                        </div>
                                    )}
                                    {colOrders.map(order => (
                                        <div
                                            key={order.id_orden}
                                            onClick={() => navigate(`/orden/${order.id_orden}`)}
                                            className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:shadow-md hover:border-brand-300 cursor-pointer transition-all group"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-xs font-mono text-slate-400">#{order.id_orden}</span>
                                                <span className="text-xs text-slate-400">
                                                    {new Date(order.fecha_programada).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>

                                            <h4 className="font-bold text-slate-700 text-sm mb-1 leading-tight group-hover:text-brand-600">
                                                {order.paciente.nombre_completo}
                                            </h4>

                                            <div className="flex items-center text-xs text-slate-500 mb-3">
                                                <MapPin className="w-3 h-3 mr-1" />
                                                {order.domicilio_paciente?.barrio?.nombre || 'Sin Barrio'}
                                            </div>

                                            <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                                                <span className="text-xs font-semibold text-slate-600">
                                                    ${order.total_orden.toLocaleString()}
                                                </span>
                                                {/* Mini indicador de urgencia si paso fecha */}
                                                {new Date(order.fecha_programada) < new Date() && col.id !== 'Procesada' && (
                                                    <span className="w-2 h-2 rounded-full bg-red-500" title="Retrasada"></span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Kanban;

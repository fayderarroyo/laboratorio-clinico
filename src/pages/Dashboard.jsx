import React, { useEffect, useState } from 'react';
import { TrendingUp, Clock, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { supabase } from '../supabase';

const KPICard = ({ title, value, subtext, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
        <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
            <p className="text-xs font-medium mt-2 text-slate-400">
                {subtext}
            </p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
    </div>
);

const Dashboard = () => {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({
        totalVentas: 0,
        ordenesHoy: 0,
        pendientes: 0
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        // 1. Fetch Órdenes Recientes (con Paciente)
        const { data, error } = await supabase
            .from('orden_servicio')
            .select(`
            *,
            paciente (nombre_completo)
        `)
            .order('fecha_solicitud', { ascending: false })
            .limit(10);

        if (data) {
            setOrders(data);

            // Calcular estadísticas simples (en prod esto sería una View de SQL)
            const hoy = new Date().toISOString().split('T')[0];
            const ventas = data.reduce((sum, o) => sum + (o.total_orden || 0), 0);
            const delDia = data.filter(o => o.fecha_programada?.startsWith(hoy)).length;
            const pendientes = data.filter(o => o.estado === 'Programada').length;

            setStats({
                totalVentas: ventas,
                ordenesHoy: delDia,
                pendientes: pendientes
            });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Programada': return 'bg-blue-100 text-blue-800';
            case 'En Camino': return 'bg-amber-100 text-amber-800';
            case 'Procesada': return 'bg-green-100 text-green-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    return (
        <div className="space-y-8">
            {/* KPI Grid Dinámico */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KPICard
                    title="Ventas Recientes"
                    value={`$${stats.totalVentas.toLocaleString()}`}
                    subtext="Base: Últimas 10 órdenes"
                    icon={TrendingUp}
                    color="bg-emerald-500"
                />
                <KPICard
                    title="Órdenes Pendientes"
                    value={stats.pendientes}
                    subtext="Por recolectar"
                    icon={Clock}
                    color="bg-brand-500"
                />
                <KPICard
                    title="Efectividad"
                    value="100%"
                    subtext="Todas las órdenes activas"
                    icon={CheckCircle}
                    color="bg-indigo-500"
                />
            </div>

            {/* Tabla Real de Supabase */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center">
                        <FileText className="w-5 h-5 mr-2 text-slate-400" /> Últimas Órdenes Registradas
                    </h2>
                    <button
                        onClick={fetchDashboardData}
                        className="text-sm text-brand-600 font-medium hover:text-brand-700 bg-brand-50 px-3 py-1 rounded-lg"
                    >
                        Actualizar
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4"># Orden</th>
                                <th className="px-6 py-4">Paciente</th>
                                <th className="px-6 py-4">Fecha Programada</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                                        No hay órdenes registradas aún. ¡Ve a "Nueva Orden" para crear una!
                                    </td>
                                </tr>
                            ) : (
                                orders.map((orden) => (
                                    <tr
                                        key={orden.id_orden}
                                        className="hover:bg-slate-50 transition-colors cursor-pointer group"
                                        onClick={() => window.location.href = `/orden/${orden.id_orden}`}
                                    >
                                        <td className="px-6 py-4 font-medium text-slate-700 group-hover:text-brand-600">ORD-{orden.id_orden}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-xs font-bold text-brand-700 mr-3">
                                                    {orden.paciente?.nombre_completo.charAt(0)}
                                                </div>
                                                <span className="text-sm text-slate-800 font-medium">
                                                    {orden.paciente?.nombre_completo}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(orden.fecha_programada).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                                            ${orden.total_orden.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(orden.estado)}`}>
                                                {orden.estado}
                                            </span>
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

export default Dashboard;

import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, Clock, DollarSign, Map } from 'lucide-react';

const Analytics = () => {
    const [logisticsData, setLogisticsData] = useState([]);
    const [financialData, setFinancialData] = useState([]);
    const [demandData, setDemandData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchLogistics(),
                fetchFinancials(),
                fetchDemand()
            ]);
        } catch (error) {
            console.error("Error analytics:", error);
        } finally {
            setLoading(false);
        }
    };

    // 1. EFICIENCIA LOGÍSTICA (Tiempo promedio x Zona)
    const fetchLogistics = async () => {
        const { data } = await supabase
            .from('visita_domiciliaria')
            .select(`
                hora_inicio_ruta,
                hora_llegada,
                orden_servicio (
                    domicilio_paciente (
                        barrio (
                            zona_cobertura (nombre)
                        )
                    )
                )
            `);

        if (!data) return;

        // Agrupar y Promediar
        const zones = {};
        data.forEach(item => {
            const zona = item.orden_servicio?.domicilio_paciente?.barrio?.zona_cobertura?.nombre || 'Desconocida';
            const start = new Date(item.hora_inicio_ruta);
            const end = new Date(item.hora_llegada);
            const diffMins = (end - start) / 1000 / 60; // Minutos

            if (!zones[zona]) zones[zona] = { total: 0, count: 0 };
            zones[zona].total += diffMins;
            zones[zona].count += 1;
        });

        const chartData = Object.keys(zones).map(z => ({
            name: z,
            minutos: Math.round(zones[z].total / zones[z].count)
        }));

        setLogisticsData(chartData);
    };

    // 2. MARGEN DE CONTRIBUCIÓN (Por Examen)
    const fetchFinancials = async () => {
        const { data } = await supabase
            .from('detalle_orden')
            .select(`
                precio_unitario_snapshot,
                costo_insumos_snapshot,
                examen (nombre)
            `)
            .eq('estado_examen', 'Procesado'); // Solo lo real

        if (!data) return;

        const exams = {};
        data.forEach(item => {
            const name = item.examen?.nombre || 'N/A';
            const precio = item.precio_unitario_snapshot || 0;
            const costo = item.costo_insumos_snapshot || 0;
            const margen = precio - costo;

            if (!exams[name]) exams[name] = { margenTotal: 0, count: 0 };
            exams[name].margenTotal += margen;
            exams[name].count += 1;
        });

        // Top 5 Rentables
        const chartData = Object.keys(exams)
            .map(e => ({
                name: e,
                margenPromedio: Math.round(exams[e].margenTotal / exams[e].count),
                total: exams[e].margenTotal
            }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 5);

        setFinancialData(chartData);
    };

    // 3. DEMANDA MENSUAL (Ordenes x Mes)
    const fetchDemand = async () => {
        const { data } = await supabase
            .from('orden_servicio')
            .select('fecha_solicitud')
            .order('fecha_solicitud');

        if (!data) return;

        const months = {};
        data.forEach(item => {
            const date = new Date(item.fecha_solicitud);
            const key = `${date.getFullYear()}-${date.getMonth() + 1}`; // YYYY-M
            if (!months[key]) months[key] = 0;
            months[key]++;
        });

        const chartData = Object.keys(months).map(k => ({
            date: k,
            ordenes: months[k]
        }));

        setDemandData(chartData);
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-slate-800">Analítica Avanzada (Business Intelligence)</h1>

            {/* CHART ROW 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* LOGISTICA */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center mb-6">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg mr-3">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-700">Eficiencia Logística</h3>
                            <p className="text-xs text-slate-400">Tiempo promedio de desplazamiento (min) por Zona</p>
                        </div>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={logisticsData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                                <YAxis />
                                <RechartsTooltip />
                                <Bar dataKey="minutos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* FINANCIERA */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center mb-6">
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg mr-3">
                            <DollarSign className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-700">Margen de Contribución</h3>
                            <p className="text-xs text-slate-400">Top 5 Exámenes más rentables (Promedio)</p>
                        </div>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={financialData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" prefix="$" />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                                <RechartsTooltip formatter={(value) => `$${value}`} />
                                <Bar dataKey="margenPromedio" fill="#10b981" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            {/* CHART ROW 2 - DEMANDA */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center mb-6">
                    <div className="p-2 bg-violet-100 text-violet-600 rounded-lg mr-3">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-700">Tendencia de Demanda</h3>
                        <p className="text-xs text-slate-400">Volumen de órdenes por mes (Simulado)</p>
                    </div>
                </div>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={demandData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <RechartsTooltip />
                            <Line type="monotone" dataKey="ordenes" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
};

export default Analytics;

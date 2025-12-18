import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { User, Phone, MapPin, Calendar, FileText, ArrowRight } from 'lucide-react';

const PatientHistory = () => {
    const { id } = useParams(); // id_paciente
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, [id]);

    const fetchHistory = async () => {
        setLoading(true);
        // 1. Info Paciente
        const { data: pData, error: pError } = await supabase
            .from('paciente')
            .select('*')
            .eq('id_paciente', id)
            .single();

        if (pData) {
            setPatient(pData);
            // 2. Historial de Órdenes
            const { data: oData } = await supabase
                .from('orden_servicio')
                .select('*, domicilio_paciente(direccion_texto)')
                .eq('id_paciente', id)
                .order('fecha_solicitud', { ascending: false });

            if (oData) setOrders(oData);
        }
        setLoading(false);
    };

    if (loading) return <div className="p-10 text-center">Cargando historial...</div>;
    if (!patient) return <div className="p-10 text-center">Paciente no encontrado</div>;

    return (
        <div className="space-y-8">
            {/* Header Paciente */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                        <User className="w-6 h-6 mr-3 text-brand-500" />
                        {patient.nombre_completo}
                    </h1>
                    <div className="mt-2 flex items-center space-x-4 text-slate-500 text-sm">
                        <span className="flex items-center"><FileText className="w-4 h-4 mr-1" /> {patient.tipo_identificacion} {patient.identificacion}</span>
                        <span className="flex items-center"><Phone className="w-4 h-4 mr-1" /> {patient.celular}</span>
                        <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> {new Date(patient.fecha_nacimiento).toLocaleDateString()}</span>
                    </div>
                </div>
                <div className="mt-4 md:mt-0">
                    <button
                        onClick={() => navigate('/nueva-orden')}
                        className="bg-brand-50 text-brand-600 px-4 py-2 rounded-lg font-medium hover:bg-brand-100 transition-colors"
                    >
                        + Nueva Orden
                    </button>
                </div>
            </div>

            {/* Listado de Órdenes */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">Historial de Servicios</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4">Orden</th>
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Dirección Toma</th>
                                <th className="px-6 py-4 text-right">Total</th>
                                <th className="px-6 py-4">Estado</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-400">Sin historial de órdenes.</td></tr>
                            ) : (
                                orders.map(o => (
                                    <tr key={o.id_orden} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => navigate(`/orden/${o.id_orden}`)}>
                                        <td className="px-6 py-4 font-mono text-slate-600">#{o.id_orden}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {new Date(o.fecha_programada).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {o.domicilio_paciente?.direccion_texto || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-slate-700 text-right">
                                            ${o.total_orden.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-semibold">
                                                {o.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-500 transition-colors" />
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

export default PatientHistory;

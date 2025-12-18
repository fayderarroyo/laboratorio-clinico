import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import {
    User, MapPin, Calendar, Clock,
    ArrowRight, Beaker, Truck, CheckCircle, AlertCircle
} from 'lucide-react';

const STATUS_FLOW = [
    { id: 'Programada', label: 'Programada', icon: Calendar },
    { id: 'En Camino', label: 'En Camino', icon: Truck },
    { id: 'Recolectada', label: 'Recolectada', icon: Beaker },
    { id: 'En Laboratorio', label: 'En Laboratorio', icon: MapPin },
    { id: 'Procesada', label: 'Procesada', icon: CheckCircle }
];

const OrderDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [details, setDetails] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrderData();
    }, [id]);

    const fetchOrderData = async () => {
        try {
            // 1. Fetch Orden + Paciente + Domicilio
            const { data: orderData, error: orderError } = await supabase
                .from('orden_servicio')
                .select(`
                    *,
                    paciente (*),
                    domicilio_paciente (*, barrio(nombre))
                `)
                .eq('id_orden', id)
                .single();

            if (orderError) throw orderError;
            setOrder(orderData);

            // 2. Fetch Detalles (Exámenes)
            const { data: detailsData, error: detailsError } = await supabase
                .from('detalle_orden')
                .select(`
                    *,
                    examen (nombre, codigo_interno)
                `)
                .eq('id_orden', id);

            if (detailsError) throw detailsError;
            setDetails(detailsData);
        } catch (error) {
            console.error(error);
            alert("Error cargando la orden");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        const confirm = window.confirm(`¿Seguro que deseas cambiar el estado a "${newStatus}"?`);
        if (!confirm) return;

        const { error } = await supabase
            .from('orden_servicio')
            .update({ estado: newStatus })
            .eq('id_orden', id);

        if (error) {
            alert("Error actualizando estado");
        } else {
            fetchOrderData(); // Recargar
        }
    };

    const getNextStatus = (current) => {
        const idx = STATUS_FLOW.findIndex(s => s.id === current);
        if (idx >= 0 && idx < STATUS_FLOW.length - 1) {
            return STATUS_FLOW[idx + 1];
        }
        return null;
    };

    if (loading) return <div className="p-10 text-center">Cargando...</div>;
    if (!order) return <div className="p-10 text-center">Orden no encontrada</div>;

    const nextStep = getNextStatus(order.estado);
    const currentStepIndex = STATUS_FLOW.findIndex(s => s.id === order.estado);

    return (
        <div className="max-w-5xl mx-auto space-y-8">

            {/* Header / Timeline */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Orden #{order.id_orden}</h1>
                        <p className="text-slate-500 text-sm mt-1">
                            Creada el {new Date(order.fecha_solicitud).toLocaleString()}
                        </p>
                    </div>
                    <div>
                        {nextStep && (
                            <button
                                onClick={() => handleStatusUpdate(nextStep.id)}
                                className="flex items-center space-x-2 bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-500/30"
                            >
                                <span>Avanzar a {nextStep.label}</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Stepper Visual */}
                <div className="relative flex justify-between">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -z-10 -translate-y-1/2 rounded-full"></div>
                    <div
                        className="absolute top-1/2 left-0 h-1 bg-brand-500 -z-10 -translate-y-1/2 rounded-full transition-all duration-500"
                        style={{ width: `${(currentStepIndex / (STATUS_FLOW.length - 1)) * 100}%` }}
                    ></div>

                    {STATUS_FLOW.map((step, index) => {
                        const Icon = step.icon;
                        const isCompleted = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;

                        return (
                            <div key={step.id} className="flex flex-col items-center group">
                                <div className={`
                                    w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300
                                    ${isCompleted ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white border-slate-200 text-slate-300'}
                                    ${isCurrent ? 'ring-4 ring-brand-100 scale-110' : ''}
                                `}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <span className={`mt-3 text-xs font-semibold ${isCompleted ? 'text-brand-700' : 'text-slate-400'}`}>
                                    {step.label}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Info Paciente */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                            <User className="w-5 h-5 mr-2 text-brand-500" /> Paciente
                        </h3>
                        <div className="space-y-3">
                            <p className="text-sm">
                                <span className="block text-xs text-slate-400 uppercase">Nombre</span>
                                <span className="font-medium text-slate-700">{order.paciente.nombre_completo}</span>
                            </p>
                            <p className="text-sm">
                                <span className="block text-xs text-slate-400 uppercase">Identificación</span>
                                <span className="font-medium text-slate-700">{order.paciente.tipo_identificacion} {order.paciente.identificacion}</span>
                            </p>
                            <p className="text-sm">
                                <span className="block text-xs text-slate-400 uppercase">Contacto</span>
                                <span className="font-medium text-slate-700">{order.paciente.celular}</span>
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                            <MapPin className="w-5 h-5 mr-2 text-brand-500" /> Domicilio
                        </h3>
                        <div className="space-y-3">
                            <p className="text-sm">
                                <span className="block text-xs text-slate-400 uppercase">Dirección</span>
                                <span className="font-medium text-slate-700">{order.domicilio_paciente.direccion_texto}</span>
                            </p>
                            <p className="text-sm">
                                <span className="block text-xs text-slate-400 uppercase">Barrio</span>
                                <span className="font-medium text-slate-700">{order.domicilio_paciente.barrio?.nombre}</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Lista de Exámenes */}
                <div className="lg:col-span-2">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center">
                            <Beaker className="w-5 h-5 mr-2 text-brand-500" /> Exámenes Solicitados
                        </h3>

                        <div className="overflow-hidden bg-slate-50 rounded-xl border border-slate-100">
                            <table className="min-w-full">
                                <thead className="bg-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3 text-left">Código</th>
                                        <th className="px-6 py-3 text-left">Examen</th>
                                        <th className="px-6 py-3 text-right">Precio</th>
                                        <th className="px-6 py-3 text-center">Estado Muestra</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {details.map((item) => (
                                        <tr key={item.id_detalle}>
                                            <td className="px-6 py-4 text-sm text-slate-500 font-mono">
                                                {item.examen.codigo_interno}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-800">
                                                {item.examen.nombre}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-right text-slate-600">
                                                ${item.precio_unitario_snapshot.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-800">
                                                    {item.estado_examen}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-50">
                                    <tr>
                                        <td colSpan="2" className="px-6 py-4 text-base font-bold text-slate-700 text-right">
                                            Total Orden
                                        </td>
                                        <td className="px-6 py-4 text-base font-bold text-brand-600 text-right">
                                            ${order.total_orden.toLocaleString()}
                                        </td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default OrderDetail;

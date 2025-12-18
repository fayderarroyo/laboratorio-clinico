import React, { useState, useEffect } from 'react';
import { Search, User, Eye } from 'lucide-react';
import { supabase } from '../supabase';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        setLoading(true);
        let query = supabase
            .from('paciente')
            .select('*, domicilio_paciente(count)')
            .order('nombre_completo');

        if (searchTerm) {
            query = query.or(`nombre_completo.ilike.%${searchTerm}%,identificacion.ilike.%${searchTerm}%`);
        }

        const { data, error } = await query;
        if (data) setPatients(data);
        setLoading(false);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchPatients();
    }

    return (
        <div className="space-y-6">

            {/* Header & Search */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-xl font-bold text-slate-800 flex items-center">
                    <User className="w-6 h-6 mr-2 text-brand-500" /> Directorio de Pacientes
                </h1>

                <form onSubmit={handleSearch} className="flex max-w-md w-full relative">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-4 pr-12 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none"
                        placeholder="Buscar por Nombre o Cédula..."
                    />
                    <button
                        type="submit"
                        className="absolute right-2 top-2 p-1 bg-brand-100 text-brand-600 rounded-lg hover:bg-brand-200"
                    >
                        <Search className="w-4 h-4" />
                    </button>
                </form>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4">Identificación</th>
                                <th className="px-6 py-4">Nombre Completo</th>
                                <th className="px-6 py-4">Contacto</th>
                                <th className="px-6 py-4">Sexo / Edad</th>
                                <th className="px-6 py-4 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Cargando...</td></tr>
                            ) : patients.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No se encontraron pacientes</td></tr>
                            ) : (
                                patients.map((p) => {
                                    const edad = new Date().getFullYear() - new Date(p.fecha_nacimiento).getFullYear();
                                    return (
                                        <tr key={p.id_paciente} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-sm text-slate-500">
                                                {p.tipo_identificacion} {p.identificacion}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {p.nombre_completo}
                                            </td>
                                            <td className="px-6 py-4 text-xs">
                                                <div className="text-slate-700 font-medium">{p.celular}</div>
                                                <div className="text-slate-400">{p.email || 'Sin email'}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {p.sexo} ({edad} años)
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => window.location.href = `/paciente/${p.id_paciente}`}
                                                    className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                                    title="Ver Historial"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Patients;

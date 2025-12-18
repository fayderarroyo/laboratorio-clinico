import React, { useState, useEffect } from 'react';
import { Search, Save, User, TestTube, MapPin } from 'lucide-react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

const NewOrder = () => {
    const navigate = useNavigate();

    // Catálogos
    const [barrios, setBarrios] = useState([]);
    const [examenes, setExamenes] = useState([]);

    // Estado del Formulario
    const [loading, setLoading] = useState(false);
    const [searchDoc, setSearchDoc] = useState('');
    const [selectedExams, setSelectedExams] = useState([]);

    const [formData, setFormData] = useState({
        cedula: '',
        tipo_identificacion: 'CC',
        nombre_completo: '',
        celular: '',
        direccion_texto: '',
        id_barrio: '',
        fecha_nacimiento: '',
        sexo: 'M'
    });

    // Cargar catálogos al iniciar
    useEffect(() => {
        const loadCatalogs = async () => {
            const { data: barriosData } = await supabase.from('barrio').select('*').order('nombre');
            const { data: examenesData } = await supabase.from('examen').select('*, tarifa_examen(precio)').eq('activo', true);

            if (barriosData) setBarrios(barriosData);
            if (examenesData) {
                // Aplanar precio
                const processedExams = examenesData.map(e => ({
                    ...e,
                    precio: e.tarifa_examen?.[0]?.precio || 0
                }));
                setExamenes(processedExams);
            }
        };
        loadCatalogs();
    }, []);

    // Buscar Paciente
    const handleSearchPatient = async () => {
        if (!searchDoc) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('paciente')
            .select(`
        *,
        domicilio_paciente (
            direccion_texto,
            id_barrio
        )
      `)
            .eq('identificacion', searchDoc)
            .single();

        if (data) {
            // Paciente existe
            setFormData({
                ...formData,
                cedula: data.identificacion,
                tipo_identificacion: data.tipo_identificacion,
                nombre_completo: data.nombre_completo,
                celular: data.celular,
                fecha_nacimiento: data.fecha_nacimiento,
                sexo: data.sexo,
                // Tomamos el último domicilio registrado si existe
                direccion_texto: data.domicilio_paciente?.[0]?.direccion_texto || '',
                id_barrio: data.domicilio_paciente?.[0]?.id_barrio || ''
            });
            alert("Paciente encontrado");
        } else {
            // Nuevo paciente
            setFormData({ ...formData, cedula: searchDoc });
            alert("Paciente no registrado. Por favor ingrese los datos.");
        }
        setLoading(false);
    };

    const handleToggleExam = (exam) => {
        if (selectedExams.find(e => e.id_examen === exam.id_examen)) {
            setSelectedExams(selectedExams.filter(e => e.id_examen !== exam.id_examen));
        } else {
            setSelectedExams([...selectedExams, exam]);
        }
    };

    const calculateTotal = () => {
        return selectedExams.reduce((sum, exam) => sum + exam.precio, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // 1. Insertar/Actualizar Paciente
            const { data: pacienteData, error: pacError } = await supabase
                .from('paciente')
                .upsert({
                    identificacion: formData.cedula,
                    nombre_completo: formData.nombre_completo,
                    celular: formData.celular,
                    fecha_nacimiento: formData.fecha_nacimiento,
                    sexo: formData.sexo,
                    tipo_identificacion: formData.tipo_identificacion
                }, { onConflict: 'identificacion' })
                .select()
                .single();

            if (pacError) throw pacError;

            // 2. Insertar Domicilio
            const { data: domicilioData, error: domError } = await supabase
                .from('domicilio_paciente')
                .insert({
                    id_paciente: pacienteData.id_paciente,
                    id_barrio: formData.id_barrio,
                    direccion_texto: formData.direccion_texto
                })
                .select()
                .single();

            if (domError) throw domError;

            // 3. Crear Orden
            const { data: ordenData, error: ordError } = await supabase
                .from('orden_servicio')
                .insert({
                    id_paciente: pacienteData.id_paciente,
                    id_domicilio: domicilioData.id_domicilio,
                    fecha_programada: new Date().toISOString(), // Por simplicidad, para hoy
                    total_orden: calculateTotal(),
                    estado: 'Programada'
                })
                .select()
                .single();

            if (ordError) throw ordError;

            // 4. Crear Detalles
            const detalles = selectedExams.map(ex => ({
                id_orden: ordenData.id_orden,
                id_examen: ex.id_examen,
                precio_unitario_snapshot: ex.precio,
                estado_examen: 'Pendiente'
            }));

            const { error: detError } = await supabase
                .from('detalle_orden')
                .insert(detalles);

            if (detError) throw detError;

            alert(`¡Orden #${ordenData.id_orden} creada exitosamente!`);
            navigate('/');

        } catch (error) {
            console.error('Error:', error);
            alert("Error al guardar la orden: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            {/* Header Busqueda */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex-1 max-w-md relative">
                    <input
                        type="text"
                        value={searchDoc}
                        onChange={(e) => setSearchDoc(e.target.value)}
                        className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none"
                        placeholder="Buscar por Cédula / DNI..."
                    />
                    <button
                        onClick={handleSearchPatient}
                        className="absolute right-2 top-2 p-1.5 bg-brand-100 text-brand-600 rounded-lg hover:bg-brand-200"
                    >
                        <Search className="w-5 h-5" />
                    </button>
                </div>
                <div className="ml-4 text-right">
                    <p className="text-sm text-slate-500">Total Estimado</p>
                    <p className="text-2xl font-bold text-brand-600">${calculateTotal().toLocaleString()}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Col 1: Datos Paciente */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center border-b pb-4">
                            <User className="w-5 h-5 mr-2 text-brand-500" /> Datos del Paciente
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Identificación</label>
                                <input className="input" name="cedula" value={formData.cedula} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="label">Nombre Completo</label>
                                <input className="input" name="nombre_completo" value={formData.nombre_completo} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="label">Celular</label>
                                <input className="input" name="celular" value={formData.celular} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="label">Fecha Nacimiento</label>
                                <input type="date" className="input" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="label">Sexo</label>
                                <select className="input" name="sexo" value={formData.sexo} onChange={handleChange}>
                                    <option value="M">Masculino</option>
                                    <option value="F">Femenino</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center border-b pb-4">
                            <MapPin className="w-5 h-5 mr-2 text-brand-500" /> Ubicación de Toma
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label">Dirección Exacta</label>
                                <input className="input" name="direccion_texto" value={formData.direccion_texto} onChange={handleChange} placeholder="Ej: Calle 82 # 45-12 Apto 301" required />
                            </div>
                            <div>
                                <label className="label">Barrio</label>
                                <select className="input" name="id_barrio" value={formData.id_barrio} onChange={handleChange} required>
                                    <option value="">Seleccione...</option>
                                    {barrios.map(b => (
                                        <option key={b.id_barrio} value={b.id_barrio}>{b.nombre} (+${b.tarifa_desplazamiento})</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Col 2: Selección Exámenes */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                            <TestTube className="w-5 h-5 mr-2 text-brand-500" /> Catálogo
                        </h3>

                        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                            {examenes.map(exam => {
                                const isSelected = selectedExams.find(e => e.id_examen === exam.id_examen);
                                return (
                                    <div
                                        key={exam.id_examen}
                                        onClick={() => handleToggleExam(exam)}
                                        className={`p-3 rounded-xl border cursor-pointer transition-all ${isSelected
                                                ? 'bg-brand-50 border-brand-500 shadow-sm'
                                                : 'border-slate-100 hover:border-brand-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-semibold text-sm text-slate-800">{exam.nombre}</p>
                                                <p className="text-xs text-slate-500">{exam.tipo_muestra}</p>
                                            </div>
                                            <span className="text-sm font-bold text-brand-600">${exam.precio.toLocaleString()}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={loading || selectedExams.length === 0}
                                className="w-full py-4 rounded-xl bg-brand-600 text-white font-bold shadow-lg shadow-brand-500/30 hover:bg-brand-700 transform hover:scale-[1.02] transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Save className="w-5 h-5 mr-2" />
                                {loading ? 'Procesando...' : 'Confirmar Orden'}
                            </button>
                        </div>
                    </div>
                </div>

            </form>

            <style>{`
        .label { @apply block text-sm font-medium text-slate-700 mb-2; }
        .input { @apply w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none transition-all; }
      `}</style>
        </div>
    );
};

export default NewOrder;

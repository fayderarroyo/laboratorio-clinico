import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Package, ShoppingCart, AlertCircle, Plus } from 'lucide-react';

const Inventory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('insumo_medico')
            .select('*')
            .order('nombre');

        if (data) setItems(data);
        setLoading(false);
    };

    const handlePurchase = async (id, currentStock) => {
        const qty = prompt("Cantidad a comprar:", "50");
        if (!qty) return;

        const val = parseInt(qty);
        if (isNaN(val) || val <= 0) return;

        // 1. Actualizar Stock
        const { error } = await supabase
            .from('insumo_medico')
            .update({ stock_actual: currentStock + val })
            .eq('id_insumo', id);

        // 2. Registrar Compra (Histórico)
        if (!error) {
            await supabase.from('compra_insumo').insert({
                id_insumo: id,
                cantidad: val,
                costo_unitario: 0 // Mock
            });
            fetchInventory();
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                <h1 className="text-xl font-bold text-slate-800 flex items-center">
                    <Package className="w-6 h-6 mr-2 text-brand-500" /> Control de Suministros
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(item => {
                    const isLow = item.stock_actual <= item.stock_minimo;

                    return (
                        <div key={item.id_insumo} className={`bg-white p-6 rounded-2xl shadow-sm border-2 transition-all ${isLow ? 'border-red-100 ring-2 ring-red-50' : 'border-slate-100'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-slate-50 rounded-xl">
                                    <Package className={`w-6 h-6 ${isLow ? 'text-red-500' : 'text-slate-400'}`} />
                                </div>
                                {isLow && (
                                    <span className="flex items-center text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                                        <AlertCircle className="w-3 h-3 mr-1" /> STOCK BAJO
                                    </span>
                                )}
                            </div>

                            <h3 className="font-bold text-slate-700 text-lg mb-1">{item.nombre}</h3>
                            <p className="text-sm text-slate-400 mb-6">{item.unidad_medida}</p>

                            <div className="flex justify-between items-end">
                                <div>
                                    <span className="text-3xl font-bold text-slate-800">{item.stock_actual}</span>
                                    <span className="text-xs text-slate-400 block mt-1">Mínimo: {item.stock_minimo}</span>
                                </div>
                                <button
                                    onClick={() => handlePurchase(item.id_insumo, item.stock_actual)}
                                    className="p-2 bg-brand-50 text-brand-600 rounded-lg hover:bg-brand-100 transition-colors flex items-center"
                                >
                                    <Plus className="w-4 h-4 mr-1" /> Comprar
                                </button>
                            </div>

                            {/* Visual Bar */}
                            <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${isLow ? 'bg-red-500' : 'bg-brand-500'}`}
                                    style={{ width: `${Math.min((item.stock_actual / 200) * 100, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Inventory;

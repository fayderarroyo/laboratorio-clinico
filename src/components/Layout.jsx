import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Activity, ClipboardList, PenTool, LayoutDashboard, UserPlus, Package } from 'lucide-react';

const Layout = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'bg-brand-500 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100';

    return (
        <div className="flex h-screen w-full bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 flex items-center space-x-2 border-b border-slate-100">
                    <div className="bg-brand-500 p-2 rounded-lg">
                        <Activity className="text-white w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold text-slate-800 tracking-tight">LabSalud</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link to="/" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/')}`}>
                        <LayoutDashboard className="w-5 h-5" />
                        <span className="font-medium">Dashboard</span>
                    </Link>

                    <Link to="/nueva-orden" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/nueva-orden')}`}>
                        <ClipboardList className="w-5 h-5" />
                        <span className="font-medium">Nueva Orden</span>
                    </Link>

                    <Link to="/tablero" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/tablero')}`}>
                        <LayoutDashboard className="w-5 h-5" />
                        <span className="font-medium">Tablero Operativo</span>
                    </Link>

                    <Link to="/pacientes" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/pacientes')}`}>
                        <UserPlus className="w-5 h-5" />
                        <span className="font-medium">Pacientes</span>
                    </Link>

                    <Link to="/muestras" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/muestras')}`}>
                        <PenTool className="w-5 h-5" />
                        <span className="font-medium">Muestras</span>
                    </Link>

                    <Link to="/analitica" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/analitica')}`}>
                        <Activity className="w-5 h-5" />
                        <span className="font-medium">Analítica</span>
                    </Link>

                    <Link to="/inventario" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/inventario')}`}>
                        <Package className="w-5 h-5" />
                        <span className="font-medium">Inventario</span>
                    </Link>
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                        <div className="w-8 h-8 rounded-full bg-brand-900 flex items-center justify-center text-white text-xs font-bold">DR</div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-800">Dr. Usuario</span>
                            <span className="text-xs text-slate-500">Bacteriólogo</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 flex items-center justify-between px-8">
                    <h1 className="text-lg font-semibold text-slate-700">
                        {location.pathname === '/' && 'Resumen General'}
                        {location.pathname === '/nueva-orden' && 'Ingreso de Orden de Servicios'}
                        {location.pathname === '/pacientes' && 'Gestión de Pacientes'}
                        {location.pathname === '/pacientes' && 'Gestión de Pacientes'}
                        {location.pathname === '/muestras' && 'Gestión de Muestras'}
                        {location.pathname === '/analitica' && 'Inteligencia de Negocios'}
                        {location.pathname === '/inventario' && 'Control de Suministros'}
                        {location.pathname === '/tablero' && 'Control de Operaciones (Kanban)'}
                    </h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-slate-500">{new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                </header>
                <div className="p-8 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;

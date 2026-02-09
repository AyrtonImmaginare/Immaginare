"use client";

import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Tipos para la aplicación
interface Empresa {
  id: string;
  nombre: string;
  ciudad: string;
  empleadosActivos: number;
  asistenciaHoy: number;
  ultimaActualizacion: string;
}

interface MetricasGlobales {
  totalEmpresas: number;
  totalEmpleados: number;
  asistenciaGlobal: number;
  camasDisponibles: number;
  procesosPendientes: number;
  nominaMensual: number;
}

// Componente para mostrar métricas
const MetricCard = ({ title, value, subtitle, icon, color = "blue" }: { 
  title: string; 
  value: string | number; 
  subtitle?: string; 
  icon: React.ReactNode;
  color?: string;
}) => {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    purple: "bg-purple-100 text-purple-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800",
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// Componente para gráfico de barras
const BarChartComponent = ({ data, dataKey, nameKey, title }: { 
  data: any[]; 
  dataKey: string; 
  nameKey: string; 
  title: string;
}) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={nameKey} />
          <YAxis />
          <Tooltip />
          <Bar dataKey={dataKey} fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Componente para gráfico circular
const PieChartComponent = ({ data, dataKey, nameKey, title, colors }: { 
  data: any[]; 
  dataKey: string; 
  nameKey: string; 
  title: string;
  colors: string[];
}) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey={dataKey}
            nameKey={nameKey}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function DashboardPage() {
  const [metricas, setMetricas] = useState<MetricasGlobales | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);

  // Simular carga de datos
  useEffect(() => {
    // En una implementación real, aquí se llamaría a una API
    setTimeout(() => {
      setMetricas({
        totalEmpresas: 12,
        totalEmpleados: 342,
        asistenciaGlobal: 94.2,
        camasDisponibles: 47,
        procesosPendientes: 18,
        nominaMensual: 125600
      });

      setEmpresas([
        { id: "comp-1", nombre: "Agencia Central", ciudad: "Varsovia", empleadosActivos: 89, asistenciaHoy: 87, ultimaActualizacion: "2023-06-15T10:30:00Z" },
        { id: "comp-2", nombre: "Sub-agencia Norte", ciudad: "Gdansk", empleadosActivos: 67, asistenciaHoy: 92, ultimaActualizacion: "2023-06-15T10:15:00Z" },
        { id: "comp-3", nombre: "Sub-agencia Sur", ciudad: "Cracovia", empleadosActivos: 54, asistenciaHoy: 89, ultimaActualizacion: "2023-06-15T09:45:00Z" },
        { id: "comp-4", nombre: "Agencia Industrial", ciudad: "Lodz", empleadosActivos: 132, asistenciaHoy: 96, ultimaActualizacion: "2023-06-15T11:20:00Z" },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  // Datos para los gráficos
  const dataAsistencia = empresas.map(emp => ({
    name: emp.nombre,
    asistencia: emp.asistenciaHoy,
    empleados: emp.empleadosActivos
  }));

  const dataDistribucion = [
    { name: 'Varsovia', value: 89 },
    { name: 'Gdansk', value: 67 },
    { name: 'Cracovia', value: 54 },
    { name: 'Lodz', value: 132 },
    { name: 'Otros', value: 0 }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando dashboard global...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Global</h1>
          <p className="text-gray-600 mt-2">
            Visión consolidada de todas las empresas de la agencia
          </p>
        </header>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <MetricCard 
            title="Total Empresas" 
            value={metricas?.totalEmpresas || 0} 
            subtitle="Registradas en la agencia"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            color="blue"
          />
          
          <MetricCard 
            title="Total Empleados" 
            value={metricas?.totalEmpleados || 0} 
            subtitle="Activos en todas las empresas"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            color="green"
          />
          
          <MetricCard 
            title="Asistencia Global" 
            value={`${metricas?.asistenciaGlobal || 0}%`} 
            subtitle="Promedio de hoy"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            color="purple"
          />
          
          <MetricCard 
            title="Camas Disponibles" 
            value={metricas?.camasDisponibles || 0} 
            subtitle="En todos los alojamientos"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>}
            color="yellow"
          />
          
          <MetricCard 
            title="Procesos Pendientes" 
            value={metricas?.procesosPendientes || 0} 
            subtitle="Documentos de residencia"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            color="red"
          />
          
          <MetricCard 
            title="Nómina Mensual" 
            value={`€${(metricas?.nominaMensual || 0).toLocaleString()}`} 
            subtitle="Total estimado"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            color="blue"
          />
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <BarChartComponent 
            data={dataAsistencia} 
            dataKey="asistencia" 
            nameKey="name" 
            title="Asistencia por Empresa" 
          />
          
          <PieChartComponent 
            data={dataDistribucion} 
            dataKey="value" 
            nameKey="name" 
            title="Distribución de Empleados por Ciudad" 
            colors={COLORS}
          />
        </div>

        {/* Lista de empresas */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Empresas Registradas</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ciudad</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleados</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asistencia Hoy</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Actualización</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {empresas.map((empresa) => (
                  <tr key={empresa.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{empresa.nombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{empresa.ciudad}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{empresa.empleadosActivos}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{empresa.asistenciaHoy}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(empresa.ultimaActualizacion).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
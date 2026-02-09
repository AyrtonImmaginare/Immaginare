"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simular carga inicial
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando sistema de gestión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Sistema Global de Gestión
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Plataforma integral para la gestión de múltiples empresas de la agencia, 
              alojamientos, procesos de residencia y nóminas
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">Dashboard Global</h2>
              <p className="text-gray-600 mb-4">
                Visión consolidada de todas las empresas con métricas clave y alertas
              </p>
              <Link 
                href="/dashboard" 
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Acceder al Dashboard
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">Gestión de Empresas</h2>
              <p className="text-gray-600 mb-4">
                Administración de todas las empresas bajo la agencia
              </p>
              <Link 
                href="/empresas" 
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Gestionar Empresas
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">Gestión de Alojamientos</h2>
              <p className="text-gray-600 mb-4">
                Control de capacidad, habitaciones y asignación de alojamientos
              </p>
              <Link 
                href="/alojamientos" 
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Gestionar Alojamientos
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">Procesos de Residencia</h2>
              <p className="text-gray-600 mb-4">
                Seguimiento de documentos y trámites de residencia
              </p>
              <Link 
                href="/residencia" 
                className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                Gestionar Residencia
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow md:col-span-2">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">Gestión de Nóminas</h2>
              <p className="text-gray-600 mb-4">
                Consolidación y control de salarios y nóminas de todas las empresas
              </p>
              <Link 
                href="/nomina" 
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Gestionar Nóminas
              </Link>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">Bienvenido al Sistema Global</h3>
            <p className="text-blue-700">
              Esta plataforma te permite tener una visión completa de todas las operaciones 
              de la agencia en un solo lugar. Desde aquí puedes supervisar y gestionar 
              todas las empresas, alojamientos, procesos de residencia y nóminas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
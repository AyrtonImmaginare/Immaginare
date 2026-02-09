import { NextRequest, NextResponse } from 'next/server';
import { Empresa, MetricasEmpresa } from '@/lib/types';

// Simulación de datos - en producción esto vendría de una base de datos
let empresasData: Empresa[] = [
  { 
    id: "comp-1", 
    nombre: "Agencia Central", 
    ciudad: "Varsovia", 
    direccion: "Ulica Przykład 123", 
    directorNombre: "Jan Kowalski", 
    directorTelefono: "+48 123 456 789", 
    emailContacto: "contacto@central.pl", 
    moneda: "PLN", 
    totalEmpleados: 89, 
    asistenciaHoy: 92.1, 
    ultimaActualizacion: "2023-06-15T10:30:00Z", 
    estado: "activa" 
  },
  { 
    id: "comp-2", 
    nombre: "Sub-agencia Norte", 
    ciudad: "Gdansk", 
    direccion: "Aleja Morska 45", 
    directorNombre: "Anna Nowak", 
    directorTelefono: "+48 987 654 321", 
    emailContacto: "contacto@norte.pl", 
    moneda: "PLN", 
    totalEmpleados: 67, 
    asistenciaHoy: 87.5, 
    ultimaActualizacion: "2023-06-15T09:15:00Z", 
    estado: "activa" 
  },
  { 
    id: "comp-3", 
    nombre: "Sub-agencia Sur", 
    ciudad: "Cracovia", 
    direccion: "Plac Wolności 7", 
    directorNombre: "Piotr Wiśniewski", 
    directorTelefono: "+48 555 123 456", 
    emailContacto: "contacto@sur.pl", 
    moneda: "PLN", 
    totalEmpleados: 54, 
    asistenciaHoy: 94.2, 
    ultimaActualizacion: "2023-06-15T11:45:00Z", 
    estado: "activa" 
  },
  { 
    id: "comp-4", 
    nombre: "Agencia Industrial", 
    ciudad: "Lodz", 
    direccion: "Ulica Fabryczna 88", 
    directorNombre: "Marek Lewandowski", 
    directorTelefono: "+48 777 888 999", 
    emailContacto: "contacto@industrial.pl", 
    moneda: "PLN", 
    totalEmpleados: 132, 
    asistenciaHoy: 96.8, 
    ultimaActualizacion: "2023-06-15T08:30:00Z", 
    estado: "activa" 
  },
  { 
    id: "comp-5", 
    nombre: "Sub-agencia Este", 
    ciudad: "Bialystok", 
    direccion: "Aleja Niepodległości 15", 
    directorNombre: "Katarzyna Jankowska", 
    directorTelefono: "+48 222 333 444", 
    emailContacto: "contacto@este.pl", 
    moneda: "PLN", 
    totalEmpleados: 42, 
    asistenciaHoy: 89.7, 
    ultimaActualizacion: "2023-06-14T16:20:00Z", 
    estado: "suspendida" 
  },
];

let metricasData: MetricasEmpresa[] = [
  { id: "comp-1", empleadosActivos: 87, asistenciaHoy: 92.1, horasTrabajadas: 1248, nominaMensual: 125600, camasDisponibles: 23, procesosPendientes: 3 },
  { id: "comp-2", empleadosActivos: 65, asistenciaHoy: 87.5, horasTrabajadas: 987, nominaMensual: 98400, camasDisponibles: 12, procesosPendientes: 5 },
  { id: "comp-3", empleadosActivos: 53, asistenciaHoy: 94.2, horasTrabajadas: 876, nominaMensual: 87200, camasDisponibles: 35, procesosPendientes: 2 },
  { id: "comp-4", empleadosActivos: 130, asistenciaHoy: 96.8, horasTrabajadas: 1987, nominaMensual: 189500, camasDisponibles: 8, procesosPendientes: 7 },
  { id: "comp-5", empleadosActivos: 40, asistenciaHoy: 89.7, horasTrabajadas: 567, nominaMensual: 52300, camasDisponibles: 18, procesosPendientes: 1 },
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const estado = searchParams.get('estado');
    const ciudad = searchParams.get('ciudad');
    const search = searchParams.get('search');

    // Filtrar empresas según los parámetros
    let filteredEmpresas = empresasData;
    
    if (estado && estado !== 'todos') {
      filteredEmpresas = filteredEmpresas.filter(emp => emp.estado === estado);
    }
    
    if (ciudad && ciudad !== 'todas') {
      filteredEmpresas = filteredEmpresas.filter(emp => emp.ciudad === ciudad);
    }
    
    if (search) {
      const term = search.toLowerCase();
      filteredEmpresas = filteredEmpresas.filter(emp => 
        emp.nombre.toLowerCase().includes(term) || 
        emp.directorNombre.toLowerCase().includes(term) ||
        emp.ciudad.toLowerCase().includes(term)
      );
    }

    // Combinar empresas con sus métricas
    const empresasConMetricas = filteredEmpresas.map(empresa => {
      const metrica = metricasData.find(m => m.id === empresa.id);
      return {
        ...empresa,
        metricas: metrica || null
      };
    });

    return NextResponse.json({
      success: true,
      data: empresasConMetricas,
      total: filteredEmpresas.length
    });
  } catch (error) {
    console.error('Error obteniendo empresas:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error obteniendo empresas' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validación básica
    if (!body.nombre || !body.ciudad) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nombre y ciudad son campos requeridos' 
      }, { status: 400 });
    }

    // Crear nueva empresa
    const nuevaEmpresa: Empresa = {
      id: `comp-${Date.now()}`,
      nombre: body.nombre,
      ciudad: body.ciudad,
      direccion: body.direccion || '',
      directorNombre: body.directorNombre || '',
      directorTelefono: body.directorTelefono || '',
      emailContacto: body.emailContacto || '',
      moneda: body.moneda || 'PLN',
      totalEmpleados: body.totalEmpleados || 0,
      asistenciaHoy: body.asistenciaHoy || 0,
      ultimaActualizacion: new Date().toISOString(),
      estado: body.estado || 'activa'
    };

    empresasData.push(nuevaEmpresa);
    
    // Agregar métricas iniciales
    const metricasIniciales: MetricasEmpresa = {
      id: nuevaEmpresa.id,
      empleadosActivos: 0,
      asistenciaHoy: 0,
      horasTrabajadas: 0,
      nominaMensual: 0,
      camasDisponibles: 0,
      procesosPendientes: 0
    };
    
    metricasData.push(metricasIniciales);

    return NextResponse.json({ 
      success: true, 
      data: { ...nuevaEmpresa, metricas: metricasIniciales } 
    });
  } catch (error) {
    console.error('Error creando empresa:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error creando empresa' 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID de empresa es requerido' 
      }, { status: 400 });
    }

    const body = await request.json();
    
    // Encontrar índice de la empresa
    const index = empresasData.findIndex(emp => emp.id === id);
    if (index === -1) {
      return NextResponse.json({ 
        success: false, 
        error: 'Empresa no encontrada' 
      }, { status: 404 });
    }

    // Actualizar empresa
    empresasData[index] = {
      ...empresasData[index],
      ...body,
      id, // Asegurar que el ID no cambie
      ultimaActualizacion: new Date().toISOString()
    };

    // Actualizar métricas si se proporcionan
    if (body.metricas) {
      const metricaIndex = metricasData.findIndex(m => m.id === id);
      if (metricaIndex !== -1) {
        metricasData[metricaIndex] = { ...metricasData[metricaIndex], ...body.metricas };
      }
    }

    return NextResponse.json({ 
      success: true, 
      data: { 
        ...empresasData[index], 
        metricas: metricasData.find(m => m.id === id) 
      } 
    });
  } catch (error) {
    console.error('Error actualizando empresa:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error actualizando empresa' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID de empresa es requerido' 
      }, { status: 400 });
    }

    // Encontrar índice de la empresa
    const index = empresasData.findIndex(emp => emp.id === id);
    if (index === -1) {
      return NextResponse.json({ 
        success: false, 
        error: 'Empresa no encontrada' 
      }, { status: 404 });
    }

    // Eliminar empresa
    const empresaEliminada = empresasData.splice(index, 1)[0];
    
    // Eliminar métricas asociadas
    metricasData = metricasData.filter(m => m.id !== id);

    return NextResponse.json({ 
      success: true, 
      data: empresaEliminada,
      message: 'Empresa eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando empresa:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error eliminando empresa' 
    }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { Nomina, EmpresaNomina } from '@/lib/types';

// Simulación de datos - en producción esto vendría de una base de datos
let nominasData: Nomina[] = [
  { 
    id: "nom-1", 
    empleadoId: "emp-123", 
    empleadoNombre: "Juan Pérez", 
    empresaId: "comp-1", 
    empresaNombre: "Agencia Central", 
    periodo: "2023-06", 
    horasTrabajadas: 160, 
    horasExtras: 8, 
    salarioBase: 2700, 
    salarioExtra: 324, 
    bonificaciones: 100, 
    deducciones: 200, 
    anticipos: 0, 
    multas: 0, 
    salarioBruto: 3124, 
    salarioNeto: 2924, 
    fechaPago: "2023-07-05", 
    estado: "pagado" 
  },
  { 
    id: "nom-2", 
    empleadoId: "emp-456", 
    empleadoNombre: "María García", 
    empresaId: "comp-2", 
    empresaNombre: "Sub-agencia Norte", 
    periodo: "2023-06", 
    horasTrabajadas: 152, 
    horasExtras: 12, 
    salarioBase: 2584, 
    salarioExtra: 486, 
    bonificaciones: 150, 
    deducciones: 180, 
    anticipos: 200, 
    multas: 0, 
    salarioBruto: 3220, 
    salarioNeto: 2840, 
    fechaPago: "2023-07-05", 
    estado: "pagado" 
  },
  { 
    id: "nom-3", 
    empleadoId: "emp-789", 
    empleadoNombre: "Carlos López", 
    empresaId: "comp-1", 
    empresaNombre: "Agencia Central", 
    periodo: "2023-06", 
    horasTrabajadas: 145, 
    horasExtras: 0, 
    salarioBase: 2465, 
    salarioExtra: 0, 
    bonificaciones: 0, 
    deducciones: 250, 
    anticipos: 0, 
    multas: 50, 
    salarioBruto: 2465, 
    salarioNeto: 2165, 
    fechaPago: "2023-07-05", 
    estado: "pagado" 
  },
  { 
    id: "nom-4", 
    empleadoId: "emp-101", 
    empleadoNombre: "Ana Rodríguez", 
    empresaId: "comp-3", 
    empresaNombre: "Sub-agencia Sur", 
    periodo: "2023-06", 
    horasTrabajadas: 168, 
    horasExtras: 16, 
    salarioBase: 2856, 
    salarioExtra: 648, 
    bonificaciones: 200, 
    deducciones: 300, 
    anticipos: 100, 
    multas: 0, 
    salarioBruto: 3704, 
    salarioNeto: 3304, 
    fechaPago: "2023-07-05", 
    estado: "pagado" 
  },
  { 
    id: "nom-5", 
    empleadoId: "emp-202", 
    empleadoNombre: "Luis Fernández", 
    empresaId: "comp-4", 
    empresaNombre: "Agencia Industrial", 
    periodo: "2023-07", 
    horasTrabajadas: 120, 
    horasExtras: 20, 
    salarioBase: 2040, 
    salarioExtra: 810, 
    bonificaciones: 100, 
    deducciones: 150, 
    anticipos: 0, 
    multas: 25, 
    salarioBruto: 2950, 
    salarioNeto: 2775, 
    fechaPago: "", 
    estado: "pendiente" 
  },
];

let empresasNominaData: EmpresaNomina[] = [
  { 
    id: "comp-1", 
    nombre: "Agencia Central", 
    ciudad: "Varsovia", 
    totalEmpleados: 89, 
    nominaMensual: 125600, 
    nominaAcumulada: 125600, 
    ultimaNomina: "2023-06-30" 
  },
  { 
    id: "comp-2", 
    nombre: "Sub-agencia Norte", 
    ciudad: "Gdansk", 
    totalEmpleados: 67, 
    nominaMensual: 98400, 
    nominaAcumulada: 98400, 
    ultimaNomina: "2023-06-30" 
  },
  { 
    id: "comp-3", 
    nombre: "Sub-agencia Sur", 
    ciudad: "Cracovia", 
    totalEmpleados: 54, 
    nominaMensual: 87200, 
    nominaAcumulada: 87200, 
    ultimaNomina: "2023-06-30" 
  },
  { 
    id: "comp-4", 
    nombre: "Agencia Industrial", 
    ciudad: "Lodz", 
    totalEmpleados: 132, 
    nominaMensual: 189500, 
    nominaAcumulada: 189500, 
    ultimaNomina: "2023-06-30" 
  },
];

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    // Determinar qué recurso obtener según la ruta
    if (pathname.endsWith('/nominas')) {
      // Obtener nóminas con posibilidad de filtrar
      const searchParams = request.nextUrl.searchParams;
      const estado = searchParams.get('estado');
      const empresaId = searchParams.get('empresaId');
      const periodo = searchParams.get('periodo');
      const empleadoId = searchParams.get('empleadoId');
      
      let filteredNominas = nominasData;
      
      if (estado && estado !== 'todos') {
        filteredNominas = filteredNominas.filter(nom => nom.estado === estado);
      }
      
      if (empresaId) {
        filteredNominas = filteredNominas.filter(nom => nom.empresaId === empresaId);
      }
      
      if (periodo) {
        filteredNominas = filteredNominas.filter(nom => nom.periodo === periodo);
      }
      
      if (empleadoId) {
        filteredNominas = filteredNominas.filter(nom => nom.empleadoId === empleadoId);
      }
      
      // Calcular totales
      const totalNeto = filteredNominas.reduce((sum, nom) => sum + nom.salarioNeto, 0);
      const totalBruto = filteredNominas.reduce((sum, nom) => sum + nom.salarioBruto, 0);
      const totalHoras = filteredNominas.reduce((sum, nom) => sum + (nom.horasTrabajadas + nom.horasExtras), 0);
      
      return NextResponse.json({
        success: true,
        data: filteredNominas,
        total: filteredNominas.length,
        totals: {
          neto: totalNeto,
          bruto: totalBruto,
          horas: totalHoras
        }
      });
    } else if (pathname.endsWith('/empresas')) {
      // Obtener empresas con métricas de nómina
      const searchParams = request.nextUrl.searchParams;
      const ciudad = searchParams.get('ciudad');
      
      let filteredEmpresas = empresasNominaData;
      
      if (ciudad) {
        filteredEmpresas = filteredEmpresas.filter(emp => emp.ciudad === ciudad);
      }
      
      return NextResponse.json({
        success: true,
        data: filteredEmpresas,
        total: filteredEmpresas.length
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error obteniendo datos de nómina:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error obteniendo datos de nómina' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    const body = await request.json();
    
    if (pathname.endsWith('/nominas')) {
      // Validación básica para nómina
      if (!body.empleadoId || !body.empresaId || !body.periodo || !body.salarioNeto) {
        return NextResponse.json({ 
          success: false, 
          error: 'Empleado, empresa, periodo y salario neto son campos requeridos' 
        }, { status: 400 });
      }

      // Calcular salarios si no están proporcionados
      const salarioBruto = body.salarioBruto || 
        (body.salarioBase || 0) + 
        (body.salarioExtra || 0) + 
        (body.bonificaciones || 0);
      
      const salarioNeto = body.salarioNeto || 
        salarioBruto - 
        (body.deducciones || 0) - 
        (body.anticipos || 0) - 
        (body.multas || 0);

      // Crear nueva nómina
      const nuevaNomina: Nomina = {
        id: `nom-${Date.now()}`,
        empleadoId: body.empleadoId,
        empleadoNombre: body.empleadoNombre || 'Empleado sin nombre',
        empresaId: body.empresaId,
        empresaNombre: body.empresaNombre || 'Empresa desconocida',
        periodo: body.periodo,
        horasTrabajadas: body.horasTrabajadas || 0,
        horasExtras: body.horasExtras || 0,
        salarioBase: body.salarioBase || 0,
        salarioExtra: body.salarioExtra || 0,
        bonificaciones: body.bonificaciones || 0,
        deducciones: body.deducciones || 0,
        anticipos: body.anticipos || 0,
        multas: body.multas || 0,
        salarioBruto,
        salarioNeto,
        fechaPago: body.fechaPago || '',
        estado: body.estado || 'pendiente'
      };

      nominasData.push(nuevaNomina);

      return NextResponse.json({ 
        success: true, 
        data: nuevaNomina 
      });
    } else if (pathname.endsWith('/procesar-lote')) {
      // Procesar nóminas en lote
      const { nominas, periodo } = body;
      
      if (!nominas || !Array.isArray(nominas) || !periodo) {
        return NextResponse.json({ 
          success: false, 
          error: 'Datos de nóminas y periodo son requeridos' 
        }, { status: 400 });
      }

      const resultados = [];
      for (const nominaData of nominas) {
        // Validar cada nómina
        if (!nominaData.empleadoId || !nominaData.empresaId) {
          resultados.push({ success: false, error: 'Empleado y empresa son requeridos', data: nominaData });
          continue;
        }

        // Calcular salarios si no están proporcionados
        const salarioBruto = nominaData.salarioBruto || 
          (nominaData.salarioBase || 0) + 
          (nominaData.salarioExtra || 0) + 
          (nominaData.bonificaciones || 0);
        
        const salarioNeto = nominaData.salarioNeto || 
          salarioBruto - 
          (nominaData.deducciones || 0) - 
          (nominaData.anticipos || 0) - 
          (nominaData.multas || 0);

        // Crear nómina
        const nomina: Nomina = {
          id: `nom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          empleadoId: nominaData.empleadoId,
          empleadoNombre: nominaData.empleadoNombre || 'Empleado sin nombre',
          empresaId: nominaData.empresaId,
          empresaNombre: nominaData.empresaNombre || 'Empresa desconocida',
          periodo: periodo,
          horasTrabajadas: nominaData.horasTrabajadas || 0,
          horasExtras: nominaData.horasExtras || 0,
          salarioBase: nominaData.salarioBase || 0,
          salarioExtra: nominaData.salarioExtra || 0,
          bonificaciones: nominaData.bonificaciones || 0,
          deducciones: nominaData.deducciones || 0,
          anticipos: nominaData.anticipos || 0,
          multas: nominaData.multas || 0,
          salarioBruto,
          salarioNeto,
          fechaPago: '',
          estado: 'procesando'
        };

        nominasData.push(nomina);
        resultados.push({ success: true, data: nomina });
      }

      return NextResponse.json({ 
        success: true, 
        data: resultados,
        message: `Procesadas ${resultados.filter(r => r.success).length} nóminas`
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error creando datos de nómina:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error creando datos de nómina' 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID es requerido' 
      }, { status: 400 });
    }

    const body = await request.json();
    
    if (pathname.includes('/nominas/')) {
      // Actualizar nómina
      const index = nominasData.findIndex(nom => nom.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Nómina no encontrada' 
        }, { status: 404 });
      }

      // Actualizar estado y fecha de pago si se está procesando
      let updatedNomina = {
        ...nominasData[index],
        ...body,
        id // Asegurar que el ID no cambie
      };

      // Recalcular salarios si se actualizaron componentes
      if (
        body.salarioBase !== undefined || 
        body.salarioExtra !== undefined || 
        body.bonificaciones !== undefined || 
        body.deducciones !== undefined || 
        body.anticipos !== undefined || 
        body.multas !== undefined
      ) {
        updatedNomina.salarioBruto = 
          (updatedNomina.salarioBase || 0) + 
          (updatedNomina.salarioExtra || 0) + 
          (updatedNomina.bonificaciones || 0);
        
        updatedNomina.salarioNeto = 
          updatedNomina.salarioBruto - 
          (updatedNomina.deducciones || 0) - 
          (updatedNomina.anticipos || 0) - 
          (updatedNomina.multas || 0);
      }

      // Si se está pagando, actualizar fecha
      if (body.estado === 'pagado' && !updatedNomina.fechaPago) {
        updatedNomina.fechaPago = new Date().toISOString().split('T')[0];
      }

      nominasData[index] = updatedNomina;

      return NextResponse.json({ 
        success: true, 
        data: nominasData[index] 
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error actualizando datos de nómina:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error actualizando datos de nómina' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID es requerido' 
      }, { status: 400 });
    }

    if (pathname.includes('/nominas/')) {
      // Eliminar nómina
      const index = nominasData.findIndex(nom => nom.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Nómina no encontrada' 
        }, { status: 404 });
      }

      const nominaEliminada = nominasData.splice(index, 1)[0];

      return NextResponse.json({ 
        success: true, 
        data: nominaEliminada,
        message: 'Nómina eliminada exitosamente'
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error eliminando datos de nómina:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error eliminando datos de nómina' 
    }, { status: 500 });
  }
}

// Endpoint adicional para calcular nómina
export async function PATCH(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    if (pathname.endsWith('/calcular')) {
      const body = await request.json();
      
      // Calcular componentes de nómina
      const {
        horasTrabajadas = 0,
        horasExtras = 0,
        tarifaBase = 0,
        tarifaExtra = 0,
        bonificaciones = 0,
        deducciones = 0,
        anticipos = 0,
        multas = 0
      } = body;
      
      const salarioBase = horasTrabajadas * tarifaBase;
      const salarioExtra = horasExtras * tarifaExtra;
      const salarioBruto = salarioBase + salarioExtra + bonificaciones;
      const salarioNeto = salarioBruto - deducciones - anticipos - multas;
      
      return NextResponse.json({
        success: true,
        data: {
          salarioBase,
          salarioExtra,
          salarioBruto,
          salarioNeto,
          detalle: {
            horasTrabajadas,
            horasExtras,
            tarifaBase,
            tarifaExtra,
            bonificaciones,
            deducciones,
            anticipos,
            multas
          }
        }
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error calculando nómina:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error calculando nómina' 
    }, { status: 500 });
  }
}
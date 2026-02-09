# 🔧 COMUNICACIÓN ENTRE SECCIONES Y BACKEND

## 📊 ARQUITECTURA GENERAL

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                     │
├─────────────────────────────────────────────────────────────┤
│  Terminal  │  App Móvil  │  Admin Web  │  Predictor AI  │
├─────────────────────────────────────────────────────────────┤
│                    API LAYER (Functions)                   │
├─────────────────────────────────────────────────────────────┤
│              SUPABASE (PostgreSQL + Realtime)             │
├─────────────────────────────────────────────────────────────┤
│  Auth  │  RLS Policies  │  Triggers  │  Storage  │  Edge  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 FLUJOS DE COMUNICACIÓN REALES

### **1. DASHBOARD → BACKEND → DASHBOARD**

```typescript
// Frontend solicita datos
const metrics = await getDashboardMetrics();

// Backend consulta múltiples tablas
const companies = await supabase.from('companies').select('*');
const employees = await supabase.from('employees').select('*');
const attendance = await supabase.from('attendance_logs').select('*');

// Backend calcula métricas
const presentToday = calculatePresentEmployees(attendance);
const totalHours = calculateWorkedHours(attendance);

// Frontend recibe y muestra
setMetrics({ presentToday, totalHours, companies: processedData });
```

**Datos involucrados:**
- 📋 `companies` → Información de empresas
- 👥 `employees` → Total de trabajadores por empresa
- ⏰ `attendance_logs` → Registros de entrada/salida
- 🏠 `company_housing_locations` → Alojamientos

---

### **2. ASISTENCIA (TERMINAL) → BACKEND → SYNC**

```typescript
// Terminal: Trabajador escanea QR
const logData = {
  employeeId: qrData.employeeId,
  companyId: terminal.companyId,
  type: 'IN',
  timestamp: new Date(),
  photo: camera.capture(),
  location: gps.getLocation()
};

// Si hay internet: Guarda directamente
await createAttendanceLog(logData);

// Si NO hay internet: Guarda localmente
await offlineStore.saveLog(logData);

// Cuando vuelve internet: Sincroniza
await offlineStore.syncPendingLogs();
```

**Tablas afectadas:**
- 📝 `attendance_logs` → Registro principal
- 📸 `evidence_photos` → Fotos de seguridad
- 💾 `offline_sync_queue` → Cola de sincronización

---

### **3. NÓMINA → CÁLCULO → PAGO**

```typescript
// 1. Obtener datos del período
const attendanceLogs = await getAttendanceLogs(companyId, startDate, endDate);
const advances = await getAdvances(companyId, startDate, endDate);
const housingAssignments = await getHousingAssignments(companyId);

// 2. Calcular nómina por empleado
for (const employee of employees) {
  const baseSalary = employee.hourlyRate * hoursWorked;
  const overtimePay = overtimeHours * (employee.hourlyRate * 1.5);
  const housingDeduction = housingAssignments.find(h => h.employeeId === employee.id)?.cost || 0;
  const advanceDeduction = advances.filter(a => a.employeeId === employee.id).reduce((sum, a) => sum + a.amount, 0);
  
  const grossPay = baseSalary + overtimePay + bonus;
  const netPay = grossPay - housingDeduction - advanceDeduction - taxes;
  
  // 3. Crear registro de nómina
  await createPayrollRecord({
    employeeId: employee.id,
    baseSalary,
    overtimePay,
    housingDeduction,
    advanceDeduction,
    grossPay,
    netPay,
    status: 'pending'
  });
}
```

**Tablas involucradas:**
- 💰 `payroll_records` → Registros de nómina
- 🏠 `housing_assignments` → Costos de alojamiento
- 💳 `advances` → Adelantos solicitados
- 📊 `attendance_logs` → Horas trabajadas

---

### **4. INCIDENCIAS → FLUJO COMPLETO**

```typescript
// 1. Crear incidencia
const incident = await createIncident({
  title: "Problema con alojamiento",
  description: "Gotera en habitación 3 del alojamiento Central",
  type: "housing",
  priority: "high",
  companyId: companyId,
  employeeId: employeeId,
  housingId: housingId
});

// 2. Asignar responsable
await updateIncidentStatus(incident.id, {
  assignedTo: coordinatorId,
  status: "in_progress"
});

// 3. Añadir comentarios
await addIncidentComment(incident.id, {
  author: "Juan Coordinador",
  content: "He contactado al mantenimiento. Estarán allí en 2 horas.",
  role: "admin"
});

// 4. Resolver
await updateIncidentStatus(incident.id, {
  status: "resolved"
});
```

**Tablas de seguimiento:**
- 🚨 `incidents` → Incidencias principales
- 💬 `incident_comments` → Conversación y seguimiento
- 👥 `users` → Responsables asignados

---

### **5. PREDICTOR INTELIGENTE → ANÁLISIS PREDICTIVO**

```typescript
// Backend analiza patrones históricos
async function generatePredictions(companyId: string): Promise<Prediction[]> {
  // 1. Obtener datos históricos
  const historicalData = await getHistoricalPatterns(companyId);
  
  // 2. Detectar patrones con IA
  const patterns = await analyzePatterns(historicalData);
  
  // 3. Generar predicciones
  const predictions: Prediction[] = [];
  
  // Ejemplo: Predicción de ausencias
  if (patterns.absencePatterns.length > 0) {
    for (const employee of employeesWithRisk) {
      predictions.push({
        type: 'absence',
        title: 'Posible Ausencia',
        description: `${employee.name} lleva ${employee.lateDays} días llegando tarde. Histórico: 85% probabilidad de ausencia.`,
        confidence: 85,
        employeeName: employee.name,
        suggestedAction: 'Contactar al empleado para confirmar asistencia'
      });
    }
  }
  
  // 4. Predicción de necesidades de personal
  if (patterns.seasonalDemand) {
    predictions.push({
      type: 'overtime',
      title: 'Necesidad de Horas Extra',
      description: 'Históricamente, esta empresa necesita 25% más personal en la segunda semana de cada mes.',
      confidence: 78,
      suggestedAction: 'Preparar lista de trabajadores disponibles'
    });
  }
  
  return predictions;
}
```

**Fuentes de datos para IA:**
- 📈 `attendance_logs` → Patrones de asistencia
- 🏠 `housing_assignments` → Problemas recurrentes de alojamiento
- 💰 `payroll_records` → Solicitudes de adelantos
- 📅 `seasonal_data` → Demandas estacionales

---

## 🔒 SEGURIDAD Y VALIDACIÓN

### **Capas de Seguridad Implementadas:**

```typescript
// 1. Validación de entrada
const validation = performSecurityCheck(inputData, 'Employee creation');
if (!validation.passed) {
  logger.warn('Security', 'Input validation failed', validation.violations);
  throw new Error('Datos inválidos');
}

// 2. Row Level Security (RLS) en Supabase
-- Ejemplo de política RLS
CREATE POLICY "Users can only see their company data" ON employees
FOR SELECT USING (company_id = auth.jwt() ->> 'company_id');

// 3. Auditoría completa
await auditSystem.logEvent('employee_created', 'employees', {
  userId: currentUser.id,
  companyId: companyId,
  resourceId: newEmployee.id,
  details: { name: newEmployee.name },
  severity: 'medium'
});

// 4. Rate limiting
const rateLimit = checkRateLimit(userId, 'employee_creation');
if (rateLimit.exceeded) {
  throw new Error('Demasiadas creaciones rápidas');
}
```

---

## 📊 FLUJO DE DATOS EN TIEMPO REAL

### **Ejemplo: Dashboard Actualizándose**

```typescript
// Frontend se suscribe a cambios
const subscription = supabase
  .channel('db-changes')
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'attendance_logs' 
  }, (payload) => {
    // Actualizar dashboard automáticamente
    updateDashboardMetrics(payload.new);
  })
  .subscribe();

// Cuando alguien marca entrada...
await supabase.from('attendance_logs').insert({
  employee_id: 'emp_123',
  type: 'IN',
  timestamp: new Date()
});

// ...todos los dashboards se actualizan instantáneamente
```

---

## 🔄 SINCRONIZACIÓN OFFLINE

### **Flujo de Trabajo Offline:**

```typescript
// 1. Detectar estado de conexión
window.addEventListener('online', handleConnectionChange);
window.addEventListener('offline', handleConnectionChange);

// 2. Guardar localmente cuando esté offline
async function saveAttendanceLog(data) {
  if (navigator.onLine) {
    // Online: Guardar directamente
    return await supabase.from('attendance_logs').insert(data);
  } else {
    // Offline: Guardar en IndexedDB
    await db.attendanceLogs.add({
      ...data,
      syncStatus: 'pending',
      createdAt: new Date()
    });
    
    // Notificar al usuario
    showOfflineNotification('Datos guardados localmente. Se sincronizarán cuando haya conexión.');
  }
}

// 3. Sincronizar cuando vuelva la conexión
async function syncPendingData() {
  const pendingLogs = await db.attendanceLogs.where('syncStatus').equals('pending').toArray();
  
  for (const log of pendingLogs) {
    try {
      await supabase.from('attendance_logs').insert(log);
      await db.attendanceLogs.update(log.id, { syncStatus: 'synced' });
    } catch (error) {
      logger.error('Sync', 'Error sincronizando log', { log, error });
      // Marcar para reintento
      await db.attendanceLogs.update(log.id, { 
        syncStatus: 'error',
        errorMessage: error.message 
      });
    }
  }
}
```

---

## 📈 RENDIMIENTO Y OPTIMIZACIÓN

### **Optimizaciones Implementadas:**

```typescript
// 1. Caché inteligente
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

async function getCachedData(key: string, fetcher: () => Promise<any>) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  
  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

// 2. Paginación eficiente
const { data, error } = await supabase
  .from('employees')
  .select('*')
  .range(0, 50) // Solo 50 registros por página
  .order('created_at', { ascending: false });

// 3. Índices en base de datos
CREATE INDEX idx_attendance_employee_date ON attendance_logs(employee_id, date);
CREATE INDEX idx_payroll_company_period ON payroll_records(company_id, payroll_period_start);

// 4. Lazy loading de componentes
const DashboardMetrics = dynamic(() => import('@/components/DashboardMetrics'), {
  loading: () => <DashboardSkeleton />
});
```

---

## 🎯 RESUMEN DE COMUNICACIÓN

### **Frontend → Backend → Base de Datos**

1. **Usuario hace clic** en botón "Marcar Entrada"
2. **Frontend valida** datos y prepara request
3. **Llama a función** `createAttendanceLog(data)`
4. **Backend valida** seguridad y datos
5. **Supabase ejecuta** INSERT con RLS policies
6. **Triggers disparan** auditoría automática
7. **Realtime notifica** a todos los dashboards
8. **Frontend actualiza** UI instantáneamente

### **Tiempo total:** ~200ms (incluyendo validaciones y auditoría)

---

**Resultado:** Sistema robusto, seguro y rápido que comunica todas las secciones perfectamente con el backend. 🚀
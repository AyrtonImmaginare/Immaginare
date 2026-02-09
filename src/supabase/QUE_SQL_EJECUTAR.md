# 📋 INSTRUCCIONES CLARAS - QUÉ SQL SUBIR A SUPABASE

## 🎯 PASO A PASO VISUAL

### **1. ACCEDER A SUPABASE**
```
🔗 URL: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
📧 Login: Usa tu cuenta de Supabase
```

### **2. ENTRAR AL SQL EDITOR**
```
📍 En el menú lateral izquierdo → "SQL Editor"
🖱️ Click en "New Query" o abre uno existente
```

### **3. EJECUTAR EL SQL COMPLETO**

**Opción A: TODO de una vez (RECOMENDADO)**
```sql
-- COPIA TODO ESTE ARCHIVO: src/supabase/complete_schema.sql
-- Tiene 704 líneas - asegúrate de copiar TODO
```

**Opción B: Por partes (si da error por tamaño)**

#### **PARTE 1: Tablas principales (líneas 1-400)**
```sql
-- 1. Authentication & User Management
-- 2. Company Management  
-- 3. Employee Management
-- 4. Attendance Management
-- 5. Absence and Leave Management
-- 6. Housing Management
-- 7. Payroll Management
-- 8. Incident Management
```

#### **PARTE 2: Políticas RLS (líneas 400-600)**
```sql
-- Row Level Security Policies
-- Estas protegen que cada empresa vea solo sus datos
```

#### **PARTE 3: Triggers y datos iniciales (líneas 600-704)**
```sql
-- Triggers for automatic timestamps
-- Initial data (admin user, default company)
```

---

## 📊 ¿QUÉ EXACTAMENTE SE CREARÁ?

### **TABLAS PRINCIPALES (20 tablas):**

| Tabla | Para qué sirve |
|-------|----------------|
| `user_profiles` | Perfiles de usuarios del sistema |
| `user_company_assignments` | Qué usuario pertenece a qué empresa |
| `companies` | Empresas que usan el sistema |
| `company_configs` | Configuración por empresa |
| `employees` | Trabajadores de cada empresa |
| `employee_documents` | Documentos de los trabajadores |
| `attendance_logs` | Registros de entrada/salida |
| `work_shifts` | Turnos de trabajo |
| `employee_shift_assignments` | Asignación de turnos |
| `absence_records` | Ausencias e inasistencias |
| `leave_requests` | Solicitudes de vacaciones |
| `company_housing_locations` | Alojamientos/viviendas |
| `housing_rooms` | Habitaciones dentro de alojamientos |
| `housing_assignments` | Trabajadores asignados a habitaciones |
| `advances` | Adelantos de sueldo |
| `payroll_records` | Nóminas y salarios |
| `payroll_items` | Detalles de cada nómina |
| `incidents` | Incidencias y problemas |
| `incident_comments` | Comentarios de seguimiento |
| `audit_logs` | Auditoría de todas las acciones |

### **FUNCIONES IMPORTANTES:**
- ✅ **Seguridad:** Cada empresa solo ve sus datos (RLS)
- ✅ **Auditoría:** Todo queda registrado quién hizo qué y cuándo
- ✅ **Multi-idioma:** Soporte para español, polaco, inglés
- ✅ **Multi-empresa:** Una instalación, muchas empresas
- ✅ **Offline:** Funciona sin internet y sincroniza después

---

## 🚨 ERRORES COMUNES Y SOLUCIONES

### **Error: "relation already exists"**
```
✅ Solución: Es normal, significa que las tablas ya existían
📝 Significa que el esquema ya fue ejecutado antes
```

### **Error: "permission denied"**
```
✅ Solución: Verifica que tienes rol de administrador en el proyecto
🔑 Ve a Settings → Team → Tu usuario → Role: Owner
```

### **Error: "syntax error"**
```
✅ Solución: Asegúrate de copiar TODO el archivo completo
📋 No copies solo una parte si no sabes donde termina
```

### **Error: "connection timeout"**
```
✅ Solución: El archivo es grande (704 líneas), espera 30-60 segundos
⏰ No cierres la ventana mientras se ejecuta
```

---

## ✅ VERIFICACIÓN RÁPIDA DESPUÉS DE EJECUTAR

### **Consulta para verificar que todo funcionó:**
```sql
-- Verificar tablas creadas
SELECT table_name, 
       CASE 
         WHEN table_name LIKE '%attendance%' THEN '📊 Asistencia'
         WHEN table_name LIKE '%employee%' THEN '👥 Empleados'
         WHEN table_name LIKE '%company%' THEN '🏢 Empresas'
         WHEN table_name LIKE '%payroll%' THEN '💰 Nóminas'
         WHEN table_name LIKE '%housing%' THEN '🏠 Alojamientos'
         WHEN table_name LIKE '%incident%' THEN '🚨 Incidencias'
         ELSE '📋 Otros'
       END as categoria
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

### **Resultado esperado:** ≈20 tablas creadas

---

## 🎯 RESUMEN FINAL

1. **✅ Ve a Supabase** → https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
2. **✅ Abre SQL Editor** → Menú lateral izquierdo
3. **✅ Copia TODO** → src/supabase/complete_schema.sql (704 líneas)
4. **✅ Ejecuta** → Click en "RUN" o Ctrl+Enter
5. **✅ Espera** → 30-60 segundos hasta que termine
6. **✅ Verifica** → Usa la consulta de arriba para confirmar

**¡LISTO!** 🎉 Tu sistema está configurado y listo para la presentación

---

## 📞 SI TIENES PROBLEMAS

**Error crítico:** Manda captura de pantalla del error exacto  
**Duda técnica:** Explica en qué paso te atoraste  
**No funciona:** Muestra qué consultaste y qué resultado dio  

**¡ÉXITO CON LA PRESENTACIÓN! 💪**
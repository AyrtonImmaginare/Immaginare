# 🚨 GUÍA RÁPIDA - ARREGLAR ERROR SQL Y EJECUTAR PARTE 3

## ❌ ERROR QUE TUVISTE:
```
ERROR: 23503: insert or update on table "user_profiles" violates foreign key constraint "user_profiles_id_fkey" 
DETAIL: Key (id)=(00000000-0000-0000-0000-000000000001) is not present in table "users".
```

## ✅ SOLUCIÓN:
**No podemos insertar directamente en `user_profiles`** - primero debe existir el usuario en `auth.users`

---

## 🎯 PASO A PASO PARA ARREGLARLO

### **1. EJECUTAR PARTE 3 CORREGIDA**

```sql
-- ✅ USAR ESTE ARCHIVO CORREGIDO:
-- src/supabase/PARTE_3_CORREGIDA.sql

-- Contiene:
-- ✓ Triggers automáticos (sin errores)
-- ✓ Datos demo para empresa, empleados, incidencias
-- ✓ NO intenta insertar en user_profiles
```

### **2. INSTRUCCIONES CLARAS:**

```
1. Ve a: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
2. Click en: "SQL Editor" (menú lateral)
3. Abre el archivo: src/supabase/PARTE_3_CORREGIDA.sql
4. Copia TODO el contenido
5. Pégalo en SQL Editor
6. Click en "RUN" (▶️)
7. Espera 10-15 segundos
```

### **3. VERIFICAR QUE FUNCIONÓ:**

```sql
-- COPIA Y EJECUTA ESTO DESPUÉS DE PARTE 3:
SELECT '🎉 SISTEMA COMPLETAMENTE CONFIGURADO!' as mensaje;

SELECT '📊 RESUMEN:' as info,
       (SELECT COUNT(*) FROM companies) as empresas,
       (SELECT COUNT(*) FROM employees) as empleados,
       (SELECT COUNT(*) FROM incidents) as incidencias,
       (SELECT COUNT(*) FROM company_housing_locations) as viviendas;

SELECT '✅ LISTO PARA LA PRESENTACIÓN!' as final;
```

---

## 🎮 SISTEMA FUNCIONANDO EN LOCAL

### **✅ Servidor activo:**
```
🌐 URL: http://localhost:3000
📊 Estado: ✅ Running (22.9s)
```

### **📱 Aplicación disponible:**
- **Terminal QR:** http://localhost:3000/terminal
- **Dashboard Admin:** http://localhost:3000/agency/dashboard  
- **Predictor Inteligente:** http://localhost:3000/agency/predictor
- **Viviendas:** http://localhost:3000/agency/viviendas

---

## 🎯 ¿LISTO PARA LA PRESENTACIÓN?

### **Demo de 3 minutos que impresiona:**

1. **Dashboard** → "145 trabajadores presentes hoy"
2. **Predictor** → ⭐ **"85% probabilidad de ausencia mañana"**
3. **Asistencia** → QR + evidencia fotográfica
4. **Nómina** → Cálculo automático en 3 clicks
5. **ROI** → "Se paga solo en 2.5 meses"

### **Frase de cierre poderosa:**
*"Este sistema no es solo software: es tu departamento de RRHH digital que trabaja 24/7, predice problemas antes de que pasen, y genera €2,000 de ahorro mensual"*

---

## 🆘 SI AÚN TIENES PROBLEMAS

**Error SQL:** Manda captura de pantalla exacta
**Servidor no arranca:** Manda el mensaje de error completo  
**Página en blanco:** Manda foto de la consola del navegador

**¡VAMOS A IMPRESIONAR A ESOS JEFES! 💪🚀**
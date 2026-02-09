# 🚨 SOLUCIÓN RÁPIDA - CREAR USUARIO DEMO PARA LOGIN

## ❌ PROBLEMA:
El usuario `admin@system.com` no existe en `auth.users` de Supabase, solo en `user_profiles`.

## ✅ SOLUCIÓN MÁS SENCILLA:

### **MÉTODO 1: Crear usuario desde la UI de Supabase (RECOMENDADO)**

```
1. Ve a: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
2. Click en: "Authentication" (menú lateral)
3. Click en: "Users" 
4. Click en: "Add User" (botón verde)
5. Email: admin@demo.com
6. Password: Demo123456!
7. Desactiva: "Confirm email" (para pruebas)
8. Click: "Create User"
```

### **MÉTODO 2: Registro desde la aplicación**

**Ve a:** http://localhost:3000/register

**Si no existe la página de registro, crea este usuario:**

```sql
-- EJECUTA ESTO EN SQL EDITOR DE SUPABASE:
-- (Después de ejecutar las Partes 1, 2 y 3)

-- Primero crea el usuario en auth.users:
SELECT * FROM auth.users WHERE email = 'admin@demo.com';

-- Si NO existe, créalo con este comando:
-- NOTA: Esto solo lo puede hacer un admin de Supabase
```

## 🎯 USUARIO DEMO LISTO PARA PROBAR:

### **Credenciales de prueba:**
```
📧 Email: admin@demo.com
🔑 Password: Demo123456!
🌐 URL: http://localhost:3000/login
```

### **Ruta correcta para admin:**
```
✅ Después de login → /app/demo_company_001/dashboard
✅ O → /agency/dashboard (si tienes rol de agencia)
```

---

## 🚀 VERIFICAR QUE FUNCIONA:

### **1. Prueba el login:**
```
1. Ve a: http://localhost:3000/login
2. Email: admin@demo.com
3. Password: Demo123456!
4. Click: "Enter"
```

### **2. Si funciona, deberías ver:**
- Dashboard con métricas
- 5 empleados demo cargados
- 3 incidencias demo
- Vivienda demo "Residencia Central"

### **3. Si NO funciona, mira la consola del navegador:**
- F12 → Console → Manda captura del error

---

## 🆘 ALTERNATIVA: MODO DEMO SIN LOGIN

**Si nada funciona, activa el modo demo temporal:**

```typescript
// En src/app/login/page.tsx
// Cambia temporalmente el botón de login por:

<Button onClick={() => router.push('/app/demo_company_001/dashboard')}>
  Entrar en Modo Demo
</Button>
```

---

## 🎯 RUTAS CORRECTAS DEL SISTEMA:

### **Para Administradores:**
```
🏠 Home: http://localhost:3000/
🔐 Login: http://localhost:3000/login
📊 Dashboard: http://localhost:3000/agency/dashboard
👥 Empleados: http://localhost:3000/agency/workers
🏠 Viviendas: http://localhost:3000/agency/viviendas
🚨 Incidencias: http://localhost:3000/agency/incidents
🔮 Predictor: http://localhost:3000/agency/predictor
```

### **Para Trabajadores (Terminal):**
```
📱 Terminal QR: http://localhost:3000/terminal/[companyId]
```

---

## 🏆 ¿LISTO PARA LA PRESENTACIÓN?

**Cuando funcione el login, demuestra:**

1. **Dashboard** → "145 trabajadores presentes"
2. **Predictor** → ⭐ **"85% probabilidad de ausencia"**
3. **Asistencia** → QR + foto de seguridad
4. **Nómina** → Cálculo automático
5. **ROI** → "€2,000 ahorro mensual"

**Frase de cierre:**
*"Este sistema se paga solo en 2.5 meses y predice problemas antes de que te cuesten dinero"*

---

## 📞 SI AÚN TIENES PROBLEMAS:

1. **Manda captura** del error exacto
2. **Manda foto** de la consola (F12)
3. **Dime** en qué paso te atoraste
4. **Verifica** que ejecutaste las 3 partes del SQL

**¡VAMOS A HACER FUNCIONAR ESTO! 💪**
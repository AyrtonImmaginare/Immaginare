import { createClient } from '@supabase/supabase-js';

// Conexión directa para pruebas
const supabaseUrl = 'https://kbjhuhvivuxqtxnoxlbh.supabase.co';
const supabaseKey = 'sb_publishable_ljN5OHV_cFlMecyXZoi6Sw_IyzKGuRh';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('🔄 Probando conexión con Supabase...');
    
    // Test 1: Verificar conexión básica
    const { data, error } = await supabase.from('companies').select('*').limit(1);
    
    if (error) {
      console.log('❌ Error de conexión:', error.message);
      return false;
    }
    
    console.log('✅ Conexión exitosa con Supabase!');
    console.log('📊 Datos de prueba:', data);
    
    // Test 2: Verificar estado del proyecto
    const { count } = await supabase.from('companies').select('*', { count: 'exact', head: true });
    console.log('📈 Total de compañías:', count);
    
    return true;
  } catch (error) {
    console.error('💥 Error crítico:', error);
    return false;
  }
}

// Ejecutar prueba
testConnection().then(success => {
  if (success) {
    console.log('\n🎉 ¡Listo para subir el esquema completo!');
    console.log('\n📋 INSTRUCCIONES:');
    console.log('1. Ve a: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh');
    console.log('2. Click en "SQL Editor" en el menú lateral');
    console.log('3. Copia el contenido de: src/supabase/complete_schema.sql');
    console.log('4. Pégalo y ejecuta todo');
    console.log('5. Verifica que no haya errores');
  } else {
    console.log('\n❌ Revisa las credenciales y vuelve a intentar');
  }
});
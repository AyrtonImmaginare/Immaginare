import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger";
import { performSecurityCheck } from "./security";

// Variables de entorno
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Cliente de Supabase
let supabase: SupabaseClient | null = null;

/**
 * Verifica si Supabase está habilitado
 */
export function isSupabaseEnabled(): boolean {
  return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Obtiene el cliente de Supabase
 */
export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseEnabled()) {
    throw new Error("Supabase no está configurado. Verifique las variables de entorno NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  if (!supabase) {
    try {
      // Validar URLs y claves para seguridad
      const urlCheck = performSecurityCheck(SUPABASE_URL, 'Supabase URL');
      const keyCheck = performSecurityCheck(SUPABASE_ANON_KEY, 'Supabase Anon Key');

      if (!urlCheck.passed) {
        logger.error('SupabaseClient', 'URL de Supabase no pasó verificación de seguridad', { violations: urlCheck.violations });
        throw new Error('URL de Supabase no segura');
      }

      if (!keyCheck.passed) {
        logger.error('SupabaseClient', 'Clave de Supabase no pasó verificación de seguridad', { violations: keyCheck.violations });
        throw new Error('Clave de Supabase no segura');
      }

      // Validar formato de URL
      try {
        new URL(SUPABASE_URL);
      } catch (urlError) {
        logger.error('SupabaseClient', 'Formato de URL de Supabase inválido', { url: SUPABASE_URL });
        throw new Error('Formato de URL de Supabase inválido');
      }

      // Validar longitud de clave
      if (SUPABASE_ANON_KEY.length < 10) {
        logger.error('SupabaseClient', 'Clave de Supabase demasiado corta', { keyLength: SUPABASE_ANON_KEY.length });
        throw new Error('Clave de Supabase demasiado corta');
      }

      supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
        db: {
          schema: 'public',
        },
        global: {
          headers: {
            'X-Client': 'mi-vida-app',
          },
        },
      });

      logger.info('SupabaseClient', 'Cliente de Supabase inicializado correctamente');
    } catch (error) {
      logger.error('SupabaseClient', 'Error inicializando cliente de Supabase', { error: (error as Error).message });
      throw error;
    }
  }

  return supabase;
}

/**
 * Obtiene el estado de sesión actual
 */
export async function getCurrentSession() {
  if (!isSupabaseEnabled()) {
    return null;
  }

  try {
    const supabase = getSupabaseClient();
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      logger.warn('SupabaseClient', 'Error obteniendo sesión actual', { error: error.message });
      return null;
    }

    return session;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción obteniendo sesión actual', { error: (error as Error).message });
    return null;
  }
}

/**
 * Obtiene el usuario actual
 */
export async function getCurrentUser() {
  if (!isSupabaseEnabled()) {
    return null;
  }

  try {
    const supabase = getSupabaseClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      logger.warn('SupabaseClient', 'Error obteniendo usuario actual', { error: error.message });
      return null;
    }

    return user;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción obteniendo usuario actual', { error: (error as Error).message });
    return null;
  }
}

/**
 * Cierra la sesión actual
 */
export async function signOut() {
  if (!isSupabaseEnabled()) {
    // Limpiar cualquier dato de sesión en localStorage si Supabase está deshabilitado
    try {
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem('current_user');
      logger.info('SupabaseClient', 'Sesión limpiada en localStorage');
    } catch (error) {
      logger.error('SupabaseClient', 'Error limpiando sesión en localStorage', { error: (error as Error).message });
    }
    return;
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      logger.error('SupabaseClient', 'Error cerrando sesión', { error: error.message });
      throw error;
    }

    logger.info('SupabaseClient', 'Sesión cerrada exitosamente');
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción cerrando sesión', { error: (error as Error).message });
    throw error;
  }
}

/**
 * Inicia sesión con credenciales
 */
export async function signInWithEmailAndPassword(email: string, password: string) {
  if (!isSupabaseEnabled()) {
    throw new Error("Supabase no está habilitado");
  }

  // Validar entradas para seguridad
  const emailCheck = performSecurityCheck(email, 'Email de inicio de sesión');
  const passwordCheck = performSecurityCheck(password, 'Contraseña de inicio de sesión');

  if (!emailCheck.passed) {
    logger.warn('SupabaseClient', 'Email no pasó verificación de seguridad', { violations: emailCheck.violations });
    throw new Error('Email no válido');
  }

  if (!passwordCheck.passed) {
    logger.warn('SupabaseClient', 'Contraseña no pasó verificación de seguridad', { violations: passwordCheck.violations });
    throw new Error('Contraseña no válida');
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      logger.warn('SupabaseClient', 'Error iniciando sesión', { 
        email: email.substring(0, 3) + '***', 
        error: error.message 
      });
      throw error;
    }

    logger.info('SupabaseClient', 'Inicio de sesión exitoso', { userId: data.user?.id });
    return data;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción iniciando sesión', { 
      email: email.substring(0, 3) + '***', 
      error: (error as Error).message 
    });
    throw error;
  }
}

/**
 * Registra un nuevo usuario
 */
export async function signUpWithEmailAndPassword(email: string, password: string) {
  if (!isSupabaseEnabled()) {
    throw new Error("Supabase no está habilitado");
  }

  // Validar entradas para seguridad
  const emailCheck = performSecurityCheck(email, 'Email de registro');
  const passwordCheck = performSecurityCheck(password, 'Contraseña de registro');

  if (!emailCheck.passed) {
    logger.warn('SupabaseClient', 'Email de registro no pasó verificación de seguridad', { violations: emailCheck.violations });
    throw new Error('Email de registro no válido');
  }

  if (!passwordCheck.passed) {
    logger.warn('SupabaseClient', 'Contraseña de registro no pasó verificación de seguridad', { violations: passwordCheck.violations });
    throw new Error('Contraseña de registro no válida');
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      logger.error('SupabaseClient', 'Error registrando usuario', { 
        email: email.substring(0, 3) + '***', 
        error: error.message 
      });
      throw error;
    }

    logger.info('SupabaseClient', 'Usuario registrado exitosamente', { userId: data.user?.id });
    return data;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción registrando usuario', { 
      email: email.substring(0, 3) + '***', 
      error: (error as Error).message 
    });
    throw error;
  }
}

/**
 * Obtiene el ID de la compañía del usuario actual
 */
export async function getCurrentUserCompanyId(): Promise<string | null> {
  if (!isSupabaseEnabled()) {
    // En modo offline, intentar obtener de localStorage
    try {
      const userData = localStorage.getItem('current_user');
      if (userData) {
        const user = JSON.parse(userData);
        return user.company_id || null;
      }
      return null;
    } catch (error) {
      logger.error('SupabaseClient', 'Error obteniendo compañía del usuario en modo offline', { error: (error as Error).message });
      return null;
    }
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      logger.info('SupabaseClient', 'Usuario no autenticado');
      return null;
    }

    // El ID de la compañía debería estar en los metadatos del usuario
    const companyId = user.user_metadata?.company_id;
    
    if (!companyId) {
      const profile = await getCurrentUserProfile();
      const role = profile?.role;
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('user_company_assignments')
          .select('company_id')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .limit(1)
          .maybeSingle();
        if (!error && data?.company_id) {
          logger.info('SupabaseClient', 'Usando compañía asignada por defecto', { userId: user.id, companyId: data.company_id });
          return data.company_id as string;
        }
      } catch (e) {
        logger.warn('SupabaseClient', 'Error obteniendo compañía asignada', { error: (e as Error).message });
      }
      logger.warn('SupabaseClient', 'Usuario no tiene compañía asignada', { userId: user.id });
      return null;
    }

    // Validar el ID de la compañía para seguridad
    const companyCheck = performSecurityCheck(companyId, 'ID de compañía del usuario');
    if (!companyCheck.passed) {
      logger.error('SupabaseClient', 'ID de compañía no pasó verificación de seguridad', { 
        companyId, 
        violations: companyCheck.violations 
      });
      return null;
    }

    logger.debug('SupabaseClient', 'ID de compañía obtenido', { userId: user.id, companyId });
    return companyId;
  } catch (error) {
    logger.error('SupabaseClient', 'Error obteniendo ID de compañía del usuario', { error: (error as Error).message });
    return null;
  }
}

/**
 * Actualiza los metadatos del usuario
 */
export async function updateUserMetadata(metadata: { company_id?: string; [key: string]: any }) {
  if (!isSupabaseEnabled()) {
    // En modo offline, guardar en localStorage
    try {
      const userData = localStorage.getItem('current_user');
      if (userData) {
        const user = JSON.parse(userData);
        const updatedUser = { ...user, user_metadata: { ...user.user_metadata, ...metadata } };
        localStorage.setItem('current_user', JSON.stringify(updatedUser));
        logger.info('SupabaseClient', 'Metadatos de usuario actualizados en localStorage', { metadata });
      }
      return { user: { user_metadata: metadata } };
    } catch (error) {
      logger.error('SupabaseClient', 'Error actualizando metadatos en localStorage', { error: (error as Error).message });
      throw error;
    }
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.updateUser({
      data: metadata,
    });

    if (error) {
      logger.error('SupabaseClient', 'Error actualizando metadatos del usuario', { error: error.message });
      throw error;
    }

    logger.info('SupabaseClient', 'Metadatos de usuario actualizados', { userId: data.user?.id, metadata });
    return data;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción actualizando metadatos del usuario', { error: (error as Error).message });
    throw error;
  }
}

export async function getCurrentUserProfile(): Promise<{ id: string; role: string; is_active: boolean } | null> {
  if (!isSupabaseEnabled()) {
    try {
      const userData = localStorage.getItem('current_user');
      if (!userData) return null;
      const user = JSON.parse(userData);
      return { id: user.id, role: user.role ?? 'user', is_active: user.is_active ?? true };
    } catch (error) {
      logger.error('SupabaseClient', 'Error obteniendo perfil en modo offline', { error: (error as Error).message });
      return null;
    }
  }

  try {
    const user = await getCurrentUser();
    if (!user) return null;
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id, role, is_active')
      .eq('id', user.id)
      .maybeSingle();
    if (error) {
      logger.warn('SupabaseClient', 'Error obteniendo perfil de usuario', { error: error.message });
      return null;
    }
    return data ?? null;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción obteniendo perfil de usuario', { error: (error as Error).message });
    return null;
  }
}

export async function getUserCompanyRole(companyId: string): Promise<'admin' | 'manager' | 'viewer' | null> {
  if (!isSupabaseEnabled()) {
    return 'admin';
  }

  try {
    const user = await getCurrentUser();
    if (!user) return null;
    const profile = await getCurrentUserProfile();
    if (profile?.role === 'super_admin') return 'admin';
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('user_company_assignments')
      .select('role')
      .eq('user_id', user.id)
      .eq('company_id', companyId)
      .eq('is_active', true)
      .single();
    if (error) {
      logger.warn('SupabaseClient', 'Error obteniendo rol de compañía', { error: error.message });
      return null;
    }
    return (data?.role as 'admin' | 'manager' | 'viewer') ?? null;
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción obteniendo rol de compañía', { error: (error as Error).message });
    return null;
  }
}

export async function isAdminForCompany(companyId: string): Promise<boolean> {
  const role = await getUserCompanyRole(companyId);
  return role === 'admin' || role === 'manager';
}

export async function isWorkerForCompany(companyId: string): Promise<boolean> {
  if (!isSupabaseEnabled()) {
    return true;
  }
  const role = await getUserCompanyRole(companyId);
  if (role) return true;
  const currentCompanyId = await getCurrentUserCompanyId();
  return currentCompanyId === companyId;
}

/**
 * Verifica si el usuario tiene permisos para una compañía específica
 */
export async function hasCompanyAccess(companyId: string): Promise<boolean> {
  if (!isSupabaseEnabled()) {
    // En modo offline, permitir acceso si hay alguna forma de validación
    return true; // Simplificación para modo offline
  }

  try {
    const role = await getUserCompanyRole(companyId);
    const currentUserCompanyId = await getCurrentUserCompanyId();
    const hasAccess = Boolean(role) || currentUserCompanyId === companyId;
    
    logger.debug('SupabaseClient', 'Verificación de acceso a compañía', { 
      userId: (await getCurrentUser())?.id, 
      requestedCompanyId: companyId, 
      currentUserCompanyId, 
      hasAccess 
    });
    
    return hasAccess;
  } catch (error) {
    logger.error('SupabaseClient', 'Error verificando acceso a compañía', { 
      companyId, 
      error: (error as Error).message 
    });
    return false;
  }
}

export async function setCurrentCompanyContext(companyId: string | null): Promise<void> {
  if (!isSupabaseEnabled()) return;
  if (!companyId) return;
  try {
    const supabase = getSupabaseClient();
    await supabase.rpc('set_current_company', { company_id: companyId });
  } catch (error) {
    logger.warn('SupabaseClient', 'No se pudo establecer contexto de compañía', { error: (error as Error).message });
  }
}

/**
 * Reinicia la contraseña
 */
export async function resetPassword(email: string) {
  if (!isSupabaseEnabled()) {
    throw new Error("Supabase no está habilitado");
  }

  const emailCheck = performSecurityCheck(email, 'Email de restablecimiento de contraseña');
  if (!emailCheck.passed) {
    logger.warn('SupabaseClient', 'Email de restablecimiento no pasó verificación de seguridad', { violations: emailCheck.violations });
    throw new Error('Email no válido');
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      logger.error('SupabaseClient', 'Error solicitando restablecimiento de contraseña', { 
        email: email.substring(0, 3) + '***', 
        error: error.message 
      });
      throw error;
    }

    logger.info('SupabaseClient', 'Solicitud de restablecimiento de contraseña enviada', { email: email.substring(0, 3) + '...' });
  } catch (error) {
    logger.error('SupabaseClient', 'Excepción solicitando restablecimiento de contraseña', { 
      email: email.substring(0, 3) + '***', 
      error: (error as Error).message 
    });
    throw error;
  }
}

/**
 * Verifica si una sesión es válida
 */
export async function isSessionValid(): Promise<boolean> {
  if (!isSupabaseEnabled()) {
    // En modo offline, considerar sesión válida si hay datos de usuario
    try {
      const userData = localStorage.getItem('current_user');
      return !!userData;
    } catch {
      return false;
    }
  }

  try {
    const session = await getCurrentSession();
    if (!session) {
      logger.info('SupabaseClient', 'No hay sesión activa');
      return false;
    }

    // Verificar si la sesión ha expirado
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at || 0;
    
    if (expiresAt < now) {
      logger.info('SupabaseClient', 'Sesión ha expirado');
      return false;
    }

    logger.debug('SupabaseClient', 'Sesión válida', { 
      userId: session.user?.id, 
      expiresAt, 
      expiresIn: expiresAt - now 
    });
    
    return true;
  } catch (error) {
    logger.error('SupabaseClient', 'Error verificando validez de sesión', { error: (error as Error).message });
    return false;
  }
}

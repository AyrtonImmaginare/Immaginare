import { getSupabaseClient, isSupabaseEnabled } from './supabaseClient';
import { Company, HousingLocation, Employee } from './data';

// --- Interfaces ---

export type IncidentType = 'voivodeship' | 'payment' | 'personal' | 'medical' | 'other';
export type IncidentPriority = 'low' | 'medium' | 'high';
export type IncidentStatus = 'open' | 'in_progress' | 'resolved';

export type RecruitmentStatus = 'pending' | 'in_process' | 'ready' | 'cancelled';

export type Comment = {
  id: string;
  author: string;
  content: string;
  created_at: string;
  role: 'admin' | 'worker' | 'system';
};

export type Incident = {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  priority: IncidentPriority;
  status: IncidentStatus;
  company_id?: string;
  housing_id?: string;
  employee_id?: string;
  assigned_to?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  comments?: Comment[];
  // Joined fields
  company?: { name: string };
  housing?: { name: string };
  employee?: { name: string };
};

export type Recruitment = {
  id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  passport_number: string;
  highschool_graduation_date: string;
  poland_entry_date: string;
  program_position: string;
  passport_photo_url?: string;
  highschool_diploma_url?: string;
  status: RecruitmentStatus;
  created_at: string;
  updated_at: string;
  company_id?: string;
};

export type Apartment = HousingLocation & {
  total_capacity: number;
  map_link?: string;
  status: 'available' | 'full';
  rooms?: Room[];
  assignments?: HousingAssignment[];
  company?: { name: string };
};

export type RoomType = 'single' | 'double' | 'shared';

export type Room = {
  id: string;
  housing_id: string;
  room_number: string;
  type: RoomType;
  capacity: number; // Number of beds
  created_at: string;
  occupants?: { id: string; name: string }[];
};

export type HousingAssignment = {
  id: string;
  employee_id: string;
  housing_id: string;
  room_id?: string;
  start_date: string;
  end_date?: string;
  created_at: string;
  employee?: { name: string; company_id: string };
  housing?: { name: string; company_id: string };
};

export type DashboardMetrics = {
  totalWorkers: number;
  presentToday: number;
  absentToday: number;
  totalHoursToday: number;
  totalHoursWeek: number;
  totalHoursMonth: number;
  companies: {
    companyId: string;
    companyName: string;
    totalWorkers: number;
    presentToday: number;
    absentToday: number;
    hoursToday: number;
    hoursWeek: number;
    hoursMonth: number;
    status?: AgencyProjectStatus;
    description?: string;
  }[];
};

// --- Fetch Functions ---

export async function getCompanies(): Promise<{id: string; name: string}[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('companies')
    .select('id, name')
    .order('name');
    
  if (error) {
    console.error('Error fetching companies:', error);
    return [];
  }
  
  return data || [];
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = getSupabaseClient();
  
  try {
    // Get all companies with error handling
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('id, name')
      .order('name');
    
    if (companiesError) {
      console.error('Error fetching companies:', companiesError);
      return {
        totalWorkers: 0,
        presentToday: 0,
        absentToday: 0,
        totalHoursToday: 0,
        totalHoursWeek: 0,
        totalHoursMonth: 0,
        companies: [],
      };
    }

    if (!companies || companies.length === 0) {
      return {
        totalWorkers: 0,
        presentToday: 0,
        absentToday: 0,
        totalHoursToday: 0,
        totalHoursWeek: 0,
        totalHoursMonth: 0,
        companies: [],
      };
    }

    const metrics: DashboardMetrics = {
      totalWorkers: 0,
      presentToday: 0,
      absentToday: 0,
      totalHoursToday: 0,
      totalHoursWeek: 0,
      totalHoursMonth: 0,
      companies: [],
    };

    // Calculate date ranges
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Calculate metrics for each company
    for (const company of companies) {
      const companyId = company.id;
      
      const project = company.agency_projects?.[0] || {};
      const status = project.status || 'activo';
      const description = project.description;

      try {
        // Get total workers for this company
        const { count: totalWorkers, error: workersError } = await supabase
          .from('employees')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', companyId);

        if (workersError) {
          console.error(`Error counting workers for company ${companyId}:`, workersError);
          continue;
        }

        // Get attendance logs for different time periods
        const { data: todayLogs, error: todayError } = await supabase
          .from('attendance_logs')
          .select('employee_id, type, timestamp')
          .eq('company_id', companyId)
          .gte('timestamp', startOfDay.toISOString());

        const { data: weekLogs, error: weekError } = await supabase
          .from('attendance_logs')
          .select('employee_id, type, timestamp')
          .eq('company_id', companyId)
          .gte('timestamp', startOfWeek.toISOString());

        const { data: monthLogs, error: monthError } = await supabase
          .from('attendance_logs')
          .select('employee_id, type, timestamp')
          .eq('company_id', companyId)
          .gte('timestamp', startOfMonth.toISOString());

        if (todayError) console.error(`Error fetching today logs for company ${companyId}:`, todayError);
        if (weekError) console.error(`Error fetching week logs for company ${companyId}:`, weekError);
        if (monthError) console.error(`Error fetching month logs for company ${companyId}:`, monthError);

        // Calculate today's metrics
        const todayResult = calculateAttendanceMetrics(todayLogs || []);
        const weekResult = calculateAttendanceMetrics(weekLogs || []);
        const monthResult = calculateAttendanceMetrics(monthLogs || []);

        const presentToday = todayResult.presentCount;
        const absentToday = (totalWorkers || 0) - presentToday;

        metrics.totalWorkers += totalWorkers || 0;
        metrics.presentToday += presentToday;
        metrics.absentToday += absentToday;
        metrics.totalHoursToday += todayResult.totalHours;
        metrics.totalHoursWeek += weekResult.totalHours;
        metrics.totalHoursMonth += monthResult.totalHours;

        metrics.companies.push({
          companyId,
          companyName: company.name,
          totalWorkers: totalWorkers || 0,
          presentToday,
          absentToday,
          hoursToday: todayResult.totalHours,
          hoursWeek: weekResult.totalHours,
          hoursMonth: monthResult.totalHours,
          status,
          description,
        });
      } catch (error) {
        console.error(`Error processing metrics for company ${companyId}:`, error);
        // Continue with next company
      }
    }

    return metrics;
  } catch (error) {
    console.error('Error in getDashboardMetrics:', error);
    return {
      totalWorkers: 0,
      presentToday: 0,
      absentToday: 0,
      totalHoursToday: 0,
      totalHoursWeek: 0,
      totalHoursMonth: 0,
      companies: [],
    };
  }
}

// Helper function to calculate attendance metrics from logs
function calculateAttendanceMetrics(logs: any[]): { presentCount: number; totalHours: number } {
  const employeeLogs = new Map<string, { in?: string; out?: string }>();
  
  logs.forEach(log => {
    if (!employeeLogs.has(log.employee_id)) {
      employeeLogs.set(log.employee_id, {});
    }
    const logs = employeeLogs.get(log.employee_id)!;
    if (log.type === 'IN') {
      logs.in = log.timestamp;
    } else if (log.type === 'OUT') {
      logs.out = log.timestamp;
    }
  });

  let presentCount = 0;
  let totalHours = 0;

  employeeLogs.forEach((logs, employeeId) => {
    if (logs.in) {
      presentCount++;
      
      if (logs.out) {
        const inTime = new Date(logs.in).getTime();
        const outTime = new Date(logs.out).getTime();
        const hours = (outTime - inTime) / (1000 * 60 * 60);
        totalHours += hours;
      }
    }
  });

  return { presentCount, totalHours };
}

export async function getIncidents(): Promise<Incident[]> {
  const supabase = getSupabaseClient();
  
  const { data, error } = await supabase
    .from('incidents')
    .select(`
      *,
      company:companies(name),
      housing:housing_locations(name),
      employee:employees(first_name,last_name)
    `)
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error fetching incidents:', error);
    return [];
  }

  if (!data || data.length === 0) return [];
  const normalized = data.map((incident: any) => {
    const emp = incident.employee;
    const name = emp ? [emp.first_name, emp.last_name].filter(Boolean).join(' ').trim() : '';
    return {
      ...incident,
      employee: name ? { name } : incident.employee,
    };
  });
  return normalized as Incident[];
}

export async function createIncident(input: {
  title: string;
  description: string;
  type: IncidentType;
  priority: IncidentPriority;
  companyId?: string;
  housingId?: string;
  employeeId?: string;
  assignedTo?: string;
  createdBy?: string;
}): Promise<Incident> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        title: input.title,
        description: input.description,
        type: input.type,
        priority: input.priority,
        status: 'open' as const,
        company_id: input.companyId ?? null,
        housing_id: input.housingId ?? null,
        employee_id: input.employeeId ?? null,
        assigned_to: input.assignedTo ?? null,
        created_by: input.createdBy ?? null,
        created_at: now,
        updated_at: now,
      };

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('incidents')
        .insert(payload)
        .select(`
          *,
          company:companies(name),
          housing:housing_locations(name),
          employee:employees(first_name,last_name)
        `)
        .single();

      if (error) {
        console.error('Error creating incident:', error);
        throw error;
      }

      const normalized = {
        ...data,
        employee: data.employee ? { 
          name: [data.employee.first_name, data.employee.last_name].filter(Boolean).join(' ').trim() 
        } : undefined,
      };

      return normalized as Incident;
    } catch (error) {
      console.error('Error in createIncident:', error);
      throw error;
    }
  } else {
    throw new Error('Incident management requires Supabase');
  }
}

export async function updateIncidentStatus(
  id: string,
  updates: {
    status?: IncidentStatus;
    priority?: IncidentPriority;
    assignedTo?: string | null;
  }
): Promise<Incident | null> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        status: updates.status,
        priority: updates.priority,
        assigned_to: updates.assignedTo,
        updated_at: now,
      };

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key as keyof typeof payload] === undefined) {
          delete payload[key as keyof typeof payload];
        }
      });

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('incidents')
        .update(payload)
        .eq('id', id)
        .select(`
          *,
          company:companies(name),
          housing:housing_locations(name),
          employee:employees(first_name,last_name)
        `)
        .single();

      if (error) {
        console.error('Error updating incident:', error);
        return null;
      }

      const normalized = {
        ...data,
        employee: data.employee ? { 
          name: [data.employee.first_name, data.employee.last_name].filter(Boolean).join(' ').trim() 
        } : undefined,
      };

      return normalized as Incident;
    } catch (error) {
      console.error('Error in updateIncidentStatus:', error);
      return null;
    }
  } else {
    return null;
  }
}

// --- Recruitment Management Functions ---

export async function getRecruitmentCandidates(): Promise<Recruitment[]> {
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('recruitment')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching recruitment candidates:', error);
        return [];
      }

      if (!Array.isArray(data)) {
        console.warn('Recruitment data is not an array', { data });
        return [];
      }

      return data.map((candidate: any) => ({
        id: candidate.id,
        first_name: candidate.first_name,
        last_name: candidate.last_name,
        birth_date: candidate.birth_date,
        passport_number: candidate.passport_number,
        highschool_graduation_date: candidate.highschool_graduation_date,
        poland_entry_date: candidate.poland_entry_date,
        program_position: candidate.program_position,
        passport_photo_url: candidate.passport_photo_url,
        highschool_diploma_url: candidate.highschool_diploma_url,
        status: candidate.status as RecruitmentStatus,
        created_at: candidate.created_at,
        updated_at: candidate.updated_at,
        company_id: candidate.company_id,
      }));
    } catch (error) {
      console.error('Error in getRecruitmentCandidates:', error);
      return [];
    }
  } else {
    return [];
  }
}

export async function createRecruitmentCandidate(input: {
  first_name: string;
  last_name: string;
  birth_date: string;
  passport_number: string;
  highschool_graduation_date: string;
  poland_entry_date: string;
  program_position: string;
  passport_photo_url?: string;
  highschool_diploma_url?: string;
  company_id?: string;
}): Promise<Recruitment> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    
    // Get current company ID if not provided
    let companyId = input.company_id;
    if (!companyId) {
      try {
        const { getCurrentUserCompanyId, setCurrentCompanyContext } = await import('@/lib/supabaseClient');
        companyId = await getCurrentUserCompanyId();
        await setCurrentCompanyContext(companyId ?? null);
      } catch (error) {
        console.error('Error getting current company ID:', error);
      }
    }
    
    const payload = {
      first_name: input.first_name,
      last_name: input.last_name,
      birth_date: input.birth_date,
      passport_number: input.passport_number,
      highschool_graduation_date: input.highschool_graduation_date,
      poland_entry_date: input.poland_entry_date,
      program_position: input.program_position,
      passport_photo_url: input.passport_photo_url ?? null,
      highschool_diploma_url: input.highschool_diploma_url ?? null,
      status: 'pending' as const,
      created_at: now,
      updated_at: now,
      company_id: companyId,
    };

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('recruitment')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error('Error creating recruitment candidate:', error);
      throw error;
    }

    return {
      id: data.id,
      first_name: data.first_name,
      last_name: data.last_name,
      birth_date: data.birth_date,
      passport_number: data.passport_number,
      highschool_graduation_date: data.highschool_graduation_date,
      poland_entry_date: data.poland_entry_date,
      program_position: data.program_position,
      passport_photo_url: data.passport_photo_url,
      highschool_diploma_url: data.highschool_diploma_url,
      status: data.status as RecruitmentStatus,
      created_at: data.created_at,
      updated_at: data.updated_at,
      company_id: data.company_id,
    };
  } else {
    throw new Error('Recruitment management requires Supabase');
  }
}

export async function updateRecruitmentStatus(
  id: string,
  status: RecruitmentStatus
): Promise<Recruitment | null> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('recruitment')
      .update({
        status,
        updated_at: now,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating recruitment status:', error);
      return null;
    }

    return {
      id: data.id,
      first_name: data.first_name,
      last_name: data.last_name,
      birth_date: data.birth_date,
      passport_number: data.passport_number,
      highschool_graduation_date: data.highschool_graduation_date,
      poland_entry_date: data.poland_entry_date,
      program_position: data.program_position,
      passport_photo_url: data.passport_photo_url,
      highschool_diploma_url: data.highschool_diploma_url,
      status: data.status as RecruitmentStatus,
      created_at: data.created_at,
      updated_at: data.updated_at,
      company_id: data.company_id,
    };
  } else {
    return null;
  }
}

export async function uploadRecruitmentFile(
  file: File,
  bucket: 'passports' | 'highschool_diplomas',
  candidateId: string
): Promise<string> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseClient();
    const fileName = `${candidateId}-${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (error) {
      console.error(`Error uploading ${bucket} file:`, error);
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return publicUrl;
  } else {
    throw new Error('File upload requires Supabase');
  }
}

export async function addIncidentComment(
  incidentId: string,
  comment: {
    author: string;
    content: string;
    role: 'admin' | 'worker' | 'system';
  }
): Promise<boolean> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        incident_id: incidentId,
        author: comment.author,
        content: comment.content,
        role: comment.role,
        created_at: now,
      };

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('incident_comments')
        .insert(payload);

      if (error) {
        console.error('Error adding incident comment:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in addIncidentComment:', error);
      return false;
    }
  } else {
    return false;
  }
}

export async function getIncidentComments(incidentId: string): Promise<Comment[]> {
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('incident_comments')
        .select('*')
        .eq('incident_id', incidentId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching incident comments:', error);
        return [];
      }

      if (!Array.isArray(data)) {
        console.warn('Incident comments data is not an array', { data });
        return [];
      }

      return data.map((comment: any) => ({
        id: comment.id,
        author: comment.author,
        content: comment.content,
        created_at: comment.created_at,
        role: comment.role,
      }));
    } catch (error) {
      console.error('Error in getIncidentComments:', error);
      return [];
    }
  } else {
    return [];
  }
}

export async function getApartments(): Promise<Apartment[]> {
  const supabase = getSupabaseClient();
  
  const { data, error } = await supabase
    .from('housing_locations')
    .select(`
      *,
      company:companies(name),
      rooms:housing_rooms(
        *,
        occupants:room_occupants(
          *,
          employee:employees(first_name, last_name)
        )
      )
    `)
    .order('name');

  if (error) {
    console.error('Error fetching apartments:', error);
    return [];
  }

  if (!data || data.length === 0) return [];

  // Normalize data structure
  const apartments = data.map((apt: any) => ({
    ...apt,
    rooms: apt.rooms?.map((room: any) => ({
      ...room,
      occupants: room.occupants?.map((occ: any) => ({
        id: occ.employee_id,
        name: occ.employee ? `${occ.employee.first_name} ${occ.employee.last_name}` : 'Unknown'
      }))
    }))
  }));

  return apartments as Apartment[];
}

export async function createHousingRoom(input: {
  housingId: string;
  roomNumber: string;
  type: RoomType;
  capacity: number;
}): Promise<Room> {
  if (isSupabaseEnabled()) {
    const payload = {
      housing_id: input.housingId,
      room_number: input.roomNumber,
      type: input.type,
      capacity: input.capacity,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('housing_rooms')
      .insert(payload)
      .select()
      .single();
      
    if (error) {
      console.error('Error creating housing room:', error);
      throw error;
    }
    
    return data as Room;
  } else {
    throw new Error('Housing management requires Supabase');
  }
}

export async function updateHousingRoom(
  id: string,
  updates: Partial<{
    roomNumber: string;
    type: RoomType;
    capacity: number;
  }>
): Promise<Room | null> {
  if (isSupabaseEnabled()) {
    const payload = {
      room_number: updates.roomNumber,
      type: updates.type,
      capacity: updates.capacity,
      updated_at: new Date().toISOString()
    };

    // Remove undefined values
    Object.keys(payload).forEach(key => {
      if (payload[key as keyof typeof payload] === undefined) {
        delete payload[key as keyof typeof payload];
      }
    });

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('housing_rooms')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating housing room:', error);
      return null;
    }

    return data as Room;
  } else {
    return null;
  }
}

export async function assignEmployeeToRoom(
  employeeId: string,
  roomId: string
): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('room_occupants')
      .insert({
        room_id: roomId,
        employee_id: employeeId,
        assigned_at: new Date().toISOString()
      });
      
    if (error) {
      console.error('Error assigning employee to room:', error);
      return false;
    }
    return true;
  }
  return false;
}

export async function removeEmployeeFromRoom(
  employeeId: string,
  roomId: string
): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('room_occupants')
      .delete()
      .eq('room_id', roomId)
      .eq('employee_id', employeeId);
      
    if (error) {
      console.error('Error removing employee from room:', error);
      return false;
    }
    return true;
  }
  return false;
}

export async function getAvailableEmployees(): Promise<{id: string; name: string; company: string}[]> {
  const supabase = getSupabaseClient();
  
  // 1. Get all employees
  const { data: employees, error: empError } = await supabase
    .from('employees')
    .select('id, first_name, last_name, company:companies(name)')
    .eq('status', 'active'); // Only active employees

  if (empError) {
    console.error('Error fetching employees:', empError);
    return [];
  }

  // 2. Get all occupied employee IDs
  const { data: occupants, error: occError } = await supabase
    .from('room_occupants')
    .select('employee_id');

  if (occError) {
    console.error('Error fetching occupants:', occError);
    return [];
  }

  const occupiedIds = new Set(occupants?.map((o: any) => o.employee_id));

  // 3. Filter employees not in housing
  const available = employees
    ?.filter((e: any) => !occupiedIds.has(e.id))
    .map((e: any) => ({
      id: e.id,
      name: `${e.first_name} ${e.last_name}`,
      company: e.company?.name || 'Unknown'
    })) || [];

  return available;
}

// --- Housing Management Functions ---

export async function createCompanyHousingLocation(input: {
  companyId: string;
  name: string;
  address?: string;
  totalCapacity?: number;
  mapLink?: string;
  status?: 'available' | 'full' | 'maintenance';
}): Promise<Apartment> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      company_id: input.companyId,
      name: input.name,
      address: input.address ?? null,
      total_capacity: input.totalCapacity ?? 0,
      map_link: input.mapLink ?? null,
      status: input.status ?? 'available',
      created_at: now,
      updated_at: now,
    };
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('housing_locations')
      .insert(payload)
      .select(`
        *,
        company:companies(name)
      `)
      .single();
      
    if (error) {
      console.error('Error creating housing location:', error);
      throw error;
    }
    
    return data as Apartment;
  } else {
    throw new Error('Housing management requires Supabase');
  }
}

export async function updateCompanyHousingLocation(
  id: string, 
  updates: Partial<{
    name: string;
    address: string;
    totalCapacity: number;
    mapLink: string;
    status: 'available' | 'full' | 'maintenance';
  }>
): Promise<Apartment | null> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      ...updates,
      total_capacity: updates.totalCapacity,
      map_link: updates.mapLink,
      updated_at: now,
    };
    
    // Remove undefined keys
    Object.keys(payload).forEach(key => {
      if (payload[key as keyof typeof payload] === undefined) {
        delete payload[key as keyof typeof payload];
      }
    });
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('housing_locations')
      .update(payload)
      .eq('id', id)
      .select(`
        *,
        company:companies(name)
      `)
      .single();
      
    if (error) {
      console.error('Error updating housing location:', error);
      return null;
    }
    
    return data as Apartment;
  } else {
    return null;
  }
}

export async function deleteCompanyHousingLocation(id: string): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('housing_locations')
      .delete()
      .eq('id', id);
      
    if (error) {
      console.error('Error deleting housing location:', error);
      return false;
    }
    return true;
  } else {
    return false;
  }
}

export async function assignEmployeeToHousing(
  employeeId: string,
  housingId: string,
  roomId?: string,
  startDate?: string
): Promise<HousingAssignment | null> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      id: `${employeeId}-${housingId}-${Date.now()}`,
      employee_id: employeeId,
      housing_id: housingId,
      room_id: roomId ?? null,
      start_date: startDate ?? now,
      created_at: now,
      updated_at: now,
    };
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('housing_assignments')
      .insert(payload)
      .select(`
        *,
        employee:employees(name, company_id),
        housing:housing_locations(name, company_id)
      `)
      .single();
      
    if (error) {
      console.error('Error assigning employee to housing:', error);
      return null;
    }
    
    return data as HousingAssignment;
  } else {
    return null;
  }
}

export async function removeEmployeeFromHousing(
  assignmentId: string,
  endDate?: string
): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      end_date: endDate ?? now,
      updated_at: now,
    };
    
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('housing_assignments')
      .update(payload)
      .eq('id', assignmentId);
      
    if (error) {
      console.error('Error removing employee from housing:', error);
      return false;
    }
    return true;
  } else {
    return false;
  }
}

// --- Proyectos de Agencia ---

export type AgencyProjectStatus = 'activo' | 'pausado' | 'finalizado';

export type AgencyProject = {
  id: string;
  companyId: string;
  name: string;
  description?: string;
  status: AgencyProjectStatus;
  created_at: string;
  updated_at: string;
};

const PROJECTS_STORAGE_KEY = 'agency_projects';

export async function listAgencyProjects(): Promise<AgencyProject[]> {
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('agency_projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const rows = Array.isArray(data) ? data : [];
      return rows.map((r: any) => ({
        id: r.id,
        companyId: r.company_id,
        name: r.name,
        description: r.description ?? undefined,
        status: r.status as AgencyProjectStatus,
        created_at: r.created_at,
        updated_at: r.updated_at,
      }));
    } catch {
      return [];
    }
  } else {
    try {
      const json = typeof window !== 'undefined' ? window.localStorage.getItem(PROJECTS_STORAGE_KEY) : null;
      const arr = json ? JSON.parse(json) : [];
      if (!Array.isArray(arr)) return [];
      return arr as AgencyProject[];
    } catch {
      return [];
    }
  }
}

export async function createAgencyProject(input: { companyId: string; name: string; description?: string }): Promise<AgencyProject> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      company_id: input.companyId,
      name: input.name,
      description: input.description ?? null,
      status: 'activo',
      created_at: now,
      updated_at: now,
    };
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('agency_projects')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      companyId: data.company_id,
      name: data.name,
      description: data.description ?? undefined,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  } else {
    const projects = await listAgencyProjects();
    const project: AgencyProject = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      name: input.name,
      description: input.description,
      status: 'activo',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    projects.push(project);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    }
    return project;
  }
}

export async function updateAgencyProject(id: string, updates: Partial<{ name: string; description: string; status: AgencyProjectStatus }>): Promise<AgencyProject | null> {
  if (isSupabaseEnabled()) {
    const now = new Date().toISOString();
    const payload = {
      ...updates,
      updated_at: now,
    };
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('agency_projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) {
      console.error('Error updating agency project:', error);
      return null;
    }
    return {
      id: data.id,
      companyId: data.company_id,
      name: data.name,
      description: data.description ?? undefined,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  } else {
    const projects = await listAgencyProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    projects[index] = {
      ...projects[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    }
    return projects[index];
  }
}

export async function deleteAgencyProject(id: string): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('agency_projects')
      .delete()
      .eq('id', id);
    if (error) {
      console.error('Error deleting agency project:', error);
      return false;
    }
    return true;
  } else {
    const projects = await listAgencyProjects();
    const filtered = projects.filter(p => p.id !== id);
    if (filtered.length === projects.length) return false;
    
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(filtered));
    }
    return true;
  }
}

// --- Payroll Management Functions ---

export type PayrollRecord = {
  id: string;
  companyId: string;
  employeeId: string;
  payrollPeriodStart: string;
  payrollPeriodEnd: string;
  baseSalary: number;
  overtimeHours: number;
  overtimePay: number;
  bonusAmount: number;
  commissionAmount: number;
  housingDeduction: number;
  advanceDeduction: number;
  taxDeduction: number;
  socialSecurityDeduction: number;
  otherDeductions: number;
  grossPay: number;
  netPay: number;
  paymentStatus: 'pending' | 'paid' | 'cancelled';
  paymentDate?: string;
  paymentMethod?: string;
  bankReference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export async function listPayrollRecords(
  companyId: string, 
  options: {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
    status?: 'pending' | 'paid' | 'cancelled';
  } = {}
): Promise<PayrollRecord[]> {
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      let query = supabase
        .from('payroll_records')
        .select('*')
        .eq('company_id', companyId)
        .order('payroll_period_start', { ascending: false });

      if (options.employeeId) {
        query = query.eq('employee_id', options.employeeId);
      }
      if (options.startDate) {
        query = query.gte('payroll_period_start', options.startDate);
      }
      if (options.endDate) {
        query = query.lte('payroll_period_end', options.endDate);
      }
      if (options.status) {
        query = query.eq('payment_status', options.status);
      }

      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching payroll records:', error);
        return [];
      }

      if (!Array.isArray(data)) {
        console.warn('Payroll records data is not an array', { data });
        return [];
      }

      return data.map((record: any) => ({
        id: record.id,
        companyId: record.company_id,
        employeeId: record.employee_id,
        payrollPeriodStart: record.payroll_period_start,
        payrollPeriodEnd: record.payroll_period_end,
        baseSalary: parseFloat(record.base_salary) || 0,
        overtimeHours: parseFloat(record.overtime_hours) || 0,
        overtimePay: parseFloat(record.overtime_pay) || 0,
        bonusAmount: parseFloat(record.bonus_amount) || 0,
        commissionAmount: parseFloat(record.commission_amount) || 0,
        housingDeduction: parseFloat(record.housing_deduction) || 0,
        advanceDeduction: parseFloat(record.advance_deduction) || 0,
        taxDeduction: parseFloat(record.tax_deduction) || 0,
        socialSecurityDeduction: parseFloat(record.social_security_deduction) || 0,
        otherDeductions: parseFloat(record.other_deductions) || 0,
        grossPay: parseFloat(record.gross_pay) || 0,
        netPay: parseFloat(record.net_pay) || 0,
        paymentStatus: record.payment_status,
        paymentDate: record.payment_date,
        paymentMethod: record.payment_method,
        bankReference: record.bank_reference,
        notes: record.notes,
        createdAt: record.created_at,
        updatedAt: record.updated_at,
      }));
    } catch (error) {
      console.error('Error in listPayrollRecords:', error);
      return [];
    }
  } else {
    // Modo localStorage - retornar array vacío para evitar datos demo
    return [];
  }
}

export async function createPayrollRecord(
  companyId: string,
  employeeId: string,
  periodStart: string,
  periodEnd: string,
  calculations: {
    baseSalary: number;
    overtimeHours: number;
    overtimePay: number;
    bonusAmount: number;
    commissionAmount: number;
    housingDeduction: number;
    advanceDeduction: number;
    taxDeduction: number;
    socialSecurityDeduction: number;
    otherDeductions: number;
    grossPay: number;
    netPay: number;
  }
): Promise<PayrollRecord> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        company_id: companyId,
        employee_id: employeeId,
        payroll_period_start: periodStart,
        payroll_period_end: periodEnd,
        base_salary: calculations.baseSalary,
        overtime_hours: calculations.overtimeHours,
        overtime_pay: calculations.overtimePay,
        bonus_amount: calculations.bonusAmount,
        commission_amount: calculations.commissionAmount,
        housing_deduction: calculations.housingDeduction,
        advance_deduction: calculations.advanceDeduction,
        tax_deduction: calculations.taxDeduction,
        social_security_deduction: calculations.socialSecurityDeduction,
        other_deductions: calculations.otherDeductions,
        gross_pay: calculations.grossPay,
        net_pay: calculations.netPay,
        payment_status: 'pending' as const,
        created_at: now,
        updated_at: now,
      };

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('payroll_records')
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.error('Error creating payroll record:', error);
        throw error;
      }

      return {
        id: data.id,
        companyId: data.company_id,
        employeeId: data.employee_id,
        payrollPeriodStart: data.payroll_period_start,
        payrollPeriodEnd: data.payroll_period_end,
        baseSalary: parseFloat(data.base_salary) || 0,
        overtimeHours: parseFloat(data.overtime_hours) || 0,
        overtimePay: parseFloat(data.overtime_pay) || 0,
        bonusAmount: parseFloat(data.bonus_amount) || 0,
        commissionAmount: parseFloat(data.commission_amount) || 0,
        housingDeduction: parseFloat(data.housing_deduction) || 0,
        advanceDeduction: parseFloat(data.advance_deduction) || 0,
        taxDeduction: parseFloat(data.tax_deduction) || 0,
        socialSecurityDeduction: parseFloat(data.social_security_deduction) || 0,
        otherDeductions: parseFloat(data.other_deductions) || 0,
        grossPay: parseFloat(data.gross_pay) || 0,
        netPay: parseFloat(data.net_pay) || 0,
        paymentStatus: data.payment_status,
        paymentDate: data.payment_date,
        paymentMethod: data.payment_method,
        bankReference: data.bank_reference,
        notes: data.notes,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    } catch (error) {
      console.error('Error in createPayrollRecord:', error);
      throw error;
    }
  } else {
    throw new Error('Payroll management requires Supabase');
  }
}

export async function updatePayrollPayment(
  payrollId: string,
  paymentInfo: {
    status: 'paid' | 'cancelled';
    paymentDate?: string;
    paymentMethod?: string;
    bankReference?: string;
    notes?: string;
  }
): Promise<PayrollRecord | null> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        payment_status: paymentInfo.status,
        payment_date: paymentInfo.paymentDate,
        payment_method: paymentInfo.paymentMethod,
        bank_reference: paymentInfo.bankReference,
        notes: paymentInfo.notes,
        updated_at: now,
      };

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key as keyof typeof payload] === undefined) {
          delete payload[key as keyof typeof payload];
        }
      });

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('payroll_records')
        .update(payload)
        .eq('id', payrollId)
        .select()
        .single();

      if (error) {
        console.error('Error updating payroll payment:', error);
        return null;
      }

      return {
        id: data.id,
        companyId: data.company_id,
        employeeId: data.employee_id,
        payrollPeriodStart: data.payroll_period_start,
        payrollPeriodEnd: data.payroll_period_end,
        baseSalary: parseFloat(data.base_salary) || 0,
        overtimeHours: parseFloat(data.overtime_hours) || 0,
        overtimePay: parseFloat(data.overtime_pay) || 0,
        bonusAmount: parseFloat(data.bonus_amount) || 0,
        commissionAmount: parseFloat(data.commission_amount) || 0,
        housingDeduction: parseFloat(data.housing_deduction) || 0,
        advanceDeduction: parseFloat(data.advance_deduction) || 0,
        taxDeduction: parseFloat(data.tax_deduction) || 0,
        socialSecurityDeduction: parseFloat(data.social_security_deduction) || 0,
        otherDeductions: parseFloat(data.other_deductions) || 0,
        grossPay: parseFloat(data.gross_pay) || 0,
        netPay: parseFloat(data.net_pay) || 0,
        paymentStatus: data.payment_status,
        paymentDate: data.payment_date,
        paymentMethod: data.payment_method,
        bankReference: data.bank_reference,
        notes: data.notes,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    } catch (error) {
      console.error('Error in updatePayrollPayment:', error);
      return null;
    }
  } else {
    return null;
  }
}

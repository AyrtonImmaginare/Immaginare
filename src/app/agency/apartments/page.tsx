"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Apartment, getApartments, Room, RoomType, getAvailableEmployees } from "@/lib/agencyData";
import { Card, Button, Modal, Badge, Select } from "@/components/ui";
import { MapPin, Users, Bed, Home, AlertCircle, UserPlus, UserX, Armchair, Edit2, Save, X } from "lucide-react";

export default function ApartmentsPage() {
  const { t } = useI18n();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'available' | 'full' | 'maintenance'>('all');
  
  // Modal State
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Assignment State
  const [employees, setEmployees] = useState<{id: string, name: string}[]>([]);
  const [assigningRoomId, setAssigningRoomId] = useState<string | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");

  // Room Edit State
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{type: RoomType, capacity: number}>({ type: 'single', capacity: 1 });

  useEffect(() => {
    Promise.all([
      getApartments(),
      getAvailableEmployees()
    ])
      .then(([apts, emps]) => {
        setApartments(apts);
        setEmployees(emps);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading apartments:', err);
        setError('Error al cargar los apartamentos. Por favor, intente nuevamente.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">{t("loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            {t("retry")}
          </Button>
        </div>
      </div>
    );
  }

  const handleViewRooms = (apt: Apartment) => {
    setSelectedApartment(apt);
    setIsModalOpen(true);
    setAssigningRoomId(null);
  };

  const handleAssignWorker = (roomId: string) => {
    if (!selectedEmployeeId || !selectedApartment) return;
    
    // In a real app, call API to assign. Here we update local state.
    const updatedApartments = apartments.map(a => {
      if (a.id !== selectedApartment.id) return a;
      
      const updatedRooms = a.rooms?.map(r => {
        if (r.id !== roomId) return r;
        
        const employee = employees.find(e => e.id === selectedEmployeeId);
        const newOccupant = { 
          id: selectedEmployeeId, 
          name: employee?.name || 'Desconocido' 
        };
        
        return {
          ...r,
          occupants: [...(r.occupants || []), newOccupant]
        };
      });
      
      return { ...a, rooms: updatedRooms };
    });

    setApartments(updatedApartments);
    
    // Update selected apartment as well so modal reflects changes
    const updatedSelected = updatedApartments.find(a => a.id === selectedApartment.id) || null;
    setSelectedApartment(updatedSelected);
    
    setAssigningRoomId(null);
    setSelectedEmployeeId("");
  };

  const handleRemoveWorker = (roomId: string, workerId: string) => {
    if (!selectedApartment) return;

    const updatedApartments = apartments.map(a => {
      if (a.id !== selectedApartment.id) return a;
      
      const updatedRooms = a.rooms?.map(r => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          occupants: r.occupants?.filter(o => o.id !== workerId)
        };
      });
      
      return { ...a, rooms: updatedRooms };
    });

    setApartments(updatedApartments);
    const updatedSelected = updatedApartments.find(a => a.id === selectedApartment.id) || null;
    setSelectedApartment(updatedSelected);
  };

  const handleEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setEditForm({ type: room.type, capacity: room.capacity });
    setAssigningRoomId(null);
  };

  const handleSaveRoom = (roomId: string) => {
    if (!selectedApartment) return;

    const updatedApartments = apartments.map(a => {
      if (a.id !== selectedApartment.id) return a;
      
      const updatedRooms = a.rooms?.map(r => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          type: editForm.type,
          capacity: editForm.capacity
        };
      });
      
      return { ...a, rooms: updatedRooms, total_capacity: updatedRooms?.reduce((acc, r) => acc + r.capacity, 0) || a.total_capacity };
    });

    setApartments(updatedApartments);
    const updatedSelected = updatedApartments.find(a => a.id === selectedApartment.id) || null;
    setSelectedApartment(updatedSelected);
    setEditingRoomId(null);
  };

  const calculateOccupancy = (apt: Apartment) => {
    if (!apt.rooms) return 0;
    const totalCapacity = apt.total_capacity; // or sum of rooms capacity
    const currentOccupants = apt.rooms.reduce((acc, room) => acc + (room.occupants?.length || 0), 0);
    return Math.round((currentOccupants / totalCapacity) * 100);
  };

  const getRoomTypeLabel = (type: RoomType) => {
    switch (type) {
      case 'single': return 'Individual';
      case 'double': return 'Pareja/Doble';
      case 'shared': return 'Compartida';
      default: return type;
    }
  };

  const getRoomTypeColor = (type: RoomType) => {
    switch (type) {
      case 'single': return 'blue';
      case 'double': return 'rose';
      case 'shared': return 'emerald';
      default: return 'zinc';
    }
  };

  const filteredApartments = apartments.filter(a => filter === 'all' || a.status === filter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'full': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return t('statusAvailableLabel');
      case 'full': return t('statusFullLabel');
      case 'maintenance': return t('statusMaintenanceLabel');
      default: return status;
    }
  };

  if (loading) return <div className="p-8">{t('apartmentsLoading')}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{t('apartmentsTitle')}</h2>
          <p className="text-gray-500">{t('apartmentsSubtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'primary' : 'secondary'} 
            onClick={() => setFilter('all')}
          >
            {t('filterAll')}
          </Button>
          <Button 
            variant={filter === 'available' ? 'primary' : 'secondary'} 
            onClick={() => setFilter('available')}
            className={filter === 'available' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            {t('filterAvailable')}
          </Button>
          <Button 
            variant={filter === 'full' ? 'primary' : 'secondary'} 
            onClick={() => setFilter('full')}
            className={filter === 'full' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            {t('filterFull')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApartments.map((apt) => (
          <Card key={apt.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="h-2 bg-emerald-500" />
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-gray-400" />
                  <h3 className="font-bold text-lg text-gray-900">{apt.name}</h3>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(apt.status)}`}>
                  {getStatusLabel(apt.status)}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mt-0.5 text-gray-400 shrink-0" />
                  <span>{apt.address}</span>
                </div>
                {apt.map_link && (
                  <a 
                    href={apt.map_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline ml-6"
                  >
                    Ver en Google Maps
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{t('capacityLabel')}</p>
                  <div className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-emerald-600" />
                    <span className="font-semibold text-lg">{apt.total_capacity}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">{t('company')}</p>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-sm truncate" title={apt.company?.name}>
                      {apt.company?.name || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Occupancy Bar */}
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>{t('occupancyLabel')}</span>
                  <span className="font-medium">{calculateOccupancy(apt)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${calculateOccupancy(apt)}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <Button 
                  variant="secondary" 
                  className="w-full text-xs"
                  onClick={() => handleViewRooms(apt)}
                >
                  {t('viewRooms')}
                </Button>
                <Button 
                  variant="primary" 
                  className="w-full text-xs"
                  onClick={() => handleViewRooms(apt)}
                >
                  {t('assign')}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedApartment ? `${selectedApartment.name} - Habitaciones` : 'Detalle de Alojamiento'}
      >
        {selectedApartment && (
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            <div className="flex justify-between items-center text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {selectedApartment.address}
              </div>
              <div className="flex items-center gap-2">
                 <Users className="h-4 w-4" />
                 {selectedApartment.company?.name}
              </div>
            </div>

            <div className="grid gap-4">
              {selectedApartment.rooms?.map((room) => {
                const occupants = room.occupants || [];
                const isFull = occupants.length >= room.capacity;
                const availableSpots = room.capacity - occupants.length;

                return (
                  <div key={room.id} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    {editingRoomId === room.id ? (
                      <div className="flex items-center gap-2 w-full pb-2 border-b border-gray-200 mb-2">
                        <Select 
                          className="h-8 text-xs w-32 bg-white" 
                          value={editForm.type} 
                          onChange={(e) => setEditForm({...editForm, type: e.target.value as RoomType})}
                        >
                          <option value="single">Individual</option>
                          <option value="double">Pareja</option>
                          <option value="shared">Compartida</option>
                        </Select>
                        <div className="flex items-center gap-1 bg-white border rounded px-2 h-8">
                           <Bed className="h-3 w-3 text-gray-500" />
                           <input 
                              type="number" 
                              min="1" 
                              max="10" 
                              className="w-8 text-xs outline-none"
                              value={editForm.capacity}
                              onChange={(e) => setEditForm({...editForm, capacity: parseInt(e.target.value) || 1})}
                           />
                        </div>
                        <div className="flex gap-1 ml-auto">
                           <Button size="sm" onClick={() => handleSaveRoom(room.id)} className="h-8 w-8 p-0" title="Guardar"><Save className="h-4 w-4" /></Button>
                           <Button size="sm" variant="ghost" onClick={() => setEditingRoomId(null)} className="h-8 w-8 p-0 text-gray-500" title="Cancelar"><X className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start group">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{room.room_number}</span>
                          <Badge color={getRoomTypeColor(room.type) as any}>
                            {getRoomTypeLabel(room.type)}
                          </Badge>
                          <button 
                            onClick={() => handleEditRoom(room)}
                            className="text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                            title="Editar habitación"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 bg-white px-2 py-1 rounded border">
                          <Bed className="h-3 w-3" />
                          <span>{occupants.length}/{room.capacity}</span>
                        </div>
                      </div>
                    )}

                    {/* Occupants List */}
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ocupantes</div>
                      {occupants.length > 0 ? (
                        <div className="grid gap-2">
                          {occupants.map((occ) => (
                            <div key={occ.id} className="flex items-center justify-between bg-white p-2 rounded border border-gray-100 text-sm">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold">
                                  {occ.name.charAt(0)}
                                </div>
                                <span>{occ.name}</span>
                              </div>
                              <button 
                                onClick={() => handleRemoveWorker(room.id, occ.id)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                                title="Desasignar"
                              >
                                <UserX className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-400 italic py-1">Habitación vacía</div>
                      )}
                    </div>

                    {/* Assignment Action */}
                    {!isFull && (
                      <div className="pt-2">
                        {assigningRoomId === room.id ? (
                          <div className="flex gap-2 animate-in fade-in zoom-in duration-200">
                            <Select 
                              className="h-9 text-sm" 
                              value={selectedEmployeeId}
                              onChange={(e) => setSelectedEmployeeId(e.target.value)}
                            >
                          <option value="">{t('selectWorker')}</option>
                              {employees.map(e => (
                                <option key={e.id} value={e.id}>
                                  {e.name} ({e.company})
                                </option>
                              ))}
                            </Select>
                            <Button 
                              size="sm" 
                              disabled={!selectedEmployeeId}
                              onClick={() => handleAssignWorker(room.id)}
                            >
                          {t('confirm')}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => {
                                setAssigningRoomId(null);
                                setSelectedEmployeeId("");
                              }}
                            >
                          {t('cancel')}
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            size="sm" 
                            variant="secondary" 
                            className="w-full border-dashed border-gray-300 text-gray-500 hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50"
                            onClick={() => setAssigningRoomId(room.id)}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                          {t('assignWorker')} ({availableSpots} {availableSpots !== 1 ? t('freePlural') : t('freeSingular')})
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {(!selectedApartment.rooms || selectedApartment.rooms.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  No hay habitaciones configuradas para este alojamiento.
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

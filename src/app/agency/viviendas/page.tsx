"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Apartment, getApartments, Room, RoomType, getAvailableEmployees, createCompanyHousingLocation, createHousingRoom, assignEmployeeToRoom, removeEmployeeFromRoom, updateHousingRoom, getCompanies } from "@/lib/agencyData";
import { Card, Button, Modal, Badge, Select } from "@/components/ui";
import { MapPin, Users, Bed, Home, AlertCircle, UserPlus, UserX, Edit2, Save, X } from "lucide-react";
import { SectionHelp, APARTMENTS_HELP } from "@/components/HelpSystem";
import { getCurrentUserCompanyId } from "@/lib/supabaseClient";

export default function ViviendasPage() {
  const { t } = useI18n();
  const [viviendas, setViviendas] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'todas' | 'available' | 'full'>('todas');
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  const [viviendaSeleccionada, setViviendaSeleccionada] = useState<Apartment | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalNuevaViviendaAbierto, setModalNuevaViviendaAbierto] = useState(false);
  const [nuevaVivienda, setNuevaVivienda] = useState({
    name: '',
    address: '',
    map_link: '',
    rooms: [] as { name: string; capacity: number }[]
  });
  const [nuevaHabitacionTemp, setNuevaHabitacionTemp] = useState({ name: '', capacity: 1 });
  
  const [trabajadoresDisponibles, setTrabajadoresDisponibles] = useState<{id: string, name: string}[]>([]);
  const [asignandoHabitacionId, setAsignandoHabitacionId] = useState<string | null>(null);
  const [trabajadorSeleccionadoId, setTrabajadorSeleccionadoId] = useState<string>("");

  const [editandoHabitacionId, setEditandoHabitacionId] = useState<string | null>(null);
  const [formularioEdicion, setFormularioEdicion] = useState<{tipo: RoomType, capacidad: number}>({ tipo: 'single', capacidad: 1 });

  useEffect(() => {
    (async () => {
      try {
        const cid = await getCurrentUserCompanyId();
        setCompanyId(cid);
        const [viviendasData, trabajadoresData] = await Promise.all([
          getApartments(),
          getAvailableEmployees()
        ]);
        setViviendas(viviendasData);
        setTrabajadoresDisponibles(trabajadoresData);
      } catch (err) {
        console.error(t('errorLoadingHousing'), err);
        setError(t('errorLoadingHousingMessage'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleVerHabitaciones = (vivienda: Apartment) => {
    setViviendaSeleccionada(vivienda);
    setModalAbierto(true);
    setAsignandoHabitacionId(null);
  };

  const handleAsignarTrabajador = async (habitacionId: string) => {
    if (!trabajadorSeleccionadoId || !viviendaSeleccionada) return;
    try {
      const ok = await assignEmployeeToRoom(trabajadorSeleccionadoId, habitacionId);
      if (!ok) {
        throw new Error("assign_failed");
      }
      const [viviendasData, trabajadoresData] = await Promise.all([
        getApartments(),
        getAvailableEmployees()
      ]);
      setViviendas(viviendasData);
      setTrabajadoresDisponibles(trabajadoresData);
      const viviendaActualizada = viviendasData.find(v => v.id === viviendaSeleccionada.id) || null;
      setViviendaSeleccionada(viviendaActualizada);
      setAsignandoHabitacionId(null);
      setTrabajadorSeleccionadoId("");
    } catch (err) {
      console.error(t('errorLoadingHousing'), err);
      setError(t('errorLoadingHousingMessage'));
    }
  };

  const handleRemoverTrabajador = async (habitacionId: string, trabajadorId: string) => {
    if (!viviendaSeleccionada) return;
    try {
      const ok = await removeEmployeeFromRoom(trabajadorId, habitacionId);
      if (!ok) {
        throw new Error("remove_failed");
      }
      const [viviendasData, trabajadoresData] = await Promise.all([
        getApartments(),
        getAvailableEmployees()
      ]);
      setViviendas(viviendasData);
      setTrabajadoresDisponibles(trabajadoresData);
      const viviendaActualizada = viviendasData.find(v => v.id === viviendaSeleccionada.id) || null;
      setViviendaSeleccionada(viviendaActualizada);
    } catch (err) {
      console.error(t('errorLoadingHousing'), err);
      setError(t('errorLoadingHousingMessage'));
    }
  };

  const handleEditarHabitacion = (habitacion: Room) => {
    setEditandoHabitacionId(habitacion.id);
    setFormularioEdicion({ tipo: habitacion.type, capacidad: habitacion.capacity });
    setAsignandoHabitacionId(null);
  };

  const handleGuardarHabitacion = async (habitacionId: string) => {
    if (!viviendaSeleccionada) return;
    try {
      const updated = await updateHousingRoom(habitacionId, {
        type: formularioEdicion.tipo,
        capacity: formularioEdicion.capacidad
      });
      if (!updated) {
        throw new Error("update_failed");
      }
      const [viviendasData, trabajadoresData] = await Promise.all([
        getApartments(),
        getAvailableEmployees()
      ]);
      setViviendas(viviendasData);
      setTrabajadoresDisponibles(trabajadoresData);
      const viviendaActualizada = viviendasData.find(v => v.id === viviendaSeleccionada.id) || null;
      setViviendaSeleccionada(viviendaActualizada);
      setEditandoHabitacionId(null);
    } catch (err) {
      console.error(t('errorLoadingHousing'), err);
      setError(t('errorLoadingHousingMessage'));
    }
  };

  const handleGuardarNuevaVivienda = async () => {
    if (!nuevaVivienda.name || !nuevaVivienda.address || nuevaVivienda.rooms.length === 0) return;
    try {
      let targetCompanyId = companyId;
      if (!targetCompanyId) {
        const companies = await getCompanies();
        targetCompanyId = companies[0]?.id ?? null;
        if (!targetCompanyId) {
          setError(t('errorLoadingHousingMessage'));
          return;
        }
        setCompanyId(targetCompanyId);
      }
      const totalCapacity = nuevaVivienda.rooms.reduce((acc, room) => acc + room.capacity, 0);
      const created = await createCompanyHousingLocation({
        companyId: targetCompanyId,
        name: nuevaVivienda.name,
        address: nuevaVivienda.address,
        totalCapacity,
        mapLink: nuevaVivienda.map_link,
        status: 'available'
      });
      await Promise.all(
        nuevaVivienda.rooms.map((room) => {
          const type: RoomType = room.capacity === 1 ? 'single' : room.capacity === 2 ? 'double' : 'shared';
          return createHousingRoom({
            housingId: created.id,
            roomNumber: room.name,
            type,
            capacity: room.capacity
          });
        })
      );
      const [viviendasData, trabajadoresData] = await Promise.all([
        getApartments(),
        getAvailableEmployees()
      ]);
      setViviendas(viviendasData);
      setTrabajadoresDisponibles(trabajadoresData);
      setNuevaVivienda({ name: '', address: '', map_link: '', rooms: [] });
      setModalNuevaViviendaAbierto(false);
    } catch (err) {
      console.error(t('errorLoadingHousing'), err);
      setError(t('errorLoadingHousingMessage'));
    }
  };

  const viviendasFiltradas = viviendas.filter(vivienda => {
    if (filtro === 'todas') return true;
    return vivienda.status === filtro;
  });

  const getEstadoTexto = (estado: string) => {
    switch (estado) {
      case 'available': return t('available');
      case 'full': return t('full');
      default: return estado;
    }
  };

  const getTipoHabitacionTexto = (tipo: RoomType) => {
    switch (tipo) {
      case 'single': return t('single');
      case 'double': return t('double');
      case 'shared': return t('shared');
      default: return tipo;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-600 mx-auto mb-4"></div>
          <p className="text-zinc-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            {t('retry')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header simple */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as any)}
            className="w-56"
          >
            <option value="todas">{t('allHousing')}</option>
            <option value="available">{t('availableHousing')}</option>
            <option value="full">{t('fullHousing')}</option>
          </Select>
          <span className="text-sm text-zinc-500">
            {viviendasFiltradas.length} {t('of')} {viviendas.length}
          </span>
        </div>
        <Button onClick={() => setModalNuevaViviendaAbierto(true)}>
          <Home className="h-4 w-4 mr-2" />
          {t('newHousing')}
        </Button>
      </div>

      {/* Lista de viviendas - diseño limpio */}
      <div className="space-y-3">
        {viviendasFiltradas.length === 0 ? (
          <Card className="p-8 text-center">
            <Home className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-zinc-900 mb-2">{t('noHousingRegistered')}</h3>
            <p className="text-zinc-500 mb-4">{t('startRegisteringHousing')}</p>
            <Button onClick={() => setModalNuevaViviendaAbierto(true)}>
              <Home className="h-4 w-4 mr-2" />
              {t('registerFirstHousing')}
            </Button>
          </Card>
        ) : (
          viviendasFiltradas.map((vivienda) => {
            const occupiedBeds = vivienda.rooms?.reduce((acc, room) => acc + (room.occupants?.length || 0), 0) || 0;
            const totalBeds = vivienda.total_capacity;
            const availableSpots = totalBeds - occupiedBeds;

            return (
              <Card key={vivienda.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-zinc-900">{vivienda.name}</h3>
                      <Badge color={availableSpots > 0 ? 'emerald' : 'rose'}>
                        {availableSpots > 0 ? t('available') : t('full')}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2 text-zinc-600 text-sm mb-3">
                      <MapPin className="h-4 w-4" />
                      <span>{vivienda.address}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Bed className="h-4 w-4 text-zinc-400" />
                      <span className="text-zinc-600">
                        {t('availableSpots')}: <span className="font-medium text-zinc-900">{availableSpots}</span> / {totalBeds}
                      </span>
                    </div>
                    
                    {vivienda.map_link && (
                      <a 
                        href={vivienda.map_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-2"
                      >
                        <MapPin className="h-3 w-3" />
                        {t('showMap')}
                      </a>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      onClick={() => handleVerHabitaciones(vivienda)}
                      variant="secondary"
                      size="sm"
                    >
                      {t('viewRooms')}
                    </Button>
                    <Button 
                      variant="ghost"
                      size="sm"
                    >
                      {t('edit')}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Modal Nueva Vivienda */}
      <Modal
        isOpen={modalNuevaViviendaAbierto}
        onClose={() => setModalNuevaViviendaAbierto(false)}
        title={t('registerNewHousing')}
      >
        <div className="space-y-5">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-zinc-700">{t('housingName')}</label>
              <input
                type="text"
                placeholder={t('housingNamePlaceholder')}
                className="w-full mt-1 p-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={nuevaVivienda.name}
                onChange={(e) => setNuevaVivienda({...nuevaVivienda, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">{t('housingAddress')}</label>
              <input
                type="text"
                placeholder={t('addressPlaceholder')}
                className="w-full mt-1 p-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={nuevaVivienda.address}
                onChange={(e) => setNuevaVivienda({...nuevaVivienda, address: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">{t('googleMapsLink')}</label>
              <input
                type="text"
                placeholder={t('googleMapsPlaceholder')}
                className="w-full mt-1 p-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={nuevaVivienda.map_link}
                onChange={(e) => setNuevaVivienda({...nuevaVivienda, map_link: e.target.value})}
              />
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4">
            <h4 className="font-medium text-zinc-900 mb-3">{t('roomConfiguration')}</h4>
            
            <div className="flex gap-3 items-end mb-3">
              <div className="flex-1">
                <label className="text-xs text-zinc-500">{t('roomNameNumber')}</label>
                <input
                  type="text"
                  placeholder={t('roomNamePlaceholder')}
                  className="w-full mt-1 p-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={nuevaHabitacionTemp.name}
                  onChange={(e) => setNuevaHabitacionTemp({...nuevaHabitacionTemp, name: e.target.value})}
                />
              </div>
              <div className="w-24">
                <label className="text-xs text-zinc-500">{t('bedsLabel')}</label>
                <input
                  type="number"
                  min="1"
                  className="w-full mt-1 p-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={nuevaHabitacionTemp.capacity}
                  onChange={(e) => setNuevaHabitacionTemp({...nuevaHabitacionTemp, capacity: parseInt(e.target.value) || 1})}
                />
              </div>
              <Button 
                onClick={() => {
                  if (nuevaHabitacionTemp.name) {
                    setNuevaVivienda({
                      ...nuevaVivienda,
                      rooms: [...nuevaVivienda.rooms, { ...nuevaHabitacionTemp }]
                    });
                    setNuevaHabitacionTemp({ name: '', capacity: 1 });
                  }
                }}
                disabled={!nuevaHabitacionTemp.name}
                variant="secondary"
              >
                {t('addRoom')}
              </Button>
            </div>

            <div className="space-y-2">
              {nuevaVivienda.rooms.length === 0 ? (
                <p className="text-sm text-zinc-400 text-center py-4">{t('addRoomsAndBeds')}</p>
              ) : (
                nuevaVivienda.rooms.map((room, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-zinc-50 rounded">
                    <span className="text-sm">{room.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-zinc-500">{room.capacity} {t('bedsLabel').toLowerCase()}</span>
                      <button 
                        onClick={() => {
                          const newRooms = [...nuevaVivienda.rooms];
                          newRooms.splice(idx, 1);
                          setNuevaVivienda({...nuevaVivienda, rooms: newRooms});
                        }}
                        className="text-zinc-400 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200">
            <Button variant="secondary" onClick={() => setModalNuevaViviendaAbierto(false)}>
              {t('cancel')}
            </Button>
            <Button 
              onClick={handleGuardarNuevaVivienda}
              disabled={!nuevaVivienda.name || !nuevaVivienda.address || nuevaVivienda.rooms.length === 0}
            >
              {t('saveHousing')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Habitaciones */}
      <Modal 
        isOpen={modalAbierto} 
        onClose={() => setModalAbierto(false)}
        title={`${viviendaSeleccionada?.name}`}
      >
        {viviendaSeleccionada && (
          <div className="space-y-5">
            <div className="p-3 bg-zinc-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-zinc-600">{viviendaSeleccionada.address}</span>
                <Badge color={viviendaSeleccionada.status === 'available' ? 'emerald' : viviendaSeleccionada.status === 'full' ? 'rose' : 'amber'}>
                  {getEstadoTexto(viviendaSeleccionada.status)}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-zinc-600">
                <span>{t('totalCapacity')}: <strong className="text-zinc-900">{viviendaSeleccionada.total_capacity} {t('people')}</strong></span>
                <span>{t('currentOccupancy')}: <strong className="text-zinc-900">{viviendaSeleccionada.rooms?.reduce((acc, h) => acc + (h.occupants?.length || 0), 0) || 0} {t('people')}</strong></span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-zinc-900">{t('rooms')}</h4>
              
              {viviendaSeleccionada.rooms?.map((habitacion) => (
                <Card key={habitacion.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h5 className="font-medium text-zinc-900">{habitacion.room_number}</h5>
                        <Badge color="zinc">{getTipoHabitacionTexto(habitacion.type)}</Badge>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-zinc-600 mb-2">
                        <Users className="h-4 w-4" />
                        <span>
                          {t('occupancyLabel')}: <span className="font-medium text-zinc-900">{habitacion.occupants?.length || 0}/{habitacion.capacity}</span>
                        </span>
                        {(habitacion.occupants?.length || 0) === habitacion.capacity && (
                          <Badge color="rose">{t('full')}</Badge>
                        )}
                      </div>
                      
                      {habitacion.occupants && habitacion.occupants.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {habitacion.occupants.map((ocupante) => (
                            <div key={ocupante.id} className="flex items-center gap-2 bg-zinc-100 rounded px-2 py-1">
                              <span className="text-sm">{ocupante.name}</span>
                              <button
                                onClick={() => handleRemoverTrabajador(habitacion.id, ocupante.id)}
                                className="text-zinc-400 hover:text-red-500"
                                title={t('removeWorker')}
                              >
                                <UserX className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {(habitacion.occupants?.length || 0) < habitacion.capacity && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setAsignandoHabitacionId(habitacion.id)}
                        >
                          <UserPlus className="h-3 w-3 mr-1" />
                          {t('assignWorker')}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditarHabitacion(habitacion)}
                      >
                        {t('edit')}
                      </Button>
                    </div>
                  </div>
                  
                  {asignandoHabitacionId === habitacion.id && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <h6 className="text-sm font-medium text-blue-900 mb-2">{t('assignWorkerToRoom')}</h6>
                      <div className="flex items-center gap-2">
                        <Select
                          value={trabajadorSeleccionadoId}
                          onChange={(e) => setTrabajadorSeleccionadoId(e.target.value)}
                          className="flex-1"
                        >
                          <option value="">{t('selectAvailableWorker')}</option>
                          {trabajadoresDisponibles.map((trabajador) => (
                            <option key={trabajador.id} value={trabajador.id}>
                              {trabajador.name}
                            </option>
                          ))}
                        </Select>
                        <Button
                          size="sm"
                          onClick={() => handleAsignarTrabajador(habitacion.id)}
                          disabled={!trabajadorSeleccionadoId}
                        >
                          {t('assign')}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setAsignandoHabitacionId(null)}
                        >
                          {t('cancel')}
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {editandoHabitacionId === habitacion.id && (
                    <div className="mt-3 p-3 bg-zinc-50 rounded-lg">
                      <h6 className="text-sm font-medium text-zinc-900 mb-2">{t('editRoom')}</h6>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <label className="text-xs text-zinc-500">{t('roomType')}</label>
                          <Select
                            value={formularioEdicion.tipo}
                            onChange={(e) => setFormularioEdicion({...formularioEdicion, tipo: e.target.value as RoomType})}
                          >
                            <option value="single">{t('single')} (1)</option>
                            <option value="double">{t('double')} (2)</option>
                            <option value="shared">{t('shared')} (3-4)</option>
                          </Select>
                        </div>
                        <div>
                          <label className="text-xs text-zinc-500">{t('capacityLabel')}</label>
                          <input
                            type="number"
                            min="1"
                            max="8"
                            value={formularioEdicion.capacidad}
                            onChange={(e) => setFormularioEdicion({...formularioEdicion, capacidad: parseInt(e.target.value) || 1})}
                            className="w-full p-2 border border-zinc-200 rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleGuardarHabitacion(habitacion.id)}
                        >
                          <Save className="h-3 w-3 mr-1" />
                          {t('saveChanges')}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditandoHabitacionId(null)}
                        >
                          {t('cancel')}
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
              
              {(!viviendaSeleccionada.rooms || viviendaSeleccionada.rooms.length === 0) && (
                <Card className="p-6 text-center">
                  <Bed className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
                  <h5 className="font-medium text-zinc-900 mb-2">{t('noRoomsRegistered')}</h5>
                  <p className="text-sm text-zinc-500 mb-4">{t('registerRoomsToAssign')}</p>
                  <Button>
                    <Bed className="h-4 w-4 mr-2" />
                    {t('addRooms')}
                  </Button>
                </Card>
              )}
            </div>
          </div>
        )}
      </Modal>

      <SectionHelp 
        title={t('helpHousingTitle')}
        description={t('helpHousingDescription')}
        steps={APARTMENTS_HELP}
      />
    </div>
  );
}

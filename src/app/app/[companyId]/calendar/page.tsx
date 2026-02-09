"use client";

import { useState, useMemo, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Button, Card, Modal, Input, Select } from "@/components/ui";
import { getCalendarEvents, addCalendarEvent, deleteCalendarEvent, CalendarEvent, CalendarEventType } from "@/lib/demoStore";
import { CompanyConfig, DepartmentConfig, defaultCompanyConfig } from "@/lib/companyConfig";
import { loadCompanyConfig, saveCompanyConfig } from "@/lib/data";
import { ChevronLeft, ChevronRight, Trash2, Filter } from "lucide-react";

const DOW = [
  { key: 1, labelKey: "mon" },
  { key: 2, labelKey: "tue" },
  { key: 3, labelKey: "wed" },
  { key: 4, labelKey: "thu" },
  { key: 5, labelKey: "fri" },
  { key: 6, labelKey: "sat" },
  { key: 0, labelKey: "sun" },
] as const;

export default function CalendarPage({ params }: { params: { companyId: string } }) {
  const { t, lang } = useI18n();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [config, setConfig] = useState<CompanyConfig | null>(null);
  
  // Filters state
  const [activeFilters, setActiveFilters] = useState<Record<CalendarEventType, boolean>>({
    work_day: true,
    rest_day: true,
    holiday: true,
    extra_work: true,
    note: true,
  });

  // Modal state
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventType, setNewEventType] = useState<CalendarEventType>("note");
  const [newEventDesc, setNewEventDesc] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setEvents(getCalendarEvents(params.companyId));
      
      // Load config
      (async () => {
        const stored = await loadCompanyConfig(params.companyId);
        const companyDefaults = defaultCompanyConfig({
          id: params.companyId,
          hourlyRateDefault: 27,
          housingDeductionDefault: 600,
          absenceFineDefault: 200,
        });
        setConfig(stored ?? companyDefaults);
      })();
    }
  }, [params.companyId]);

  const updateDepartment = (id: string, patch: Partial<DepartmentConfig>) => {
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        departments: prev.departments.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      };
    });
  };

  const addDepartment = () => {
    const id = `dept_${Math.random().toString(16).slice(2, 10)}`;
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        departments: [...prev.departments, { id, name: "Nuevo", workDays: [1, 2, 3, 4, 5, 6] }],
      };
    });
  };

  const removeDepartment = (id: string) => {
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        departments: prev.departments.filter((d) => d.id !== id),
      };
    });
  };

  const toggleWorkday = (deptId: string, day: number) => {
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        departments: prev.departments.map((d) => {
          if (d.id !== deptId) return d;
          const set = new Set(d.workDays ?? []);
          if (set.has(day)) set.delete(day);
          else set.add(day);
          return { ...d, workDays: [...set].sort((a, b) => a - b) };
        }),
      };
    });
  };

  const onSaveConfig = async () => {
    if (config) {
        await saveCompanyConfig(params.companyId, config);
        // Optional: show toast or feedback
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
  
  // Adjust for Monday start (European style)
  const startDayOffset = (firstDayOfMonth + 6) % 7; 

  const monthName = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "pl-PL", { month: "long", year: "numeric" }).format(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setIsModalOpen(true);
    setNewEventTitle("");
    setNewEventType("note");
    setNewEventDesc("");
  };

  const handleAddEvent = () => {
    if (!selectedDate || !newEventTitle) return;
    
    const newEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      companyId: params.companyId,
      date: selectedDate,
      type: newEventType,
      title: newEventTitle,
      description: newEventDesc,
    };

    const next = addCalendarEvent(params.companyId, newEvent);
    setEvents(next);
    setNewEventTitle("");
    setNewEventDesc("");
  };

  const handleDeleteEvent = (id: string) => {
    const next = deleteCalendarEvent(params.companyId, id);
    setEvents(next);
  };

  const filteredEvents = useMemo(() => {
    return events.filter(e => activeFilters[e.type]);
  }, [events, activeFilters]);

  const eventsOnSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter(e => e.date === selectedDate);
  }, [events, selectedDate]);

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return filteredEvents.filter(e => e.date === dateStr);
  };

  const renderEventBadge = (type: CalendarEventType) => {
    switch (type) {
      case "work_day": return "bg-blue-100 text-blue-700 border-blue-200";
      case "rest_day": return "bg-zinc-100 text-zinc-700 border-zinc-200";
      case "holiday": return "bg-rose-100 text-rose-700 border-rose-200";
      case "extra_work": return "bg-purple-100 text-purple-700 border-purple-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const renderEventDot = (type: CalendarEventType) => {
    switch (type) {
      case "work_day": return "bg-blue-500";
      case "rest_day": return "bg-zinc-400";
      case "holiday": return "bg-rose-500";
      case "extra_work": return "bg-purple-500";
      default: return "bg-gray-400";
    }
  };
  
  const weekDaysMap: Record<string, string[]> = {
    es: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    pl: ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Niedz"],
    uk: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
    en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  };
  const weekDays = weekDaysMap[lang] || weekDaysMap["es"];

  const toggleFilter = (type: CalendarEventType) => {
    setActiveFilters(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">{t("calendar")}</h1>
        <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="min-w-[150px] text-center font-medium capitalize">{monthName}</span>
            <Button variant="secondary" size="sm" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center text-sm text-zinc-600 bg-white p-3 rounded-lg border border-zinc-200">
        <div className="flex items-center gap-2 mr-2">
            <Filter className="h-4 w-4" />
            <span className="font-medium">{t("filters")}:</span>
        </div>
        {[
            { type: "work_day", label: t("workDay"), color: "text-blue-700 bg-blue-50 border-blue-200" },
            { type: "rest_day", label: t("restDay"), color: "text-zinc-700 bg-zinc-50 border-zinc-200" },
            { type: "holiday", label: t("holiday"), color: "text-rose-700 bg-rose-50 border-rose-200" },
            { type: "extra_work", label: t("extraWork"), color: "text-purple-700 bg-purple-50 border-purple-200" },
            { type: "note", label: t("note"), color: "text-gray-700 bg-gray-50 border-gray-200" },
        ].map((item) => (
            <button
                key={item.type}
                onClick={() => toggleFilter(item.type as CalendarEventType)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md border transition-all ${
                    activeFilters[item.type as CalendarEventType] 
                        ? item.color 
                        : "opacity-50 grayscale border-transparent bg-zinc-50"
                }`}
            >
                <div className={`w-2 h-2 rounded-full ${
                    activeFilters[item.type as CalendarEventType] ? "bg-current" : "bg-zinc-400"
                }`} />
                {item.label}
            </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-7 gap-px bg-zinc-200 border border-zinc-200">
            {weekDays.map((d) => (
                <div key={d} className="bg-zinc-50 py-2 text-center text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    {d}
                </div>
            ))}
            
            {Array.from({ length: startDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-white min-h-[80px]" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayEvents = getEventsForDay(day);
                const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                
                return (
                    <div 
                        key={day} 
                        className={`bg-white min-h-[90px] p-1.5 hover:bg-zinc-50 transition-colors cursor-pointer relative group ${isToday ? 'bg-blue-50/30' : ''}`}
                        onClick={() => handleDayClick(day)}
                    >
                        <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-zinc-700 group-hover:bg-zinc-200'}`}>
                            {day}
                        </div>
                        <div className="flex flex-col gap-0.5">
                            {dayEvents.slice(0, 3).map(e => (
                                <div key={e.id} className={`text-[10px] px-1.5 py-0.5 rounded border truncate ${renderEventBadge(e.type)}`}>
                                    {e.title}
                                </div>
                            ))}
                            {dayEvents.length > 3 && (
                                <div className="text-[9px] text-zinc-400 pl-1">+{dayEvents.length - 3}</div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
      </Card>

      {config && (
        <Card
            title={t("departments")}
            right={
            <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={addDepartment}>
                {t("add")}
                </Button>
                <Button size="sm" onClick={onSaveConfig}>
                {t("save")}
                </Button>
            </div>
            }
        >
            <div className="grid gap-4">
            {config.departments.map((d) => (
                <div
                key={d.id}
                className="grid gap-2 rounded-2xl border border-zinc-200 bg-white p-4 md:grid-cols-[200px_1fr_220px_auto] md:items-center"
                >
                <Input
                    value={d.name}
                    onChange={(e) => updateDepartment(d.id, { name: e.target.value })}
                    placeholder={t("name")}
                />
                <div className="flex flex-wrap gap-2">
                    {DOW.map((day) => (
                    <label key={day.key} className="flex items-center gap-1.5 text-sm">
                        <input
                        type="checkbox"
                        className="h-4 w-4 accent-emerald-600"
                        checked={(d.workDays ?? []).includes(day.key)}
                        onChange={() => toggleWorkday(d.id, day.key)}
                        />
                        <span className="text-zinc-700">{t(day.labelKey)}</span>
                    </label>
                    ))}
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                    <Input
                    label={`${t("startTime")} (HH:MM)`}
                    value={d.startTime ?? ""}
                    onChange={(e) => updateDepartment(d.id, { startTime: e.target.value })}
                    placeholder="06:00"
                    />
                    <Input
                    label={`${t("endTime")} (HH:MM)`}
                    value={d.endTime ?? ""}
                    onChange={(e) => updateDepartment(d.id, { endTime: e.target.value })}
                    placeholder="18:00"
                    />
                </div>
                <div className="md:text-right">
                    <Button size="sm" variant="danger" onClick={() => removeDepartment(d.id)}>
                    {t("delete")}
                    </Button>
                </div>
                </div>
            ))}
            {!config.departments.length ? (
                <div className="text-sm text-zinc-600">{t("noDepartmentsLoaded")}</div>
            ) : null}
            </div>
        </Card>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={`${t("organizeWork")} - ${selectedDate}`}
      >
        <div className="space-y-6">
            <div className="space-y-4 border-b border-zinc-100 pb-6">
                <div className="grid grid-cols-2 gap-4">
                    <Select 
                        label={t("eventType")} 
                        value={newEventType} 
                        onChange={e => setNewEventType(e.target.value as CalendarEventType)}
                    >
                        <option value="note">{t("note")}</option>
                        <option value="work_day">{t("workDay")}</option>
                        <option value="rest_day">{t("restDay")}</option>
                        <option value="holiday">{t("holiday")}</option>
                        <option value="extra_work">{t("extraWork")}</option>
                    </Select>
                    <Input 
                        label={t("eventTitle")} 
                        value={newEventTitle} 
                        onChange={e => setNewEventTitle(e.target.value)}
                        placeholder={t("eventTitle")}
                    />
                </div>
                <Input 
                    label={t("eventDescription")} 
                    value={newEventDesc} 
                    onChange={e => setNewEventDesc(e.target.value)}
                    placeholder={t("eventDescription")}
                />
                <div className="flex justify-end">
                    <Button onClick={handleAddEvent} disabled={!newEventTitle}>
                        {t("addEvent")}
                    </Button>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">{t("events")}</h3>
                {eventsOnSelectedDate.length === 0 ? (
                    <div className="text-sm text-zinc-500 italic">{t("noEvents")}</div>
                ) : (
                    <div className="space-y-2">
                        {eventsOnSelectedDate.map(e => (
                            <div key={e.id} className="flex items-center justify-between p-3 rounded-lg border border-zinc-100 bg-zinc-50">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${renderEventDot(e.type)}`} />
                                        <span className="text-sm font-medium text-zinc-900">{e.title}</span>
                                    </div>
                                    {e.description && <div className="text-xs text-zinc-500 mt-1 pl-4">{e.description}</div>}
                                </div>
                                <button 
                                    onClick={() => handleDeleteEvent(e.id)}
                                    className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
      </Modal>
    </div>
  );
}
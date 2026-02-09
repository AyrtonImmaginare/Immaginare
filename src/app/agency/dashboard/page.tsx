"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { 
  Users, 
  Clock, 
  Home, 
  AlertTriangle,
  CheckCircle,
  Bed,
  MapPin,
  Building2,
  ChevronDown,
  ChevronUp
} from "lucide-react";

type AbsentWorker = {
  id: string;
  name: string;
  lastName?: string;
  companyName?: string;
};

export default function AgencyDashboardDemo() {
  const { t } = useI18n();
  const [showAbsentList, setShowAbsentList] = useState(false);
  
  const demoData = {
    totalEmployees: 5,
    presentToday: 3,
    absentToday: 2,
    totalHoursThisWeek: 180,
    totalHousingLocations: 1,
    totalBeds: 12,
    occupiedBeds: 7,
    availableBeds: 5,
    activeIncidents: 3,
    resolvedIncidents: 2,
    absentWorkers: [
      { id: "1", name: "Juan", lastName: "García", companyName: "Constructora Madrid S.L." },
      { id: "2", name: "Carlos", lastName: "Rodríguez", companyName: "Reformas Express" },
    ] as AbsentWorker[]
  };

  return (
    <div className="space-y-6">
      {/* Métricas principales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          className={`p-5 cursor-pointer transition-colors border rounded-xl ${demoData.absentToday > 0 ? 'hover:bg-zinc-50 border-zinc-200' : 'border-transparent'}`}
          onClick={() => demoData.absentToday > 0 && setShowAbsentList(!showAbsentList)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-50 rounded-lg">
                <Users className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <p className="text-xs text-zinc-500">{t("absentToday")}</p>
                <p className="text-xl font-semibold text-zinc-900">{demoData.absentToday}</p>
              </div>
            </div>
            {demoData.absentToday > 0 && (
              showAbsentList ? <ChevronUp className="h-4 w-4 text-zinc-400" /> : <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </div>
        </div>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Users className="h-5 w-5 text-zinc-600" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("totalEmployees")}</p>
              <p className="text-xl font-semibold text-zinc-900">{demoData.totalEmployees}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("presentToday")}</p>
              <p className="text-xl font-semibold text-zinc-900">{demoData.presentToday}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-50 rounded-lg">
              <Clock className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("hoursThisWeek")}</p>
              <p className="text-xl font-semibold text-zinc-900">{demoData.totalHoursThisWeek}h</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de ausentes - Solo visible al hacer click */}
      {demoData.absentToday > 0 && showAbsentList && (
        <Card className="p-5 border-rose-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-rose-50 rounded-lg">
              <Users className="h-5 w-5 text-rose-600" />
            </div>
            <h3 className="font-medium text-zinc-900">{t("absentToday")}</h3>
            <span className="text-sm text-zinc-500">({demoData.absentToday})</span>
          </div>
          
          <div className="space-y-2">
            {demoData.absentWorkers.map((worker) => (
              <div key={worker.id} className="flex items-center justify-between p-3 bg-rose-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center text-rose-700 font-medium text-sm">
                    {worker.name.charAt(0)}{worker.lastName?.charAt(0) || ''}
                  </div>
                  <div>
                    <p className="font-medium text-zinc-900">{worker.name} {worker.lastName}</p>
                    {worker.companyName && (
                      <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Building2 className="h-3 w-3" />
                        {worker.companyName}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-xs px-2 py-1 bg-rose-200 text-rose-800 rounded">{t("absent")}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Resumen por secciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Alojamientos */}
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Home className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-medium text-zinc-900">{t("accommodations")}</h3>
              <p className="text-xs text-zinc-500">{demoData.totalHousingLocations} {t("activeLocations")}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-zinc-50 rounded-lg">
              <p className="text-lg font-semibold text-zinc-900">{demoData.totalBeds}</p>
              <p className="text-xs text-zinc-500">{t("totalBeds")}</p>
            </div>
            <div className="text-center p-3 bg-zinc-50 rounded-lg">
              <p className="text-lg font-semibold text-blue-600">{demoData.occupiedBeds}</p>
              <p className="text-xs text-zinc-500">{t("occupied")}</p>
            </div>
            <div className="text-center p-3 bg-zinc-50 rounded-lg">
              <p className="text-lg font-semibold text-emerald-600">{demoData.availableBeds}</p>
              <p className="text-xs text-zinc-500">{t("available")}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-600">
            <MapPin className="h-4 w-4 text-emerald-500" />
            <span>{demoData.availableBeds} {t("freeBedsMessage")}</span>
          </div>
        </Card>

        {/* Incidencias */}
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-amber-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-medium text-zinc-900">{t("incidentsLabel")}</h3>
              <p className="text-xs text-zinc-500">{demoData.activeIncidents + demoData.resolvedIncidents} {t("total")}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-rose-50 rounded-lg">
              <span className="text-sm text-zinc-600">{t("activeLabel")}</span>
              <span className="font-semibold text-rose-600">{demoData.activeIncidents}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
              <span className="text-sm text-zinc-600">{t("resolvedLabel")}</span>
              <span className="font-semibold text-emerald-600">{demoData.resolvedIncidents}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

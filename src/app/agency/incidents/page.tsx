"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Incident, getIncidents, Comment, createIncident, IncidentType, IncidentPriority } from "@/lib/agencyData";
import { getCurrentUserProfile } from "@/lib/supabaseClient";
import { Card, Button, Modal, Badge } from "@/components/ui";
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Filter, 
  Plus,
  Building2,
  Home,
  User,
  FileText,
  Banknote,
  Stethoscope,
  HelpCircle,
  MessageSquare,
  Send,
  XCircle
} from "lucide-react";

export default function IncidentsPage() {
  const { t } = useI18n();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  // Modal & Interaction
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  
  // Form state for new incident
  const [newIncident, setNewIncident] = useState({
    title: '',
    description: '',
    type: 'other' as IncidentType,
    priority: 'medium' as IncidentPriority,
    companyId: '',
    employeeId: '',
    housingId: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      const data = await getIncidents();
      setIncidents(data);
    } catch (error) {
      console.error('Error loading incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIncident = async () => {
    // Validación
    const errors: Record<string, string> = {};
    if (!newIncident.title.trim()) errors.title = t('titleRequired');
    if (!newIncident.description.trim()) errors.description = t('descriptionRequired');
    if (newIncident.title.trim().length < 3) errors.title = t('titleTooShort');
    if (newIncident.description.trim().length < 10) errors.description = t('descriptionTooShort');
    
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const currentUser = await getCurrentUserProfile();
      const incident = await createIncident({
        title: newIncident.title.trim(),
        description: newIncident.description.trim(),
        type: newIncident.type,
        priority: newIncident.priority,
        companyId: newIncident.companyId || undefined,
        employeeId: newIncident.employeeId || undefined,
        housingId: newIncident.housingId || undefined,
        createdBy: currentUser?.id
      });

      // Actualizar lista
      setIncidents(prev => [incident, ...prev]);
      
      // Cerrar modal y resetear formulario
      setIsCreateModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating incident:', error);
      alert(t('errorCreatingIncident'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewIncident({
      title: '',
      description: '',
      type: 'other',
      priority: 'medium',
      companyId: '',
      employeeId: '',
      housingId: ''
    });
    setFormErrors({});
  };

  const handleOpenIncident = (incident: Incident) => {
    setSelectedIncident(incident);
    setIsModalOpen(true);
    setNewComment("");
  };

  const handleCloseIncident = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedIncident) return;
    
    const updatedIncidents = incidents.map(inc => 
      inc.id === selectedIncident.id ? { ...inc, status: 'resolved' as const } : inc
    );
    setIncidents(updatedIncidents);
    setSelectedIncident({ ...selectedIncident, status: 'resolved' });
  };

  const handleAddComment = () => {
    if (!selectedIncident || !newComment.trim()) return;

    const comment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      author: 'Admin', // In real app, current user
      content: newComment,
      created_at: new Date().toISOString(),
      role: 'admin'
    };

    const updatedIncidents = incidents.map(inc => {
      if (inc.id === selectedIncident.id) {
        return {
          ...inc,
          comments: [...(inc.comments || []), comment],
          // Auto-move to in_progress if it was open and admin replies
          status: inc.status === 'open' ? 'in_progress' : inc.status
        } as Incident;
      }
      return inc;
    });

    setIncidents(updatedIncidents);
    const updatedSelected = updatedIncidents.find(i => i.id === selectedIncident.id) || null;
    setSelectedIncident(updatedSelected);
    setNewComment("");
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'open': return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return null;
    }
  };

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'voivodeship': return { icon: <FileText className="h-4 w-4" />, label: t('typeVoivodeship'), color: 'blue' };
      case 'payment': return { icon: <Banknote className="h-4 w-4" />, label: t('typePayment'), color: 'emerald' };
      case 'personal': return { icon: <User className="h-4 w-4" />, label: t('typePersonal'), color: 'amber' };
      case 'medical': return { icon: <Stethoscope className="h-4 w-4" />, label: t('typeMedical'), color: 'rose' };
      case 'other': return { icon: <HelpCircle className="h-4 w-4" />, label: t('typeOther'), color: 'zinc' };
      default: return { icon: <HelpCircle className="h-4 w-4" />, label: type, color: 'zinc' };
    }
  };

  const filteredIncidents = incidents.filter(inc => {
    if (filterPriority !== 'all' && inc.priority !== filterPriority) return false;
    if (filterStatus !== 'all' && inc.status !== filterStatus) return false;
    if (filterType !== 'all' && inc.type !== filterType) return false;
    return true;
  });

  if (loading) return <div className="p-8">{t("incidentsLoading")}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{t("incidentsTitle")}</h2>
          <p className="text-gray-500">{t("incidentsSubtitle")}</p>
        </div>
        <Button 
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("newIncident")}
        </Button>
      </div>

      <Card className="p-4 flex flex-wrap gap-4 items-center bg-white shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Filter className="h-4 w-4" />
          <span>{t("filters")}</span>
        </div>
        
        <select 
          className="border rounded-md px-3 py-1.5 text-sm bg-white outline-none focus:ring-2 focus:ring-emerald-500"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        >
          <option value="all">{t("priorityAll")}</option>
          <option value="high">{t("priorityHigh")}</option>
          <option value="medium">{t("priorityMedium")}</option>
          <option value="low">{t("priorityLow")}</option>
        </select>

        <select 
          className="border rounded-md px-3 py-1.5 text-sm bg-white outline-none focus:ring-2 focus:ring-emerald-500"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">{t("statusAll")}</option>
          <option value="open">{t("statusOpen")}</option>
          <option value="in_progress">{t("statusInProgress")}</option>
          <option value="resolved">{t("statusResolved")}</option>
        </select>

        <select 
          className="border rounded-md px-3 py-1.5 text-sm bg-white outline-none focus:ring-2 focus:ring-emerald-500"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">{t("typeAll")}</option>
          <option value="voivodeship">{t("typeVoivodeship")}</option>
          <option value="payment">{t("typePayment")}</option>
          <option value="personal">{t("typePersonal")}</option>
          <option value="medical">{t("typeMedical")}</option>
          <option value="other">{t("typeOther")}</option>
        </select>
      </Card>

      <div className="space-y-4">
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            {t("noIncidentsMatch")}
          </div>
        ) : (
          filteredIncidents.map((inc) => {
            const typeConfig = getTypeConfig(inc.type);
            return (
              <Card 
                key={inc.id} 
                className="p-0 hover:shadow-md transition-shadow cursor-pointer overflow-hidden border-l-4"
                style={{ borderLeftColor: inc.priority === 'high' ? '#ef4444' : inc.priority === 'medium' ? '#f97316' : '#10b981' }}
                onClick={() => handleOpenIncident(inc)}
              >
                <div className="p-4 flex flex-col md:flex-row gap-4 justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <Badge color={typeConfig.color as any}>
                        <div className="flex items-center gap-1">
                          {typeConfig.icon}
                          <span>{typeConfig.label}</span>
                        </div>
                      </Badge>
                      <span className="text-xs text-gray-400">• {new Date(inc.created_at).toLocaleDateString()}</span>
                      {inc.comments && inc.comments.length > 0 && (
                        <div className="flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                          <MessageSquare className="h-3 w-3" />
                          <span>{inc.comments.length}</span>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">{inc.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-1 mt-1">{inc.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {inc.employee && (
                        <div className="flex items-center gap-1 font-medium text-gray-700 bg-gray-50 px-2 py-1 rounded">
                          <User className="h-3 w-3" />
                          {inc.employee.name}
                        </div>
                      )}
                      {inc.company && (
                        <div className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {inc.company.name}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 md:border-l md:pl-6 md:w-48 shrink-0">
                    <div className="flex flex-col gap-2 w-full">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        {getStatusIcon(inc.status)}
                        <span className="capitalize">
                          {inc.status === 'open' ? t("statusOpen") : inc.status === 'in_progress' ? t("statusInProgress") : t("statusResolved")}
                        </span>
                      </div>
                      <div className={`text-xs font-semibold uppercase px-2 py-1 rounded w-fit ${getPriorityColor(inc.priority)}`}>
                        {inc.priority === 'high' ? t("priorityHigh") : inc.priority === 'medium' ? t("priorityMedium") : t("priorityLow")}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Create Incident Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          resetForm();
        }}
        title={t("createNewIncident")}
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("incidentTitle")} *
              </label>
              <input
                type="text"
                className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                  formErrors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={t("enterIncidentTitle")}
                value={newIncident.title}
                onChange={(e) => setNewIncident(prev => ({ ...prev, title: e.target.value }))}
              />
              {formErrors.title && (
                <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("description")} *
              </label>
              <textarea
                className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px] resize-none ${
                  formErrors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={t("enterIncidentDescription")}
                value={newIncident.description}
                onChange={(e) => setNewIncident(prev => ({ ...prev, description: e.target.value }))}
              />
              {formErrors.description && (
                <p className="text-red-500 text-sm mt-1">{formErrors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("type")}
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newIncident.type}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, type: e.target.value as IncidentType }))}
                >
                  <option value="voivodeship">{t("typeVoivodeship")}</option>
                  <option value="payment">{t("typePayment")}</option>
                  <option value="personal">{t("typePersonal")}</option>
                  <option value="medical">{t("typeMedical")}</option>
                  <option value="other">{t("typeOther")}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("priority")}
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newIncident.priority}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, priority: e.target.value as IncidentPriority }))}
                >
                  <option value="low">{t("priorityLow")}</option>
                  <option value="medium">{t("priorityMedium")}</option>
                  <option value="high">{t("priorityHigh")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("company")} (Opcional)
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder={t("selectCompany")}
                  value={newIncident.companyId}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, companyId: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("employee")} (Opcional)
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder={t("selectEmployee")}
                  value={newIncident.employeeId}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, employeeId: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("housing")} (Opcional)
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder={t("selectHousing")}
                value={newIncident.housingId}
                onChange={(e) => setNewIncident(prev => ({ ...prev, housingId: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="secondary"
              onClick={() => {
                setIsCreateModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              {t("cancel")}
            </Button>
            <Button
              onClick={handleCreateIncident}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("creating")}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("createIncident")}
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Incident Detail Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedIncident?.title || t("incidentDetail")}
      >
        {selectedIncident && (
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            {/* Header Info */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
              <div className="flex justify-between items-start">
                 <div className="flex items-center gap-2">
                    <Badge color={getTypeConfig(selectedIncident.type).color as any}>
                      {getTypeConfig(selectedIncident.type).label}
                    </Badge>
                    <span className="text-xs text-gray-400">{new Date(selectedIncident.created_at).toLocaleString()}</span>
                 </div>
                 {selectedIncident.status !== 'resolved' && (
                   <Button 
                    variant="secondary" 
                    size="sm" 
                    className="h-7 text-xs bg-white border-gray-200 hover:bg-green-50 hover:text-green-700 hover:border-green-200"
                    onClick={handleCloseIncident}
                   >
                     <CheckCircle2 className="h-3 w-3 mr-1" />
                     {t("markResolved")}
                   </Button>
                 )}
              </div>
              
              <p className="text-gray-800 text-sm leading-relaxed">
                {selectedIncident.description}
              </p>

              <div className="flex items-center gap-4 text-xs pt-2 border-t border-gray-200">
                <div className="flex items-center gap-1 text-gray-600">
                  <User className="h-3 w-3" />
                  <span className="font-medium">{selectedIncident.employee?.name || t("unassigned")}</span>
                </div>
                {selectedIncident.company && (
                  <div className="flex items-center gap-1 text-gray-500">
                    <Building2 className="h-3 w-3" />
                    <span>{selectedIncident.company.name}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                {t("historyAndComments")}
              </h4>
              
              <div className="space-y-4 mb-4">
                {selectedIncident.comments?.map((comment) => (
                  <div key={comment.id} className={`flex gap-3 ${comment.role === 'admin' ? 'flex-row-reverse' : ''}`}>
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      comment.role === 'admin' ? 'bg-emerald-100 text-emerald-700' : 
                      comment.role === 'system' ? 'bg-gray-200 text-gray-600' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {comment.author.charAt(0)}
                    </div>
                    <div className={`flex flex-col max-w-[80%] ${comment.role === 'admin' ? 'items-end' : 'items-start'}`}>
                      <div className={`px-4 py-2 rounded-2xl text-sm ${
                        comment.role === 'admin' ? 'bg-emerald-50 text-emerald-900 rounded-tr-none' : 
                        comment.role === 'system' ? 'bg-gray-100 text-gray-600 text-xs italic' : 'bg-blue-50 text-blue-900 rounded-tl-none'
                      }`}>
                        {comment.content}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 px-1">
                        {comment.author} • {new Date(comment.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  </div>
                ))}
                
                {(!selectedIncident.comments || selectedIncident.comments.length === 0) && (
                  <div className="text-center text-gray-400 text-xs py-4 italic">
                    {t("noCommentsYet")}
                  </div>
                )}
              </div>

              {/* Add Comment Input */}
              {selectedIncident.status !== 'resolved' && (
                <div className="flex gap-2 items-end pt-2 border-t border-gray-100">
                  <div className="relative flex-1">
                    <textarea
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px] resize-none"
                      placeholder={t("writeReply")}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="h-[80px] w-12 flex items-center justify-center bg-emerald-600 hover:bg-emerald-700"
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

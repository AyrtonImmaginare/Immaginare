"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Recruitment, getRecruitmentCandidates, createRecruitmentCandidate, updateRecruitmentStatus, uploadRecruitmentFile } from "@/lib/agencyData";
import { getCurrentUserProfile } from "@/lib/supabaseClient";
import { Card, Button, Modal, Badge, Input } from "@/components/ui";
import { UserPlus, Upload, Eye, FileText, Calendar, User, CreditCard } from "lucide-react";

type RecruitmentStatus = 'pending' | 'in_process' | 'ready' | 'cancelled';

interface FormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  passport_number: string;
  highschool_graduation_date: string;
  poland_entry_date: string;
  program_position: string;
  passport_photo_file?: File;
  highschool_diploma_file?: File;
}

export default function RecruitmentPage() {
  const { t } = useI18n();
  const [candidates, setCandidates] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    first_name: "",
    last_name: "",
    birth_date: "",
    passport_number: "",
    highschool_graduation_date: "",
    poland_entry_date: "",
    program_position: ""
  });

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      console.log('Loading recruitment candidates...');
      const data = await getRecruitmentCandidates();
      console.log('Candidates loaded:', data);
      setCandidates(data);
    } catch (error) {
      console.error("Error loading candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      birth_date: "",
      passport_number: "",
      highschool_graduation_date: "",
      poland_entry_date: "",
      program_position: ""
    });
    setIsSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      console.log('Creating recruitment candidate with data:', formData);
      let passport_photo_url = "";
      let highschool_diploma_url = "";

      // Upload passport photo if provided
      if (formData.passport_photo_file) {
        console.log('Uploading passport photo...');
        passport_photo_url = await uploadRecruitmentFile(
          formData.passport_photo_file,
          "passports"
        );
        console.log('Passport photo uploaded:', passport_photo_url);
      }

      // Upload highschool diploma if provided
      if (formData.highschool_diploma_file) {
        console.log('Uploading highschool diploma...');
        highschool_diploma_url = await uploadRecruitmentFile(
          formData.highschool_diploma_file,
          "highschool_diplomas"
        );
        console.log('Highschool diploma uploaded:', highschool_diploma_url);
      }

      console.log('Creating candidate in database...');
      const newCandidate = await createRecruitmentCandidate({
        first_name: formData.first_name,
        last_name: formData.last_name,
        birth_date: formData.birth_date,
        passport_number: formData.passport_number,
        highschool_graduation_date: formData.highschool_graduation_date,
        poland_entry_date: formData.poland_entry_date,
        program_position: formData.program_position,
        passport_photo_url: passport_photo_url || undefined,
        highschool_diploma_url: highschool_diploma_url || undefined,
      });

      console.log('Candidate created successfully:', newCandidate);
      setCandidates([...candidates, newCandidate]);
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error creating candidate:", error);
      alert(t("errorCreatingCandidate"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (candidateId: string, newStatus: RecruitmentStatus) => {
    try {
      await updateRecruitmentStatus(candidateId, newStatus);
      setCandidates(candidates.map(candidate => 
        candidate.id === candidateId ? { ...candidate, status: newStatus } : candidate
      ));
    } catch (error) {
      console.error("Error updating status:", error);
      alert(t("errorUpdatingStatus"));
    }
  };

  const getStatusBadge = (status: RecruitmentStatus) => {
    const statusConfig = {
      pending: { color: "amber", label: t("statusPending") },
      in_process: { color: "blue", label: t("statusInProcess") },
      ready: { color: "emerald", label: t("statusReady") },
      cancelled: { color: "rose", label: t("statusCancelled") }
    };
    
    const config = statusConfig[status];
    return <Badge color={config.color as any}>{config.label}</Badge>;
  };

  const canTransitionTo = (currentStatus: RecruitmentStatus, targetStatus: RecruitmentStatus) => {
    if (currentStatus === targetStatus) return false;
    if (targetStatus === "cancelled") return true;
    
    const transitions = {
      pending: ["in_process", "cancelled"],
      in_process: ["ready", "cancelled"],
      ready: ["cancelled"],
      cancelled: []
    };
    
    return transitions[currentStatus]?.includes(targetStatus) || false;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof FormData) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, [field]: file }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{t("loading")}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{t("agencyRecruitment")}</h2>
          <p className="text-gray-500">{t("recruitmentSubtitle")}</p>
        </div>
        <Button 
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => setIsModalOpen(true)}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          {t("newCandidate")}
        </Button>
      </div>

      {/* Candidates List */}
      <div className="space-y-4">
        {candidates.length === 0 ? (
          <Card className="p-8 text-center">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{t("noCandidates")}</p>
            <Button 
              className="mt-4 bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setIsModalOpen(true)}
            >
              {t("addFirstCandidate")}
            </Button>
          </Card>
        ) : (
          candidates.map((candidate) => (
            <Card 
              key={candidate.id} 
              className="p-0 hover:shadow-md transition-shadow cursor-pointer overflow-hidden border-l-4"
              style={{ borderLeftColor: candidate.status === 'ready' ? '#10b981' : candidate.status === 'in_process' ? '#3b82f6' : candidate.status === 'cancelled' ? '#ef4444' : '#f59e0b' }}
            >
              <div className="p-4 flex flex-col md:flex-row gap-4 justify-between">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    {getStatusBadge(candidate.status)}
                    <span className="text-xs text-gray-400">• {new Date(candidate.created_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {candidate.first_name} {candidate.last_name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        <User className="h-3 w-3 inline mr-1" />
                        {candidate.program_position}
                      </p>
                    </div>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>
                        <Calendar className="h-3 w-3 inline mr-1" />
                        {t("birthDate")}: {new Date(candidate.birth_date).toLocaleDateString()}
                      </p>
                      <p>
                        <CreditCard className="h-3 w-3 inline mr-1" />
                        {t("passportNumber")}: {candidate.passport_number}
                      </p>
                      {candidate.passport_photo_url && (
                        <p>
                          <FileText className="h-3 w-3 inline mr-1" />
                          {t("hasPassportPhoto")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 items-start">
                  {canTransitionTo(candidate.status, "in_process") && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(candidate.id, "in_process");
                      }}
                    >
                      {t("markInProcess")}
                    </Button>
                  )}
                  {canTransitionTo(candidate.status, "ready") && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(candidate.id, "ready");
                      }}
                    >
                      {t("markReady")}
                    </Button>
                  )}
                  {canTransitionTo(candidate.status, "cancelled") && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-rose-600 hover:text-rose-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(candidate.id, "cancelled");
                      }}
                    >
                      {t("cancel")}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create Candidate Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={t("newCandidate")}
      >
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={t("firstName")}
              value={formData.first_name}
              onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
              required
            />
            <Input
              label={t("lastName")}
              value={formData.last_name}
              onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
              required
            />
          </div>

          <Input
            label={t("birthDate")}
            type="date"
            value={formData.birth_date}
            onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
            required
          />

          <Input
            label={t("passportNumber")}
            value={formData.passport_number}
            onChange={(e) => setFormData(prev => ({ ...prev, passport_number: e.target.value }))}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={t("highschoolGraduationDate")}
              type="date"
              value={formData.highschool_graduation_date}
              onChange={(e) => setFormData(prev => ({ ...prev, highschool_graduation_date: e.target.value }))}
              required
            />
            <Input
              label={t("polandEntryDate")}
              type="date"
              value={formData.poland_entry_date}
              onChange={(e) => setFormData(prev => ({ ...prev, poland_entry_date: e.target.value }))}
              required
            />
          </div>

          <Input
            label={t("programPosition")}
            value={formData.program_position}
            onChange={(e) => setFormData(prev => ({ ...prev, program_position: e.target.value }))}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("passportPhoto")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "passport_photo_file")}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("highschoolDiploma")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "highschool_diploma_file")}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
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
                  <UserPlus className="h-4 w-4 mr-2" />
                  {t("createCandidate")}
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Printer, Receipt, User, FileText, Activity, Plus, Stethoscope, Download, ShieldCheck, AlertTriangle, Pencil, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import type { Patient, VisitWithServices, ClinicalAssessment, PatientConsent, FallRiskAssessment } from '@/lib/supabase/types'

import { PrintableInvoiceModal } from '@/components/billing/printable-invoice-modal'
import { StoredVisit, getPatients, getVisits, getPatientAssessments, addPatientAssessment, getAssessments, getPatientConsent, getFallRiskAssessments, saveFallRiskAssessment, type PatientAssessment } from '@/lib/data-store'
import { getAssessmentPdfUrl } from '@/lib/whatsapp'
import { FallRiskCard, createDefaultFallRiskCriteria, computeSuspectedFallRisk, type FallRiskCriteria } from '@/components/billing/fall-risk-card'

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [visits, setVisits] = useState<VisitWithServices[]>([])
  const [assessments, setAssessments] = useState<PatientAssessment[]>([])
  const [clinicalAssessments, setClinicalAssessments] = useState<ClinicalAssessment[]>([])
  const [consent, setConsent] = useState<PatientConsent | null>(null)
  const [fallRisks, setFallRisks] = useState<FallRiskAssessment[]>([])
  const [editingFallRisk, setEditingFallRisk] = useState<FallRiskAssessment | null>(null)
  const [fallRiskModalOpen, setFallRiskModalOpen] = useState(false)
  const [fallRiskCriteria, setFallRiskCriteria] = useState<FallRiskCriteria>(createDefaultFallRiskCriteria())
  const [fallRiskOffline, setFallRiskOffline] = useState(false)
  const [fallRiskSuspected, setFallRiskSuspected] = useState<'YES' | 'NO'>('NO')
  const [fallRiskSaving, setFallRiskSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [modalVisit, setModalVisit] = useState<StoredVisit | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Assessment Modal State
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false)
  const [assForm, setAssForm] = useState({ pain_vas: '6', mobility_score: '65', functional_score: '70', primary_complaint: '', notes: '' })
  const [assSaving, setAssSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      let patientData: Patient | null = null
      let visitList: VisitWithServices[] = []
      try {
        const supabase = createClient()
        const [{ data: p }, { data: v }] = await Promise.all([
          supabase.from('patients').select('*').eq('id', id).single(),
          supabase.from('visits').select('*, visit_services(*), patients(full_name,uid,age,gender,phone)').eq('patient_id', id).order('visit_date', { ascending: false }),
        ])
        if (p) patientData = p as Patient
        if (v && v.length > 0) visitList = v as VisitWithServices[]
      } catch (e) {
        console.warn('Supabase fetch failed or offline, checking local store', e)
      }

      // Local store fallback ensuring cross-clinic patients & visits are 100% visible
      if (!patientData) {
        const localPatients = await getPatients()
        const found = localPatients.find((p: any) => p.id === id || p.uid === id)
        if (found) {
          patientData = {
            id: found.id,
            uid: found.uid,
            full_name: (found as any).full_name || (found as any).name || 'Patient',
            phone: found.phone,
            email: found.email || null,
            age: found.age,
            gender: found.gender,
            blood_group: found.blood_group || null,
            address: found.address || null,
            medical_notes: found.medical_notes || null,
            created_at: found.created_at,
            updated_at: found.created_at,
          }
        }
      }

      if (visitList.length === 0) {
        const allVisits = await getVisits()
        const localVisits = allVisits.filter((v: any) => v.patient_id === id || v.patient_uid === id)
        if (localVisits.length > 0) {
          visitList = localVisits.map((lv: any) => ({
            id: lv.id,
            patient_id: lv.patient_id,
            doctor_id: lv.doctor_id,
            centre_id: lv.centre_id,
            bill_number: lv.bill_number,
            visit_date: lv.visit_date,
            subtotal: lv.subtotal,
            discount: lv.discount,
            tax: 0,
            total: lv.total,
            payment_mode: lv.payment_mode,
            payment_status: lv.payment_status,
            notes: null,
            created_at: lv.created_at,
            doctor_name: lv.doctor_name,
            centre_name: lv.centre_name,
            patients: patientData ? {
              full_name: patientData.full_name,
              uid: patientData.uid,
              age: patientData.age,
              gender: patientData.gender,
              phone: patientData.phone,
            } : undefined,
            visit_services: (lv.items || []).map((it: any) => ({
              id: it.id || Math.random().toString(),
              visit_id: lv.id,
              service_id: it.service_id,
              service_name: it.service_name,
              price: it.price,
              quantity: it.quantity,
              total: it.total,
              created_at: lv.created_at,
            })),
          })) as any
        }
      }

      setPatient(patientData)
      setVisits(visitList)
      
      const assList = await getPatientAssessments(id)
      setAssessments(assList)

      const cAssList = await getAssessments(id)
      setClinicalAssessments(cAssList)

      const [cConsent, frList] = await Promise.all([
        getPatientConsent(patientData?.uid || id).catch(() => null),
        getFallRiskAssessments(patientData?.uid || id).catch(() => []),
      ])
      setConsent(cConsent)
      setFallRisks(frList)

      setLoading(false)
    }
    load()
  }, [id])

  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!patient) return
    setAssSaving(true)
    try {
      await addPatientAssessment({
        patient_id: patient.id,
        pain_vas: Number(assForm.pain_vas),
        mobility_score: Number(assForm.mobility_score),
        functional_score: Number(assForm.functional_score),
        primary_complaint: assForm.primary_complaint || 'Physical Therapy Evaluation',
        notes: assForm.notes || null,
      })
      const updated = await getPatientAssessments(patient.id)
      setAssessments(updated)
      setAssessmentModalOpen(false)
    } catch (err) {
      console.error('Failed to save assessment:', err)
    } finally {
      setAssSaving(false)
    }
  }

  const openFallRiskEditor = (record?: FallRiskAssessment) => {
    if (!patient) return
    if (record) {
      setEditingFallRisk(record)
      setFallRiskCriteria(record.criteria || createDefaultFallRiskCriteria(patient.age))
      setFallRiskOffline(record.status === 'offline_pending' || Boolean(record.recorded_offline))
      setFallRiskSuspected(record.suspected_fall_risk || computeSuspectedFallRisk(record.criteria || createDefaultFallRiskCriteria(patient.age)))
    } else {
      const defaults = createDefaultFallRiskCriteria(patient.age)
      setEditingFallRisk(null)
      setFallRiskCriteria(defaults)
      setFallRiskOffline(false)
      setFallRiskSuspected(computeSuspectedFallRisk(defaults))
    }
    setFallRiskModalOpen(true)
  }

  const handleSaveFallRiskEdit = async () => {
    if (!patient) return
    setFallRiskSaving(true)
    try {
      await saveFallRiskAssessment({
        ...(editingFallRisk ? { id: editingFallRisk.id, visit_id: editingFallRisk.visit_id, bill_number: editingFallRisk.bill_number } : {}),
        patient_id: patient.id,
        patient_uid: patient.uid,
        patient_name: patient.full_name,
        patient_age: patient.age,
        patient_gender: patient.gender,
        assessment_date: editingFallRisk?.assessment_date || new Date().toISOString().split('T')[0],
        status: fallRiskOffline ? 'offline_pending' : 'completed',
        recorded_offline: fallRiskOffline,
        criteria: fallRiskCriteria,
        suspected_fall_risk: fallRiskOffline ? null : fallRiskSuspected,
      })
      const refreshed = await getFallRiskAssessments(patient.uid || id)
      setFallRisks(refreshed)
      setFallRiskModalOpen(false)
    } catch (err) {
      console.error('Failed to update fall risk:', err)
    } finally {
      setFallRiskSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" /></div>
  if (!patient) return <div className="p-6 text-center text-muted-foreground">Patient not found</div>

  const latestAssessment = assessments[0]

  const infoRows = [
    ['Patient ID', patient.uid], ['Full Name', patient.full_name], ['Age', `${patient.age} years`],
    ['Gender', patient.gender], ['Blood Group', patient.blood_group ?? 'N/A'],
    ['Phone', patient.phone], ['Email', patient.email ?? 'N/A'], ['Address', patient.address ?? 'N/A'],
    ['Registered', formatDateTime(patient.created_at)],
  ]

  const openPrintModal = (v: VisitWithServices) => {
    const converted: StoredVisit = {
      id: v.id,
      bill_number: v.bill_number,
      patient_id: patient.id,
      patient_uid: patient.uid,
      patient_name: patient.full_name,
      patient_phone: patient.phone,
      patient_age: patient.age,
      patient_gender: patient.gender,
      doctor_id: v.doctor_id || undefined,
      doctor_name: v.doctor_name || undefined,
      doctor_specialization: null,
      centre_id: v.centre_id || undefined,
      centre_name: v.centre_name || undefined,
      centre_address: null,
      centre_phone: null,
      items: (v.visit_services || []).map((s: any) => ({
        id: s.id,
        service_id: s.service_id,
        service_name: s.service_name,
        price: Number(s.price) || 0,
        quantity: Number(s.quantity) || 1,
        total: Number(s.total) || 0,
      })),
      subtotal: Number(v.subtotal) || 0,
      discount: Number(v.discount) || 0,
      total: Number(v.total) || 0,
      payment_mode: (v.payment_mode as any) || 'Cash',
      payment_status: 'Paid',
      visit_date: v.visit_date,
      created_at: v.created_at,
    }
    setModalVisit(converted)
    setModalOpen(true)
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{patient.full_name}</h1>
            <p className="text-sm text-muted-foreground font-mono">{patient.uid}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" className="border-blue-300 text-blue-700 bg-blue-50/50 font-bold" onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=physiotherapy`)}>
            <Stethoscope className="h-4 w-4 mr-1.5 text-blue-600" /> + New Physio Assessment
          </Button>
          <Button variant="outline" className="border-purple-300 text-purple-700 bg-purple-50/50 font-bold" onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=neurotherapy`)}>
            <Activity className="h-4 w-4 mr-1.5 text-purple-600" /> + New Neuro Assessment
          </Button>
          <Button variant="outline" onClick={() => router.push(`/patients/${patient.id}/report`)}>
            <FileText className="h-4 w-4 mr-1.5 text-slate-600" /> View Report Card
          </Button>
          <Button onClick={() => router.push(`/billing?patientId=${patient.id}`)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <Receipt className="h-4 w-4 mr-1.5" /> New Bill
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" />Patient Info</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {infoRows.map(([label, val]) => (
              <div key={label} className="flex justify-between text-sm gap-2">
                <span className="text-muted-foreground flex-shrink-0">{label}</span>
                <span className="font-medium text-right text-gray-900 break-all">{val}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Clinical Assessments & Diagnostic Reports Card */}
        <Card className="lg:col-span-1 border-blue-200/80 shadow-xs rounded-2xl bg-white overflow-hidden">
          <CardHeader className="pb-3 border-b bg-blue-50/50 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-blue-950 flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                Assessment Journey ({clinicalAssessments.length})
              </CardTitle>
              <div className="flex gap-1">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-[10px] h-6 px-2 rounded-lg border-blue-300 text-blue-700 bg-white hover:bg-blue-50 font-bold"
                  onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=physiotherapy`)}
                >
                  + Physio
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-[10px] h-6 px-2 rounded-lg border-purple-300 text-purple-700 bg-white hover:bg-purple-50 font-bold"
                  onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=neurotherapy`)}
                >
                  + Neuro
                </Button>
              </div>
            </div>

            {/* Pain Recovery Journey Indicator */}
            {clinicalAssessments.length > 1 && (
              <div className="bg-white p-2 rounded-xl border border-blue-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 font-medium">Pain Progress:</span>
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="text-rose-600">Day 1: {clinicalAssessments[clinicalAssessments.length - 1].vas_score ?? 'N/A'}/10</span>
                  <span className="text-slate-400">➔</span>
                  <span className="text-emerald-600">Latest: {clinicalAssessments[0].vas_score ?? 'N/A'}/10</span>
                  {clinicalAssessments[clinicalAssessments.length - 1].vas_score != null && clinicalAssessments[0].vas_score != null && clinicalAssessments[clinicalAssessments.length - 1].vas_score! > clinicalAssessments[0].vas_score! && (
                    <Badge className="bg-emerald-100 text-emerald-800 border-none text-[9px] px-1 py-0 ml-0.5">
                      Improving
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {clinicalAssessments.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-500 space-y-2">
                <p>No formal assessment logged yet.</p>
                <div className="flex gap-2 justify-center">
                  <Button size="sm" variant="outline" className="text-[11px] h-7 rounded-lg" onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=physiotherapy`)}>
                    + Physio
                  </Button>
                  <Button size="sm" variant="outline" className="text-[11px] h-7 rounded-lg" onClick={() => router.push(`/patients/${patient.id}/assessment?mode=new&type=neurotherapy`)}>
                    + Neuro
                  </Button>
                </div>
              </div>
            ) : (
              clinicalAssessments.map((ass, idx) => (
                <div key={ass.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 text-xs hover:border-blue-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Badge className={ass.type === 'physiotherapy' ? 'bg-blue-100 text-blue-800 text-[10px]' : 'bg-purple-100 text-purple-800 text-[10px]'}>
                        {ass.type === 'physiotherapy' ? '🩺 Physio' : '🧠 Neuro'}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] font-bold text-slate-600 bg-white border-slate-300">
                        {ass.data?.assessment_stage || (idx === clinicalAssessments.length - 1 ? 'Baseline' : `Session ${clinicalAssessments.length - idx}`)}
                      </Badge>
                      {ass.status === 'draft' && (
                        <Badge className="bg-amber-500 text-white border-none text-[9px] px-1.5 py-0 font-bold">
                          DRAFT
                        </Badge>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono font-semibold">{ass.assessment_date}</span>
                  </div>

                  <div>
                    <span className="font-bold text-slate-900 block truncate">
                      {ass.data?.clinical_diagnosis || ass.data?.main_problem || 'Clinical Assessment Logged'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Dr. {ass.doctor_name || 'Clinical Specialist'} • VAS Pain: <span className="font-bold text-rose-600">{ass.vas_score ?? 'N/A'}/10</span>
                    </span>
                  </div>

                  {ass.data?.treatment_modalities?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {ass.data.treatment_modalities.slice(0, 3).map((m: string) => (
                        <Badge key={m} variant="secondary" className="bg-white text-slate-700 border text-[9px] px-1.5 py-0">{m}</Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 mt-1">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => window.open(`${getAssessmentPdfUrl(ass, patient)}&print=true`, '_blank')}
                      className="h-7 px-2.5 text-[11px] font-bold text-slate-700 border-slate-300 hover:bg-slate-100"
                    >
                      <Download className="w-3 h-3 text-blue-600 mr-1" /> PDF
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => router.push(`/patients/${patient.id}/assessment?assessmentId=${ass.id}&mode=edit`)}
                      className="h-7 px-2.5 text-[11px] font-bold text-amber-700 border-amber-200 hover:bg-amber-50"
                    >
                      <Pencil className="w-3 h-3 mr-1" /> {ass.status === 'draft' ? 'Complete' : 'Edit'}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => router.push(`/patients/${patient.id}/assessment?assessmentId=${ass.id}`)}
                      className="flex-1 h-7 text-[11px] font-bold text-blue-700 border-blue-200 hover:bg-blue-50"
                    >
                      View Report ({ass.assessment_date}) →
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* DPDP Consent & Fall Risk Screening Cards */}
        <Card className="border-emerald-200/80 bg-emerald-50/20">
          <CardHeader className="py-3 px-4 border-b border-emerald-100">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Treatment Consent (DPDP Act)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 text-xs space-y-2">
            {consent?.consent_given ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge className="bg-emerald-600 text-white text-[10px]">Active for Treatment</Badge>
                  <span className="text-[10px] font-mono text-slate-500">{consent.consent_version}</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Recorded on {formatDateTime(consent.consented_at)} by {consent.verified_by || 'Front Desk'}.
                </p>
                {consent.signature_data_url && (
                  <img src={consent.signature_data_url} alt="Patient Consent Signature" className="h-12 bg-white border rounded-lg p-1 object-contain" />
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">No digital DPDP consent logged yet (pre-update patient).</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200/80 bg-amber-50/15">
          <CardHeader className="py-3 px-4 border-b border-amber-100 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" /> Fall Risk Screenings ({fallRisks.length})
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => openFallRiskEditor()} className="h-6 px-2 text-[10px] font-bold border-amber-300 text-amber-800 hover:bg-amber-50">
              + Screen
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5 text-xs">
            {fallRisks.length === 0 ? (
              <p className="text-[11px] text-slate-500">No fall risk screening recorded yet.</p>
            ) : (
              fallRisks.map((fr) => (
                <div key={fr.id} className="p-2.5 bg-white border rounded-xl flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      {fr.status === 'offline_pending' ? (
                        <Badge className="bg-amber-500 text-white text-[10px] gap-1">
                          <Clock className="w-3 h-3" /> Recorded Offline
                        </Badge>
                      ) : fr.suspected_fall_risk === 'YES' ? (
                        <Badge className="bg-red-600 text-white text-[10px]">Fall Risk: YES</Badge>
                      ) : (
                        <Badge className="bg-emerald-600 text-white text-[10px]">Fall Risk: NO</Badge>
                      )}
                      {fr.bill_number && <span className="font-mono text-[10px] text-slate-500">{fr.bill_number}</span>}
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono">{fr.assessment_date}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => openFallRiskEditor(fr)} className="h-7 px-2 text-[11px] font-bold border-amber-200 text-amber-800 hover:bg-amber-50">
                    <Pencil className="w-3 h-3 mr-1" /> {fr.status === 'offline_pending' ? 'Complete' : 'Edit'}
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-semibold text-gray-900">Visit History ({visits.length})</h2>
          {visits.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                No visits yet
                <br />
                <Button className="mt-4" size="sm" onClick={() => router.push(`/billing?patientId=${patient.id}`)}>Create First Bill</Button>
              </CardContent>
            </Card>
          ) : visits.map(v => (
            <Card key={v.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3 gap-2 flex-wrap">
                  <div>
                    <p className="font-mono text-sm font-semibold text-blue-600">{v.bill_number}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(v.visit_date)}</p>
                    {v.doctor_name && <p className="text-xs text-muted-foreground">Dr. {v.doctor_name}{v.centre_name ? ` - ${v.centre_name}` : ''}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{v.payment_mode}</Badge>
                    <Button size="sm" variant="outline" className="no-print" onClick={() => openPrintModal(v)}>
                      <Printer className="h-3 w-3 mr-1" />Print
                    </Button>
                  </div>
                </div>
                <table className="w-full text-xs mb-3">
                  <thead><tr className="text-left text-muted-foreground border-b"><th className="pb-1">Service</th><th className="pb-1 text-center">Qty</th><th className="pb-1 text-right">Amount</th></tr></thead>
                  <tbody>{v.visit_services?.map(s => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-1">{s.service_name}</td>
                      <td className="py-1 text-center">{s.quantity}</td>
                      <td className="py-1 text-right">{formatCurrency(s.price * s.quantity)}</td>
                    </tr>
                  ))}</tbody>
                </table>
                <div className="text-sm space-y-1 text-right">
                  <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(v.subtotal)}</span></div>
                  {v.discount > 0 && <div className="flex justify-between text-red-600"><span>Discount</span><span>- {formatCurrency(v.discount)}</span></div>}
                  <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-1"><span>Total</span><span>{formatCurrency(v.total)}</span></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <PrintableInvoiceModal
        visit={modalVisit}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />

      {/* Log / Update Assessment Modal */}
      <Dialog open={assessmentModalOpen} onOpenChange={setAssessmentModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Activity className="w-5 h-5 text-blue-600" />
              Log Clinical Assessment & VAS Score
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveAssessment} className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="complaint" className="text-xs">Primary Complaint / Symptom</Label>
              <Input
                id="complaint"
                value={assForm.primary_complaint}
                onChange={e => setAssForm(p => ({ ...p, primary_complaint: e.target.value }))}
                placeholder="e.g. Lower Back Pain, Cervical Spondylosis"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="vas" className="text-xs font-semibold">Pain (VAS 0-10)</Label>
                <Input
                  id="vas"
                  type="number"
                  min={0}
                  max={10}
                  value={assForm.pain_vas}
                  onChange={e => setAssForm(p => ({ ...p, pain_vas: e.target.value }))}
                  className="text-xs font-bold text-blue-600"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="mob" className="text-xs font-semibold">Mobility (0-100)</Label>
                <Input
                  id="mob"
                  type="number"
                  min={0}
                  max={100}
                  value={assForm.mobility_score}
                  onChange={e => setAssForm(p => ({ ...p, mobility_score: e.target.value }))}
                  className="text-xs font-bold text-emerald-600"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="func" className="text-xs font-semibold">Func. (0-100)</Label>
                <Input
                  id="func"
                  type="number"
                  min={0}
                  max={100}
                  value={assForm.functional_score}
                  onChange={e => setAssForm(p => ({ ...p, functional_score: e.target.value }))}
                  className="text-xs font-bold text-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ass_notes" className="text-xs">Clinical Evaluation Notes</Label>
              <Textarea
                id="ass_notes"
                value={assForm.notes}
                onChange={e => setAssForm(p => ({ ...p, notes: e.target.value }))}
                placeholder="Observations, range of motion improvements, or therapy notes..."
                rows={3}
                className="text-xs"
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAssessmentModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={assSaving} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                {assSaving ? 'Saving...' : 'Save Assessment Scores'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={fallRiskModalOpen} onOpenChange={setFallRiskModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Fall Risk Assessment</DialogTitle>
          </DialogHeader>
          <FallRiskCard
            patientName={patient.full_name}
            patientAge={patient.age}
            patientGender={patient.gender}
            criteria={fallRiskCriteria}
            onCriteriaChange={setFallRiskCriteria}
            recordedOffline={fallRiskOffline}
            onRecordedOfflineChange={setFallRiskOffline}
            suspectedOverride={fallRiskSuspected}
            onSuspectedOverrideChange={setFallRiskSuspected}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFallRiskModalOpen(false)}>Cancel</Button>
            <Button type="button" onClick={handleSaveFallRiskEdit} disabled={fallRiskSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
              {fallRiskSaving ? 'Saving...' : 'Save Fall Risk Assessment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
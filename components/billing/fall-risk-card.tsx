'use client'

import React from 'react'
import { AlertTriangle, CheckCircle2, ClipboardList, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { FallRiskAssessment } from '@/lib/supabase/types'

export type FallRiskCriteria = FallRiskAssessment['criteria']

export const FALL_RISK_QUESTIONS: Array<{
  key: keyof FallRiskCriteria
  label: string
  invertRisk?: boolean // true for "Cognitive status : INTACT" where NO = risk
}> = [
  { key: 'history_of_fall_6m', label: 'History of fall in the last 6 months' },
  { key: 'taking_risk_medication', label: "Taking any medication (Sedatives, Anti-Depressants, Anti-Parkinson's, Diuretics, Hypnotics etc.)" },
  { key: 'use_of_walking_aids', label: 'Use of any walking aids (walker, crutches, stick, manual support etc.)' },
  { key: 'cognitive_status_intact', label: 'Cognitive status : INTACT', invertRisk: true },
  { key: 'vertigo_dizziness', label: 'Vertigo / Dizziness' },
  { key: 'vision_impairments', label: 'Vision Impairments' },
  { key: 'child_below_15', label: 'Children of below 15 years of age' },
  { key: 'elderly_above_60', label: 'Elderly above 60 years of age' },
  { key: 'difficulty_performing_adls', label: 'Any patient with difficulty in performing ADLs' },
  { key: 'pregnant_female', label: 'Pregnant Female' },
  { key: 'chronic_pain_balance_issues', label: 'Patient with chronic pain (enough to cause balance issues)' },
  { key: 'drugs_alcohol_dependency', label: 'Patient suspected of drugs and or alcohol dependency' },
  { key: 'chemo_or_radiation_therapy', label: 'Patient receiving chemo or radiation therapy' },
  { key: 'immuno_compromised', label: 'Immuno compromised patient' },
]

export function createDefaultFallRiskCriteria(age?: number): FallRiskCriteria {
  return {
    history_of_fall_6m: 'NO',
    taking_risk_medication: 'NO',
    use_of_walking_aids: 'NO',
    cognitive_status_intact: 'YES',
    vertigo_dizziness: 'NO',
    vision_impairments: 'NO',
    child_below_15: typeof age === 'number' && age > 0 && age < 15 ? 'YES' : 'NO',
    elderly_above_60: typeof age === 'number' && age > 60 ? 'YES' : 'NO',
    difficulty_performing_adls: 'NO',
    pregnant_female: 'NO',
    chronic_pain_balance_issues: 'NO',
    drugs_alcohol_dependency: 'NO',
    chemo_or_radiation_therapy: 'NO',
    immuno_compromised: 'NO',
  }
}

export function computeSuspectedFallRisk(criteria: FallRiskCriteria): 'YES' | 'NO' {
  for (const q of FALL_RISK_QUESTIONS) {
    const val = criteria[q.key]
    if (q.invertRisk) {
      if (val === 'NO') return 'YES'
    } else {
      if (val === 'YES') return 'YES'
    }
  }
  return 'NO'
}

interface FallRiskCardProps {
  patientName: string
  patientAge?: number
  patientGender?: string
  criteria: FallRiskCriteria
  onCriteriaChange: (updated: FallRiskCriteria) => void
  recordedOffline: boolean
  onRecordedOfflineChange: (offline: boolean) => void
  suspectedOverride: 'YES' | 'NO' | null
  onSuspectedOverrideChange: (val: 'YES' | 'NO') => void
  compact?: boolean
}

export function FallRiskCard({
  patientName,
  patientAge,
  patientGender,
  criteria,
  onCriteriaChange,
  recordedOffline,
  onRecordedOfflineChange,
  suspectedOverride,
  onSuspectedOverrideChange,
  compact = false,
}: FallRiskCardProps) {
  const autoSuspected = computeSuspectedFallRisk(criteria)
  const effectiveSuspected = suspectedOverride ?? autoSuspected

  const setAnswer = (key: keyof FallRiskCriteria, val: 'YES' | 'NO') => {
    const next = { ...criteria, [key]: val }
    onCriteriaChange(next)
    onSuspectedOverrideChange(computeSuspectedFallRisk(next))
  }

  return (
    <Card className="border-amber-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-white border-b border-amber-100 py-3.5 px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-600" />
            <div>
              <CardTitle className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Fall Risk Assessment (Pre-Invoice Screening)
              </CardTitle>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Patient: <strong className="text-slate-700">{patientName}</strong>
                {patientAge !== undefined ? ` • Age: ${patientAge}` : ''}
                {patientGender ? ` • ${patientGender}` : ''}
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-amber-200 cursor-pointer hover:bg-amber-50/60 transition-colors">
            <input
              type="checkbox"
              checked={recordedOffline}
              onChange={(e) => onRecordedOfflineChange(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
            />
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              Recorded Offline (Edit Later)
            </span>
          </label>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-3">
        {recordedOffline ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold">Marked as Recorded Offline — Pending Digital Entry</p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                You can proceed with creating the invoice now. Staff can update the full 14-point Fall Risk sheet later from the Patient Profile.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className={`border border-slate-200 rounded-xl overflow-hidden ${compact ? 'max-h-[340px] overflow-y-auto' : ''}`}>
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="text-left py-2 px-3 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      Tick (YES / NO) Wherever Applicable
                    </th>
                    <th className="w-16 text-center py-2 px-2 font-bold text-slate-700 uppercase text-[10px]">YES</th>
                    <th className="w-16 text-center py-2 px-2 font-bold text-slate-700 uppercase text-[10px]">NO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FALL_RISK_QUESTIONS.map((q) => {
                    const current = criteria[q.key]
                    const isRiskSelected = q.invertRisk ? current === 'NO' : current === 'YES'
                    return (
                      <tr key={q.key} className={isRiskSelected ? 'bg-amber-50/40' : 'hover:bg-slate-50/60'}>
                        <td className="py-2 px-3 text-slate-800 font-medium leading-snug">{q.label}</td>
                        <td className="py-1.5 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => setAnswer(q.key, 'YES')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                              current === 'YES'
                                ? q.invertRisk
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'bg-amber-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            YES
                          </button>
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => setAnswer(q.key, 'NO')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                              current === 'NO'
                                ? q.invertRisk
                                  ? 'bg-amber-600 text-white shadow-xs'
                                  : 'bg-slate-700 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            NO
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary Box matching PhysioNautics Sheet */}
            <div className={`rounded-xl p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              effectiveSuspected === 'YES'
                ? 'bg-red-50/70 border-red-200 text-red-900'
                : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            }`}>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  {effectiveSuspected === 'YES' ? (
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                  <span>Patient suspected of fall risk based on above criterias:</span>
                  <Badge className={effectiveSuspected === 'YES' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}>
                    {effectiveSuspected}
                  </Badge>
                </div>
                <p className="text-[11px] opacity-85">
                  Provide any and all forms of assistance to the patients who come under (YES) criteria, even if one (YES) is ticked.
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => onSuspectedOverrideChange('YES')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    effectiveSuspected === 'YES'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  YES
                </button>
                <button
                  type="button"
                  onClick={() => onSuspectedOverrideChange('NO')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    effectiveSuspected === 'NO'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  NO
                </button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

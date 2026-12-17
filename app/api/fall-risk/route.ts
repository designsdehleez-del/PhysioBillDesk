import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { FallRiskAssessment } from '@/lib/supabase/types'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const uid = searchParams.get('uid')
    const patientId = searchParams.get('patientId')
    const limit = Number(searchParams.get('limit')) || 100

    const supabase = createAdminClient()
    let query = supabase
      .from('audit_logs')
      .select('*')
      .eq('event_type', 'fall_risk_assessment')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (uid && patientId) {
      query = query.or(`resource_name.eq.${uid},details.ilike.%${patientId}%`)
    } else if (uid) {
      query = query.eq('resource_name', uid)
    } else if (patientId) {
      query = query.ilike('details', `%${patientId}%`)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching fall risk assessments:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const records: FallRiskAssessment[] = ((data as any[]) || [])
      .map(row => row.metadata as FallRiskAssessment)
      .filter(Boolean)

    return NextResponse.json({ success: true, data: records })
  } catch (err: any) {
    console.error('API /api/fall-risk GET error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body: Partial<FallRiskAssessment> = await request.json()
    if (!body || (!body.patient_uid && !body.patient_id)) {
      return NextResponse.json(
        { success: false, error: 'Patient UID or ID is required' },
        { status: 400 }
      )
    }

    const fallRiskId = body.id || `fra-${Date.now()}`
    const fullRecord: FallRiskAssessment = {
      id: fallRiskId,
      patient_id: body.patient_id || '',
      patient_uid: body.patient_uid || 'CLN-PATIENT',
      patient_name: body.patient_name || 'Patient',
      patient_age: body.patient_age,
      patient_gender: body.patient_gender,
      visit_id: body.visit_id || null,
      bill_number: body.bill_number || null,
      assessment_date: body.assessment_date || new Date().toISOString().split('T')[0],
      status: body.status || 'completed',
      recorded_offline: Boolean(body.recorded_offline),
      criteria: body.criteria || {
        history_of_fall_6m: null,
        taking_risk_medication: null,
        use_of_walking_aids: null,
        cognitive_status_intact: null,
        vertigo_dizziness: null,
        vision_impairments: null,
        child_below_15: null,
        elderly_above_60: null,
        difficulty_performing_adls: null,
        pregnant_female: null,
        chronic_pain_balance_issues: null,
        drugs_alcohol_dependency: null,
        chemo_or_radiation_therapy: null,
        immuno_compromised: null,
      },
      suspected_fall_risk: body.suspected_fall_risk ?? null,
      notes: body.notes || null,
      recorded_by: body.recorded_by || 'Clinic Staff',
      centre_name: body.centre_name || 'PhysioNautics Clinic',
      created_at: body.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const supabase = createAdminClient()
    const statusLabel =
      fullRecord.status === 'offline_pending'
        ? 'Recorded Offline (Pending Update)'
        : fullRecord.suspected_fall_risk === 'YES'
          ? 'SUSPECTED FALL RISK (YES)'
          : 'No Fall Risk Suspected (NO)'

    const logRow = {
      id: `fra-log-${fallRiskId}`,
      event_type: 'fall_risk_assessment',
      category: 'PATIENT',
      severity: fullRecord.suspected_fall_risk === 'YES' ? 'WARN' : 'INFO',
      actor_name: fullRecord.recorded_by || 'Clinic Staff',
      actor_email: 'clinical@physionautics.com',
      actor_role: 'clinic_reception',
      centre_name: fullRecord.centre_name || 'PhysioNautics Clinic',
      resource_id: fallRiskId,
      resource_name: fullRecord.patient_uid,
      details: `Fall Risk Assessment for ${fullRecord.patient_name} (${fullRecord.patient_uid}) [${fullRecord.patient_id}]: ${statusLabel}${fullRecord.bill_number ? ` — Bill #${fullRecord.bill_number}` : ''}`,
      metadata: fullRecord,
    }

    const { error } = await (supabase.from('audit_logs') as any).upsert([logRow], { onConflict: 'id' })
    if (error) {
      console.error('Failed to save fall risk assessment to Supabase:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: fullRecord })
  } catch (err: any) {
    console.error('API /api/fall-risk POST error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

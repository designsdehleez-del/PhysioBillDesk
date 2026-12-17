import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { PatientConsent } from '@/lib/supabase/types'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const uid = searchParams.get('uid')
    const patientId = searchParams.get('patientId')

    const supabase = createAdminClient()
    let query = supabase
      .from('audit_logs')
      .select('*')
      .eq('event_type', 'dpdp_consent')
      .order('created_at', { ascending: false })
      .limit(100)

    if (uid && patientId) {
      query = query.or(`resource_id.eq.${uid},resource_name.eq.${patientId}`)
    } else if (uid) {
      query = query.eq('resource_id', uid)
    } else if (patientId) {
      query = query.eq('resource_name', patientId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching patient consent:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const consents: PatientConsent[] = ((data as any[]) || [])
      .map(row => row.metadata as PatientConsent)
      .filter(Boolean)

    return NextResponse.json({ success: true, data: consents })
  } catch (err: any) {
    console.error('API /api/consent GET error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body: Partial<PatientConsent> = await request.json()
    if (!body || (!body.patient_uid && !body.patient_id)) {
      return NextResponse.json(
        { success: false, error: 'Patient UID or ID is required for consent logging' },
        { status: 400 }
      )
    }

    const consentId = body.id || `consent-${body.patient_uid || body.patient_id}`
    const fullConsent: PatientConsent = {
      id: consentId,
      patient_id: body.patient_id || '',
      patient_uid: body.patient_uid || 'CLN-PATIENT',
      patient_name: body.patient_name || 'Patient',
      consent_given: body.consent_given !== false,
      consent_version: body.consent_version || 'DPDP-2023-v1.0',
      consent_scope: body.consent_scope || [
        'Clinical data collection & EHR storage',
        'Patient Report Card & physiotherapy assessment records',
        'Computerized billing & WhatsApp digital document delivery',
      ],
      signature_data_url: body.signature_data_url || null,
      verified_by: body.verified_by || 'Front Desk Reception',
      consented_at: body.consented_at || new Date().toISOString(),
      status: body.status || 'active',
    }

    const supabase = createAdminClient()
    const logRow = {
      id: `consent-log-${fullConsent.patient_uid}`,
      event_type: 'dpdp_consent',
      category: 'PATIENT',
      severity: 'INFO',
      actor_name: fullConsent.verified_by || 'Front Desk Reception',
      actor_email: 'reception@physionautics.com',
      actor_role: 'clinic_reception',
      resource_id: fullConsent.patient_uid,
      resource_name: fullConsent.patient_id || fullConsent.patient_uid,
      details: `Mandatory DPDP treatment consent (${fullConsent.consent_version}) recorded for ${fullConsent.patient_name} (${fullConsent.patient_uid}). Valid for treatment duration.`,
      metadata: fullConsent,
    }

    const { error } = await (supabase.from('audit_logs') as any).upsert([logRow], { onConflict: 'id' })
    if (error) {
      console.error('Failed to save consent to Supabase:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: fullConsent })
  } catch (err: any) {
    console.error('API /api/consent POST error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

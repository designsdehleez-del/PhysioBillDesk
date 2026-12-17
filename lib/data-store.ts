import { createClient } from '@/lib/supabase/client'
import type { Centre, Doctor, Patient, Physiotherapist, Service, DiscountPreset, PackagePreset, PatientPackageCredit, PatientFeedback, FeedbackFormTemplate, FormField, ClinicExpense, ExpenseCategory, ClinicalAssessment } from '@/lib/supabase/types'
import * as XLSX from 'xlsx'

const DEFAULT_CENTRES: Centre[] = [
  {
    id: 'c1111111-1111-1111-1111-111111111111',
    name: 'New Friends Colony, New Delhi',
    address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    phone: '08383936905',
    email: 'nfc@physionautics.com',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'c2222222-2222-2222-2222-222222222222',
    name: 'Vasant Vihar, New Delhi',
    address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    phone: '08700264533',
    email: 'vasantvihar@physionautics.com',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'c3333333-3333-3333-3333-333333333333',
    name: 'Gurugram – DLF Phase 1',
    address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    phone: '+91 92171 83736',
    email: 'gurugram@physionautics.com',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const DEFAULT_DOCTORS: Doctor[] = [
  // New Friends Colony (NFC)
  {
    id: 'doc-nfc-005',
    name: 'Dr. Sheeba Tabasum',
    specialization: 'Associate Director / HOD - Spine & Ortho Rehab',
    qualification: 'BPT, MPT, Associate Director / HOD (PN005)',
    photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    experience_years: '14 Years',
    registration_number: 'PN005',
    bio: 'Associate Director & HOD. Lead consultant in advanced clinical rehabilitation, spine care, and musculoskeletal recovery.',
    phone: '+91 60053 01704',
    email: 'sheeba@physionautics.com',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-nfc-008',
    name: 'Dr. Deepanker Nagarkoti',
    specialization: 'OPD Incharge - Clinical Physiotherapy',
    qualification: 'BPT, MPT, OPD Incharge (PN008)',
    photo_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience_years: '10 Years',
    registration_number: 'PN008',
    bio: 'OPD Incharge at NFC Clinic. Specialist in clinical diagnosis, acute pain management, and joint mobilization.',
    phone: '+91 84470 94716',
    email: 'deepanker@physionautics.com',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // Gurugram – DLF Phase 1
  {
    id: 'doc-ggn-010',
    name: 'Dr. Kaleem Ahmad',
    specialization: 'OPD Incharge - Spine & Musculoskeletal Rehab',
    qualification: 'BPT, MPT, OPD Incharge',
    photo_url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
    experience_years: '10 Years',
    registration_number: 'GGN-010',
    bio: 'OPD Incharge at Gurugram Clinic. Specialist in non-surgical spine decompression and posture correction.',
    phone: '+91 84450 80078',
    email: 'kaleem@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-001',
    name: 'Dr. Jitendra Sharma',
    specialization: 'Senior Physiotherapist - Sports Rehab',
    qualification: 'BPT, MPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
    experience_years: '9 Years',
    registration_number: 'GGN-001',
    bio: 'Senior physiotherapist specializing in sports injury management, ACL rehabilitation, and dry needling.',
    phone: '+91 96758 12622',
    email: 'jitendra@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-003',
    name: 'Dr. Anushkaa Gupta',
    specialization: 'Senior Physiotherapist - Neuro & Ortho',
    qualification: 'BPT, MPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1594824813566-88855ce78907?auto=format&fit=crop&q=80&w=400',
    experience_years: '8 Years',
    registration_number: 'GGN-003',
    bio: 'Lead neuro and orthopedic physiotherapist with expertise in motor control retraining and stroke rehab.',
    phone: '+91 87913 01263',
    email: 'anushkaa@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-005',
    name: 'Dr. Suman Sharma',
    specialization: 'Senior Physiotherapist - Spine & Posture',
    qualification: 'BPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    experience_years: '8 Years',
    registration_number: 'GGN-005',
    bio: 'Specialist in spinal alignment, postural scoliosis correction, and ergonomic physical therapy.',
    phone: '+91 91165 04489',
    email: 'suman@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-006',
    name: 'Dr. Kossireddy Priyanka',
    specialization: 'Senior Physiotherapist - Functional Rehab',
    qualification: 'BPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1594824813566-88855ce78907?auto=format&fit=crop&q=80&w=400',
    experience_years: '7 Years',
    registration_number: 'GGN-006',
    bio: 'Specialist in functional mobility recovery, balance conditioning, and joint preservation.',
    phone: '+91 62051 05054',
    email: 'priyanka.k@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-007',
    name: 'Dr. Nidhi Dubey',
    specialization: 'Senior Physiotherapist - Musculoskeletal',
    qualification: 'BPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    experience_years: '7 Years',
    registration_number: 'GGN-007',
    bio: 'Consultant physiotherapist specializing in myofascial trigger point therapy and frozen shoulder rehab.',
    phone: '+91 88533 80118',
    email: 'nidhi.dubey@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-008',
    name: 'Dr. Nidhi Chaudhary',
    specialization: 'Senior Physiotherapist - Joint & Spine Care',
    qualification: 'BPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1594824813566-88855ce78907?auto=format&fit=crop&q=80&w=400',
    experience_years: '7 Years',
    registration_number: 'GGN-008',
    bio: 'Expert in knee osteoarthritis management, lumbar disc care, and pre/post-operative rehabilitation.',
    phone: '+91 99581 36376',
    email: 'nidhi.chaudhary@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-ggn-009',
    name: 'Dr. Shivangi',
    specialization: 'Senior Physiotherapist - Mobility & Pain Care',
    qualification: 'BPT, Senior Physiotherapist',
    photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    experience_years: '6 Years',
    registration_number: 'GGN-009',
    bio: 'Specialist in manual mobility therapy, neuromuscular stabilization, and pain relief protocols.',
    phone: '+91 86288 49494',
    email: 'shivangi@physionautics.com',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // Vasant Vihar
  {
    id: 'doc-vv-028',
    name: 'Dr. Kevin',
    specialization: 'OPD In-charge - Clinical Physiotherapy & Spine',
    qualification: 'BPT, MPT, OPD In-charge (DOJ: 13/10/2025 - ID: PN028)',
    photo_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience_years: '8 Years',
    registration_number: 'PN028',
    bio: 'OPD In-charge at Vasant Vihar clinic. Specialist in clinical rehabilitation, biomechanics, and complex pain protocols.',
    phone: '+91 97186 34655',
    email: 'kevin@physionautics.com',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-vv-009',
    name: 'Dr. Aakansha',
    specialization: 'Senior Physiotherapist - Ortho & Spine Rehab',
    qualification: 'BPT, MPT, Senior Physiotherapist (DOJ: 09/09/2024 - ID: PN009)',
    photo_url: 'https://images.unsplash.com/photo-1594824813566-88855ce78907?auto=format&fit=crop&q=80&w=400',
    experience_years: '8 Years',
    registration_number: 'PN009',
    bio: 'Senior physiotherapist at Vasant Vihar clinic. Specialist in spinal alignment, disc therapy, and active joint rehabilitation.',
    phone: '+91 78385 30737',
    email: 'aakansha@physionautics.com',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-vv-024',
    name: 'Dr. Megha',
    specialization: 'Senior Physiotherapist - Sports & Joint Rehab',
    qualification: 'BPT, MPT, Senior Physiotherapist (DOJ: 16/07/2025 - ID: PN024)',
    photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    experience_years: '7 Years',
    registration_number: 'PN024',
    bio: 'Senior physiotherapist specializing in sports injury recovery, joint decompression, and post-operative mobility.',
    phone: '+91 88608 51671',
    email: 'megha@physionautics.com',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'doc-vv-041',
    name: 'Dr. Sweta',
    specialization: 'Senior Physiotherapist - Musculoskeletal & Posture Rehab',
    qualification: 'BPT, MPT, Senior Physiotherapist (DOJ: 02/10/2026 - ID: PN041)',
    photo_url: 'https://images.unsplash.com/photo-1594824813566-88855ce78907?auto=format&fit=crop&q=80&w=400',
    experience_years: '6 Years',
    registration_number: 'PN041',
    bio: 'Senior physiotherapist specializing in posture alignment, myofascial release, and kinetic chain strengthening.',
    phone: '+91 83839 70450',
    email: 'sweta@physionautics.com',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const DEFAULT_PHYSIOTHERAPISTS: Physiotherapist[] = [
  // New Friends Colony (NFC)
  {
    id: 'pt-nfc-017',
    name: 'PT Dr. Monika Shukla',
    phone: '+91 88823 89299',
    email: 'monika.shukla@physionautics.com',
    qualification: 'BPT, Physiotherapist (PN017)',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-nfc-019',
    name: 'PT Dr. Anjali Sharma',
    phone: '+91 96504 54240',
    email: 'anjali.sharma@physionautics.com',
    qualification: 'BPT, Physiotherapist (PN019)',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // Gurugram – DLF Phase 1
  {
    id: 'pt-ggn-002',
    name: 'PT Dr. Abhishek Jha',
    phone: '+91 62037 27874',
    email: 'abhishek.jha@physionautics.com',
    qualification: 'BPT, Physiotherapist',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-ggn-004',
    name: 'PT Dr. Keshav Jha',
    phone: '+91 95473 98759',
    email: 'keshav.jha@physionautics.com',
    qualification: 'BPT, Physiotherapist',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // Vasant Vihar
  {
    id: 'pt-vv-028',
    name: 'PT Dr. Kevin',
    phone: '+91 97186 34655',
    email: 'kevin@physionautics.com',
    qualification: 'BPT, OPD In-charge (DOJ: 13/10/2025 - ID: PN028)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-009',
    name: 'PT Dr. Aakansha',
    phone: '+91 78385 30737',
    email: 'aakansha@physionautics.com',
    qualification: 'BPT, Senior Physiotherapist (DOJ: 09/09/2024 - ID: PN009)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-024',
    name: 'PT Dr. Megha',
    phone: '+91 88608 51671',
    email: 'megha@physionautics.com',
    qualification: 'BPT, Senior Physiotherapist (DOJ: 16/07/2025 - ID: PN024)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-041',
    name: 'PT Dr. Sweta',
    phone: '+91 83839 70450',
    email: 'sweta@physionautics.com',
    qualification: 'BPT, Senior Physiotherapist (DOJ: 02/10/2026 - ID: PN041)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-032',
    name: 'PT Dr. Somya',
    phone: '+91 93110 74405',
    email: 'somya@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 20/04/2026 - ID: PN032)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-029',
    name: 'PT Dr. Shreekant',
    phone: '+91 77039 25146',
    email: 'shreekant@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 17/11/2025 - ID: PN029)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-035',
    name: 'PT Dr. Aftab',
    phone: '+91 92059 15013',
    email: 'aftab@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 16/07/2026 - ID: PN035)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-004',
    name: 'PT Dr. Kajal',
    phone: '+91 88006 53861',
    email: 'kajal@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 27/08/2023 - ID: PN004)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-037',
    name: 'PT Dr. Maryam',
    phone: '+91 70172 76693',
    email: 'maryam@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 01/08/2026 - ID: PN037)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pt-vv-042',
    name: 'PT Dr. Parul',
    phone: '+91 99107 09962',
    email: 'parul@physionautics.com',
    qualification: 'BPT, Junior Physiotherapist (DOJ: 26/10/2026 - ID: PN042)',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const DEFAULT_SERVICES: Service[] = [
  { id: 'svc-1', name: 'Initial Consultation & Assessment', price: 600, created_at: '', updated_at: '' },
  { id: 'svc-2', name: 'Follow-up Consultation & Review', price: 400, created_at: '', updated_at: '' },
  { id: 'svc-3', name: 'Standard Physiotherapy Session (45 min)', price: 800, created_at: '', updated_at: '' },
  { id: 'svc-4', name: 'Manual Therapy & Joint Mobilization', price: 900, created_at: '', updated_at: '' },
  { id: 'svc-5', name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, created_at: '', updated_at: '' },
  { id: 'svc-6', name: 'Spine Decompression & Mechanical Traction', price: 950, created_at: '', updated_at: '' },
  { id: 'svc-7', name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, created_at: '', updated_at: '' },
  { id: 'svc-8', name: 'Cupping & Myofascial Release Therapy', price: 700, created_at: '', updated_at: '' },
  { id: 'svc-9', name: 'Sports Injury Rehabilitation & Conditioning', price: 1200, created_at: '', updated_at: '' },
  { id: 'svc-10', name: 'Post-Operative Orthopedic Rehab (ACL/Knee/Hip)', price: 1100, created_at: '', updated_at: '' },
  { id: 'svc-11', name: 'Neurological Rehabilitation Session', price: 1300, created_at: '', updated_at: '' },
  { id: 'svc-12', name: 'Kinesiology Taping & Strapping', price: 450, created_at: '', updated_at: '' },
  { id: 'svc-13', name: 'Stroke & Paralysis Functional Rehab', price: 1500, created_at: '', updated_at: '' },
  { id: 'svc-14', name: 'Ergonomic Evaluation & Posture Correction', price: 850, created_at: '', updated_at: '' },
  { id: 'svc-15', name: 'High-Power Laser Therapy (Class 4)', price: 1000, created_at: '', updated_at: '' },
  { id: 'svc-16', name: 'Chest Physiotherapy & Postural Drainage', price: 750, created_at: '', updated_at: '' },
  { id: 'svc-17', name: 'Pediatric Physiotherapy & Motor Skills', price: 1000, created_at: '', updated_at: '' },
  { id: 'svc-18', name: 'Full Body Wellness & Recovery Package', price: 2500, created_at: '', updated_at: '' },
  { id: 'svc-19', name: '5-Session Pain Relief & Recovery Bundle', price: 3600, created_at: '', updated_at: '' },
  { id: 'svc-20', name: '10-Session Comprehensive Rehab Bundle', price: 6800, created_at: '', updated_at: '' },
  { id: 'svc-21', name: '20-Session Spine & Neuro Extended Rehab', price: 12500, created_at: '', updated_at: '' },
]

// ================= SERVICES =================
export async function getServices(): Promise<Service[]> {
  try {
    const supabase = createClient()
    const { data } = await supabase.from('services').select('*').order('name')
    if (data && data.length > 0) {
      localStorage.setItem('physio_services_cache_v2', JSON.stringify(data))
      return data as unknown as Service[]
    }
  } catch (_) {}

  const cached = localStorage.getItem('physio_services_cache_v2')
  if (cached) {
    try {
      const parsed: Service[] = JSON.parse(cached)
      if (parsed.length > 0) return parsed
    } catch (_) {}
  }
  localStorage.setItem('physio_services_cache_v2', JSON.stringify(DEFAULT_SERVICES))
  return DEFAULT_SERVICES
}

export async function saveService(s: { id?: string; name: string; price: number }): Promise<Service> {
  const current = await getServices()
  let updated: Service[]
  let savedService: Service

  if (s.id) {
    savedService = {
      ...current.find(item => item.id === s.id)!,
      name: s.name.trim(),
      price: s.price,
      updated_at: new Date().toISOString(),
    } as Service
    updated = current.map(item => item.id === s.id ? savedService : item)
  } else {
    savedService = {
      id: `svc-${Date.now()}`,
      name: s.name.trim(),
      price: s.price,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    updated = [...current, savedService]
  }

  localStorage.setItem('physio_services_cache_v2', JSON.stringify(updated))

  try {
    const supabase = createClient()
    if (s.id) {
      await supabase.from('services').update({ name: savedService.name, price: savedService.price }).eq('id', s.id)
    } else {
      await supabase.from('services').insert({ name: savedService.name, price: savedService.price })
    }
  } catch (_) {}

  return savedService
}

export async function deleteService(id: string): Promise<void> {
  const current = await getServices()
  const updated = current.filter(s => s.id !== id)
  localStorage.setItem('physio_services_cache_v2', JSON.stringify(updated))
  try {
    await createClient().from('services').delete().eq('id', id)
  } catch (_) {}
}

export async function resetDefaultServices(): Promise<Service[]> {
  localStorage.setItem('physio_services_cache_v2', JSON.stringify(DEFAULT_SERVICES))
  return DEFAULT_SERVICES
}

// ================= CENTRES =================
export async function getCentres(): Promise<Centre[]> {
  const CACHE_KEY = 'physio_centres_cache_v5'
  try {
    const supabase = createClient()
    const { data } = await supabase.from('centres').select('*').order('name')
    if (data && data.length > 0) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data))
      return data as unknown as Centre[]
    }
  } catch (_) {}

  const cached = localStorage.getItem(CACHE_KEY)
  if (cached) {
    try {
      const parsed: Centre[] = JSON.parse(cached)
      if (parsed.length >= 3 && parsed.some(c => c.name.includes('Friends') || c.name.includes('Vasant') || c.name.includes('Gurugram'))) {
        return parsed
      }
    } catch (_) {}
  }
  localStorage.setItem(CACHE_KEY, JSON.stringify(DEFAULT_CENTRES))
  return DEFAULT_CENTRES
}

export async function saveCentre(c: Partial<Centre>): Promise<Centre> {
  const current = await getCentres()
  let updated: Centre[]
  let savedCentre: Centre

  if (c.id) {
    savedCentre = {
      ...current.find(item => item.id === c.id)!,
      ...c,
      updated_at: new Date().toISOString(),
    } as Centre
    updated = current.map(item => item.id === c.id ? savedCentre : item)
  } else {
    savedCentre = {
      id: `centre-${Date.now()}`,
      name: c.name || 'New Clinic Centre',
      address: c.address || null,
      phone: c.phone || null,
      email: c.email || null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    updated = [...current, savedCentre]
  }

  localStorage.setItem('physio_centres_cache_v5', JSON.stringify(updated))

  try {
    const supabase = createClient()
    if (c.id) {
      await supabase.from('centres').update({
        name: savedCentre.name,
        address: savedCentre.address,
        phone: savedCentre.phone,
        email: savedCentre.email,
        is_active: savedCentre.is_active,
      }).eq('id', c.id)
    } else {
      await supabase.from('centres').insert({
        name: savedCentre.name,
        address: savedCentre.address,
        phone: savedCentre.phone,
        email: savedCentre.email,
        is_active: true,
      })
    }
  } catch (_) {}

  return savedCentre
}

export async function toggleCentreActive(id: string): Promise<void> {
  const current = await getCentres()
  const updated = current.map(c => c.id === id ? { ...c, is_active: !c.is_active } : c)
  localStorage.setItem('physio_centres_cache', JSON.stringify(updated))
  try {
    const found = updated.find(c => c.id === id)
    if (found) {
      await createClient().from('centres').update({ is_active: found.is_active }).eq('id', id)
    }
  } catch (_) {}
}

export async function deleteCentre(id: string): Promise<void> {
  const current = await getCentres()
  const updated = current.filter(c => c.id !== id)
  localStorage.setItem('physio_centres_cache', JSON.stringify(updated))
  try {
    await createClient().from('centres').delete().eq('id', id)
  } catch (_) {}
}

// ================= DOCTORS =================
export async function getDoctors(centreId?: string): Promise<Doctor[]> {
  const CACHE_KEY = 'physio_doctors_cache_v9'
  let list: Doctor[] = DEFAULT_DOCTORS
  try {
    const supabase = createClient()
    let q = supabase.from('doctors').select('*').order('name')
    if (centreId && centreId !== 'all') q = q.eq('centre_id', centreId)
    const { data } = await q
    if (data && data.length > 0) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data))
      return data as unknown as Doctor[]
    }
  } catch (_) {}

  const cached = localStorage.getItem(CACHE_KEY)
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length >= 10 && parsed.some((d: Doctor) => d.name.includes('Sheeba') || d.name.includes('Aakansha') || d.name.includes('Kaleem'))) {
        list = parsed
      }
    } catch (_) {}
  }
  if (list.length < 10) {
    list = DEFAULT_DOCTORS
    localStorage.setItem(CACHE_KEY, JSON.stringify(DEFAULT_DOCTORS))
  }

  if (centreId && centreId !== 'all') {
    return list.filter(d => d.centre_id === centreId)
  }
  return list
}

export async function saveDoctor(d: Partial<Doctor>): Promise<Doctor> {
  const current = await getDoctors()
  let updated: Doctor[]
  let savedDoc: Doctor

  if (d.id) {
    savedDoc = {
      ...current.find(item => item.id === d.id)!,
      ...d,
      updated_at: new Date().toISOString(),
    } as Doctor
    updated = current.map(item => item.id === d.id ? savedDoc : item)
  } else {
    savedDoc = {
      id: `doc-${Date.now()}`,
      name: d.name || 'Dr. New Doctor',
      specialization: d.specialization || null,
      phone: d.phone || null,
      email: d.email || null,
      centre_id: d.centre_id || null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    updated = [...current, savedDoc]
  }

  localStorage.setItem('physio_doctors_cache_v5', JSON.stringify(updated))
  try {
    const supabase = createClient()
    if (d.id) {
      await supabase.from('doctors').update({
        name: savedDoc.name,
        specialization: savedDoc.specialization,
        phone: savedDoc.phone,
        email: savedDoc.email,
        centre_id: savedDoc.centre_id,
        is_active: savedDoc.is_active,
      }).eq('id', d.id)
    } else {
      await supabase.from('doctors').insert({
        name: savedDoc.name,
        specialization: savedDoc.specialization,
        phone: savedDoc.phone,
        email: savedDoc.email,
        centre_id: savedDoc.centre_id,
        is_active: true,
      })
    }
  } catch (_) {}

  return savedDoc
}

export async function bulkImportDoctors(doctors: Partial<Doctor>[]): Promise<number> {
  const current = await getDoctors()
  const newDocs: Doctor[] = doctors.map((d, index) => ({
    id: `doc-imp-${Date.now()}-${index}`,
    name: d.name || 'Dr. Unknown',
    specialization: d.specialization || 'Physiotherapist',
    phone: d.phone || null,
    email: d.email || null,
    centre_id: d.centre_id || null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }))

  const combined = [...current, ...newDocs]
  localStorage.setItem('physio_doctors_cache', JSON.stringify(combined))

  try {
    const supabase = createClient()
    await supabase.from('doctors').insert(newDocs.map(d => ({
      name: d.name,
      specialization: d.specialization,
      phone: d.phone,
      email: d.email,
      centre_id: d.centre_id,
      is_active: true,
    })))
  } catch (_) {}

  return newDocs.length
}

export async function deleteDoctor(id: string): Promise<void> {
  const current = await getDoctors()
  const updated = current.filter(d => d.id !== id)
  localStorage.setItem('physio_doctors_cache', JSON.stringify(updated))
  try {
    await createClient().from('doctors').delete().eq('id', id)
  } catch (_) {}
}

export async function toggleDoctorActive(id: string): Promise<void> {
  const current = await getDoctors()
  const updated = current.map(d => d.id === id ? { ...d, is_active: !d.is_active } : d)
  localStorage.setItem('physio_doctors_cache', JSON.stringify(updated))
  try {
    const found = updated.find(d => d.id === id)
    if (found) {
      await createClient().from('doctors').update({ is_active: found.is_active }).eq('id', id)
    }
  } catch (_) {}
}

// ================= PHYSIOTHERAPISTS =================
export async function getPhysiotherapists(centreId?: string): Promise<Physiotherapist[]> {
  const CACHE_KEY = 'physio_physiotherapists_cache_v4'
  let list: Physiotherapist[] = DEFAULT_PHYSIOTHERAPISTS
  try {
    const supabase = createClient()
    let q = supabase.from('physiotherapists').select('*').order('name')
    if (centreId && centreId !== 'all') q = q.eq('centre_id', centreId)
    const { data } = await q
    if (data && data.length > 0) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data))
      return data as unknown as Physiotherapist[]
    }
  } catch (_) {}

  const cached = localStorage.getItem(CACHE_KEY)
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length >= 8 && parsed.some((p: Physiotherapist) => p.name.includes('Monika') || p.name.includes('Somya') || p.name.includes('Abhishek'))) {
        list = parsed
      }
    } catch (_) {}
  }
  if (list.length < 8) {
    list = DEFAULT_PHYSIOTHERAPISTS
    localStorage.setItem(CACHE_KEY, JSON.stringify(DEFAULT_PHYSIOTHERAPISTS))
  }

  if (centreId && centreId !== 'all') {
    return list.filter(pt => pt.centre_id === centreId)
  }
  return list
}

export async function addPhysiotherapist(
  physio: Omit<Physiotherapist, 'id' | 'created_at' | 'updated_at'>
): Promise<Physiotherapist> {
  const current = await getPhysiotherapists()
  const now = new Date().toISOString()
  const newPt: Physiotherapist = {
    id: `pt-${Date.now()}`,
    name: physio.name.trim(),
    phone: physio.phone || null,
    email: physio.email || null,
    qualification: physio.qualification || null,
    centre_id: physio.centre_id || null,
    is_active: physio.is_active ?? true,
    created_at: now,
    updated_at: now,
  }

  const updated = [...current, newPt]
  localStorage.setItem('physio_physiotherapists_cache_v1', JSON.stringify(updated))

  try {
    const supabase = createClient()
    await supabase.from('physiotherapists').insert({
      name: newPt.name,
      phone: newPt.phone,
      email: newPt.email,
      qualification: newPt.qualification,
      centre_id: newPt.centre_id,
      is_active: newPt.is_active,
    })
  } catch (_) {}

  return newPt
}

export async function savePhysiotherapist(p: {
  id?: string
  name: string
  phone?: string | null
  email?: string | null
  qualification?: string | null
  centre_id?: string | null
  is_active?: boolean
}): Promise<Physiotherapist> {
  const current = await getPhysiotherapists()
  const now = new Date().toISOString()
  let saved: Physiotherapist
  let updated: Physiotherapist[]

  if (p.id) {
    saved = {
      ...current.find(item => item.id === p.id)!,
      name: p.name.trim(),
      phone: p.phone || null,
      email: p.email || null,
      qualification: p.qualification || null,
      centre_id: p.centre_id || null,
      is_active: p.is_active ?? true,
      updated_at: now,
    } as Physiotherapist
    updated = current.map(item => item.id === p.id ? saved : item)
  } else {
    saved = {
      id: `pt-${Date.now()}`,
      name: p.name.trim(),
      phone: p.phone || null,
      email: p.email || null,
      qualification: p.qualification || null,
      centre_id: p.centre_id || null,
      is_active: p.is_active ?? true,
      created_at: now,
      updated_at: now,
    }
    updated = [...current, saved]
  }

  localStorage.setItem('physio_physiotherapists_cache_v1', JSON.stringify(updated))

  try {
    const supabase = createClient()
    if (p.id) {
      await supabase.from('physiotherapists').update({
        name: saved.name,
        phone: saved.phone,
        email: saved.email,
        qualification: saved.qualification,
        centre_id: saved.centre_id,
        is_active: saved.is_active,
      }).eq('id', p.id)
    } else {
      await supabase.from('physiotherapists').insert({
        name: saved.name,
        phone: saved.phone,
        email: saved.email,
        qualification: saved.qualification,
        centre_id: saved.centre_id,
        is_active: saved.is_active,
      })
    }
  } catch (_) {}

  return saved
}

export async function deletePhysiotherapist(id: string): Promise<void> {
  const current = await getPhysiotherapists()
  const updated = current.filter(p => p.id !== id)
  localStorage.setItem('physio_physiotherapists_cache_v1', JSON.stringify(updated))

  try {
    const supabase = createClient()
    await supabase.from('physiotherapists').delete().eq('id', id)
  } catch (_) {}
}

export async function togglePhysiotherapistActive(id: string): Promise<void> {
  const current = await getPhysiotherapists()
  const updated = current.map(p => p.id === id ? { ...p, is_active: !p.is_active } : p)
  localStorage.setItem('physio_physiotherapists_cache_v1', JSON.stringify(updated))

  try {
    const found = updated.find(p => p.id === id)
    if (found) {
      await createClient().from('physiotherapists').update({ is_active: found.is_active }).eq('id', id)
    }
  } catch (_) {}
}

// ================= PATIENTS =================
export async function getPatients(query?: string): Promise<Patient[]> {
  const CACHE_KEY = 'physio_patients_cache_v5'
  
  // 1. Get cached patients first
  let cachedPatients: Patient[] = []
  const cachedRaw = localStorage.getItem(CACHE_KEY) || localStorage.getItem('physio_patients_cache')
  if (cachedRaw) {
    try {
      const parsed = JSON.parse(cachedRaw)
      if (Array.isArray(parsed)) cachedPatients = parsed
    } catch (_) {}
  }
  if (cachedPatients.length === 0) {
    cachedPatients = DEMO_PATIENTS
  }

  let dbPatients: Patient[] = []
  try {
    const res = await fetch('/api/patients', { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        dbPatients = json.data as unknown as Patient[]
      }
    }
  } catch (_) {}

  if (dbPatients.length === 0) {
    try {
      const supabase = createClient()
      let q = supabase.from('patients').select('*').order('created_at', { ascending: false })
      const { data } = await q.limit(300)
      if (data && data.length > 0) {
        dbPatients = data as unknown as Patient[]
      }
    } catch (_) {}
  }

  // Merge DB patients with cached patients (deduplicating by ID and UID, preferring newest)
  const map = new Map<string, Patient>()
  
  // Add cached first
  cachedPatients.forEach(p => {
    if (p.id) map.set(p.id, p)
    if (p.uid) map.set(p.uid, p)
  })

  // Merge DB patients over cached
  dbPatients.forEach(p => {
    if (p.id) map.set(p.id, p)
    if (p.uid) map.set(p.uid, p)
  })

  const mergedList = Array.from(new Set(map.values())).map((p, idx) => ({
    ...p,
    primary_doctor_id: p.primary_doctor_id || (idx % 2 === 0 ? 'doc-101' : 'doc-102'),
    physiotherapist_id: p.physiotherapist_id || (idx % 2 === 0 ? 'pt-101' : 'pt-102'),
  })).sort((a, b) => {
    const da = new Date(a.created_at || 0).getTime()
    const db = new Date(b.created_at || 0).getTime()
    return db - da
  })

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(mergedList))
    localStorage.setItem('physio_patients_cache', JSON.stringify(mergedList))
  } catch (_) {}

  if (query?.trim()) {
    const lower = query.toLowerCase().trim()
    return mergedList.filter(p => 
      p.full_name.toLowerCase().includes(lower) ||
      p.uid.toLowerCase().includes(lower) ||
      p.phone.includes(lower)
    )
  }

  return mergedList
}

export async function bulkImportPatients(patients: Partial<Patient>[]): Promise<number> {
  const current = await getPatients()
  const now = new Date()
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`

  const newPatients: Patient[] = patients.map((p, idx) => ({
    id: `pat-imp-${Date.now()}-${idx}`,
    uid: `CLN-${yyyymm}-${String(current.length + idx + 1).padStart(4, '0')}`,
    full_name: p.full_name || 'Patient',
    age: p.age || 30,
    gender: (p.gender as any) || 'Male',
    phone: p.phone || '9999999999',
    email: p.email || null,
    address: p.address || null,
    blood_group: (p.blood_group as any) || null,
    medical_notes: p.medical_notes || 'Bulk imported via Excel',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }))

  const combined = [...newPatients, ...current]
  localStorage.setItem('physio_patients_cache', JSON.stringify(combined))

  try {
    const supabase = createClient()
    await supabase.from('patients').insert(newPatients.map(p => ({
      uid: p.uid,
      full_name: p.full_name,
      age: p.age,
      gender: p.gender,
      phone: p.phone,
      email: p.email,
      address: p.address,
      blood_group: p.blood_group,
      medical_notes: p.medical_notes,
    })))
  } catch (_) {}

  return newPatients.length
}

export function exportPatientsToExcel(patients: Patient[]) {
  const exportData = patients.map(p => ({
    'Patient UID': p.uid,
    'Full Name': p.full_name,
    'Age': p.age,
    'Gender': p.gender,
    'Phone': p.phone,
    'Email': p.email || '',
    'Address': p.address || '',
    'Blood Group': p.blood_group || '',
    'Medical Notes': p.medical_notes || '',
    'Registered Date': p.created_at ? new Date(p.created_at).toLocaleDateString() : '',
  }))

  const ws = XLSX.utils.json_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Patients')
  XLSX.writeFile(wb, `Physionautics_Patients_${new Date().toISOString().split('T')[0]}.xlsx`)
}

export interface PatientAssessment {
  id: string
  patient_id: string
  date: string
  pain_vas: number
  mobility_score: number
  functional_score: number
  primary_complaint?: string | null
  notes?: string | null
  doctor_name?: string | null
  created_at: string
}

export async function getPatientAssessments(patientId: string): Promise<PatientAssessment[]> {
  const CACHE_KEY = 'physio_assessments_cache_v1'
  let assessments: PatientAssessment[] = []
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) assessments = JSON.parse(cached)
  } catch (_) {}

  const filtered = assessments.filter(a => a.patient_id === patientId)
  if (filtered.length > 0) return filtered

  return [
    {
      id: `ass-${patientId}-1`,
      patient_id: patientId,
      date: new Date(Date.now() - 14 * 86400000).toISOString().split('T')[0],
      pain_vas: 7,
      mobility_score: 55,
      functional_score: 60,
      primary_complaint: 'Lower Back & Joint Stiffness',
      notes: 'Baseline initial assessment logged at registration.',
      created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    }
  ]
}

export async function addPatientAssessment(input: {
  patient_id: string
  pain_vas: number
  mobility_score: number
  functional_score: number
  primary_complaint?: string | null
  notes?: string | null
  doctor_name?: string | null
}): Promise<PatientAssessment> {
  const CACHE_KEY = 'physio_assessments_cache_v1'
  let allAssessments: PatientAssessment[] = []
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) allAssessments = JSON.parse(cached)
  } catch (_) {}

  const newAss: PatientAssessment = {
    id: `ass-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    patient_id: input.patient_id,
    date: new Date().toISOString().split('T')[0],
    pain_vas: Math.max(0, Math.min(10, input.pain_vas)),
    mobility_score: Math.max(0, Math.min(100, input.mobility_score)),
    functional_score: Math.max(0, Math.min(100, input.functional_score)),
    primary_complaint: input.primary_complaint || null,
    notes: input.notes || null,
    doctor_name: input.doctor_name || null,
    created_at: new Date().toISOString(),
  }

  const updated = [newAss, ...allAssessments]
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(updated))
  } catch (_) {}

  return newAss
}

export async function registerPatient(input: {
  full_name: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  phone: string
  email?: string | null
  address?: string | null
  blood_group?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | null
  medical_notes?: string | null
  primary_doctor_id?: string | null
  physiotherapist_id?: string | null
  primary_complaint?: string | null
  referral_source?: 'Self' | 'Doctor' | 'Walk-in' | 'Patient/Friend' | 'Other' | null
  referral_doctor_name?: string | null
  referral_clinic_name?: string | null
  referral_contact?: string | null
  emergency_contact_name?: string | null
  emergency_contact_phone?: string | null
  initial_complaint?: string | null
  pain_vas?: number | null
  mobility_score?: number | null
  functional_score?: number | null
}): Promise<{ id: string; uid: string }> {
  const current = await getPatients()
  const now = new Date()
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
  const fallbackUid = `CLN-${yyyymm}-${String(current.length + 1).padStart(4, '0')}`
  const fallbackId = `pat-${Date.now()}`

  let finalId = fallbackId
  let finalUid = fallbackUid

  try {
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: input.full_name.trim(),
        age: Number(input.age),
        gender: input.gender,
        phone: input.phone.trim(),
        email: input.email || null,
        address: input.address || null,
        blood_group: input.blood_group || null,
        medical_notes: input.medical_notes || null,
        primary_doctor_id: input.primary_doctor_id || null,
        physiotherapist_id: input.physiotherapist_id || null,
      }),
    })
    if (res.ok) {
      const json = await res.json()
      if (json.success && json.patient) {
        finalId = json.patient.id
        finalUid = json.patient.uid
      }
    }
  } catch (err) {
    console.warn('API /api/patients insert failed, attempting client fallback:', err)
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from('patients').insert({
        uid: fallbackUid,
        full_name: input.full_name.trim(),
        age: Number(input.age),
        gender: input.gender,
        phone: input.phone.trim(),
        email: input.email || null,
        address: input.address || null,
        blood_group: input.blood_group || null,
        medical_notes: input.medical_notes || null,
      }).select('id, uid').single()

      if (!error && data) {
        finalId = data.id
        finalUid = data.uid
      }
    } catch (_) {}
  }

  const newPatient: Patient = {
    id: finalId,
    uid: finalUid,
    full_name: input.full_name.trim(),
    age: Number(input.age),
    gender: input.gender,
    phone: input.phone.trim(),
    email: input.email || null,
    address: input.address || null,
    blood_group: input.blood_group || null,
    medical_notes: input.medical_notes || null,
    primary_doctor_id: input.primary_doctor_id || null,
    physiotherapist_id: input.physiotherapist_id || null,
    referral_source: input.referral_source || 'Self',
    referral_doctor_name: input.referral_doctor_name || null,
    referral_clinic_name: input.referral_clinic_name || null,
    referral_contact: input.referral_contact || null,
    emergency_contact_name: input.emergency_contact_name || null,
    emergency_contact_phone: input.emergency_contact_phone || null,
    initial_complaint: input.initial_complaint || input.primary_complaint || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const updatedList = [newPatient, ...current.filter(p => p.id !== finalId && p.uid !== finalUid)]
  try {
    localStorage.setItem('physio_patients_cache_v5', JSON.stringify(updatedList))
    localStorage.setItem('physio_patients_cache', JSON.stringify(updatedList))
  } catch (_) {}

  // If initial baseline assessment score provided, save it
  if (input.pain_vas !== undefined && input.pain_vas !== null) {
    await addPatientAssessment({
      patient_id: finalId,
      pain_vas: input.pain_vas,
      mobility_score: input.mobility_score ?? 60,
      functional_score: input.functional_score ?? 65,
      primary_complaint: input.primary_complaint || 'Initial Pain & Mobility Evaluation',
      notes: input.medical_notes || 'Baseline scores logged at patient registration.',
    })
  }

  return { id: finalId, uid: finalUid }
}

export async function addPatient(input: {
  full_name: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  phone: string
  email?: string | null
  address?: string | null
  blood_group?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | null
  medical_notes?: string | null
  primary_doctor_id?: string | null
  physiotherapist_id?: string | null
  primary_complaint?: string | null
  pain_vas?: number | null
  mobility_score?: number | null
  functional_score?: number | null
}): Promise<Patient> {
  const regResult = await registerPatient(input)
  const current = await getPatients()
  const created = current.find(p => p.id === regResult.id || p.uid === regResult.uid)
  if (created) return created

  return {
    id: regResult.id,
    uid: regResult.uid,
    full_name: input.full_name.trim(),
    age: Number(input.age),
    gender: input.gender,
    phone: input.phone.trim(),
    email: input.email || null,
    address: input.address || null,
    blood_group: input.blood_group || null,
    medical_notes: input.medical_notes || null,
    primary_doctor_id: input.primary_doctor_id || null,
    physiotherapist_id: input.physiotherapist_id || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export async function updatePatient(
  id: string,
  data: Partial<Patient>
): Promise<Patient> {
  const current = await getPatients()
  const existing = current.find(p => p.id === id || p.uid === id)
  if (!existing) {
    throw new Error(`Patient with ID ${id} not found`)
  }

  const updatedPatient: Patient = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString(),
  }

  const updatedList = current.map(p => (p.id === id || p.uid === id) ? updatedPatient : p)
  try {
    localStorage.setItem('physio_patients_cache_v5', JSON.stringify(updatedList))
    localStorage.setItem('physio_patients_cache', JSON.stringify(updatedList))
  } catch (_) {}

  try {
    await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        ...data,
      }),
    })
  } catch (err) {
    console.warn('API /api/patients update fallback:', err)
  }

  try {
    const supabase = createClient()
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    if (isUuid) {
      const isDocUuid = updatedPatient.primary_doctor_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(updatedPatient.primary_doctor_id) : false
      const isPhysioUuid = updatedPatient.physiotherapist_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(updatedPatient.physiotherapist_id) : false

      await supabase.from('patients').update({
        full_name: updatedPatient.full_name,
        age: updatedPatient.age,
        gender: updatedPatient.gender,
        phone: updatedPatient.phone,
        email: updatedPatient.email,
        address: updatedPatient.address,
        blood_group: updatedPatient.blood_group,
        medical_notes: updatedPatient.medical_notes,
        primary_doctor_id: isDocUuid ? updatedPatient.primary_doctor_id : null,
        physiotherapist_id: isPhysioUuid ? updatedPatient.physiotherapist_id : null,
        updated_at: updatedPatient.updated_at,
      }).eq('id', id)
    }
  } catch (_) {}

  return updatedPatient
}

// ================= VISITS & BILLING DATA =================
export interface BillLineItem {
  id?: string
  service_id?: string
  service_name: string
  price: number
  quantity: number
  total: number
}

export interface StoredVisit {
  id: string
  bill_number: string
  patient_id: string
  patient_uid: string
  patient_name: string
  patient_phone: string
  patient_age?: number
  patient_gender?: string
  patient_address?: string
  doctor_id?: string | null
  doctor_name?: string | null
  doctor_specialization?: string | null
  primary_doctor_id?: string | null
  primary_doctor_name?: string | null
  physiotherapist_id?: string | null
  physiotherapist_name?: string | null
  centre_id?: string | null
  centre_name?: string | null
  centre_address?: string | null
  centre_phone?: string | null
  items: BillLineItem[]
  subtotal: number
  discount: number
  discount_preset_name?: string
  total: number
  payment_mode: 'Cash' | 'Card' | 'UPI' | 'Insurance' | 'Bank Transfer'
  payment_status: 'Paid' | 'Pending'
  notes?: string
  visit_date: string
  created_at: string
}

const DEFAULT_VISITS: StoredVisit[] = [
  {
    id: 'vis-101',
    bill_number: 'INV-202608-0014',
    patient_id: 'pat-101',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '+91 98765 11111',
    patient_age: 38,
    patient_gender: 'Male',
    patient_address: 'Flat 402, Green Meadows, New Friends Colony, New Delhi',
    doctor_id: 'doc-101',
    doctor_name: 'Dr. Sarah Jenkins',
    doctor_specialization: 'Orthopedic Physiotherapy',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Post-Operative Orthopedic Rehab (ACL/Knee/Hip)', price: 1100, quantity: 1, total: 1100 },
    ],
    subtotal: 1700,
    discount: 170,
    discount_preset_name: 'Welcome 10% Discount',
    total: 1530,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Initial post-ACL reconstruction evaluation. Active flexion 70 deg, significant quadriceps inhibition.',
    visit_date: new Date(Date.now() - 86400000 * 42).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 42).toISOString(),
  },
  {
    id: 'vis-102',
    bill_number: 'INV-202608-0038',
    patient_id: 'pat-101',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '+91 98765 11111',
    patient_age: 38,
    patient_gender: 'Male',
    patient_address: 'Flat 402, Green Meadows, New Friends Colony, New Delhi',
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    doctor_specialization: 'Sports Rehabilitation',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
      { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
    ],
    subtotal: 1300,
    discount: 100,
    discount_preset_name: 'Privilege Member (₹100)',
    total: 1200,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Flexion achieved 95 deg. Isometric quad sets and straight leg raises with minimal discomfort.',
    visit_date: new Date(Date.now() - 86400000 * 28).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 28).toISOString(),
  },
  {
    id: 'vis-103',
    bill_number: 'INV-202609-0005',
    patient_id: 'pat-101',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '+91 98765 11111',
    patient_age: 38,
    patient_gender: 'Male',
    patient_address: 'Flat 402, Green Meadows, New Friends Colony, New Delhi',
    doctor_id: 'doc-301',
    doctor_name: 'Dr. Priya Nair',
    doctor_specialization: 'Cardiorespiratory Rehab',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Sports Injury Rehabilitation & Conditioning', price: 1200, quantity: 1, total: 1200 },
      { service_name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, quantity: 1, total: 750 },
    ],
    subtotal: 1950,
    discount: 200,
    discount_preset_name: 'Corporate Desk Discount',
    total: 1750,
    payment_mode: 'Card',
    payment_status: 'Paid',
    notes: 'Cross-centre treatment visit at Gurugram clinic. ROM 115 deg, progression to agility drills.',
    visit_date: new Date(Date.now() - 86400000 * 10).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 'vis-104',
    bill_number: 'INV-202608-0021',
    patient_id: 'pat-102',
    patient_uid: 'CLN-202609-0002',
    patient_name: 'Ananya Sharma',
    patient_phone: '+91 98765 22222',
    patient_age: 29,
    patient_gender: 'Female',
    patient_address: '12 Poorvi Marg, Vasant Vihar, New Delhi - 110057',
    doctor_id: 'doc-201',
    doctor_name: 'Dr. Emily Watson',
    doctor_specialization: 'Neuro Physiotherapy',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Spine Decompression & Mechanical Traction', price: 950, quantity: 1, total: 950 },
    ],
    subtotal: 1550,
    discount: 155,
    discount_preset_name: 'Welcome 10% Discount',
    total: 1395,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Severe C5-C6 cervical radicular pain. 6kg intermittent traction administered with noticeable relief.',
    visit_date: new Date(Date.now() - 86400000 * 26).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 26).toISOString(),
  },
  {
    id: 'vis-105',
    bill_number: 'INV-202609-0001',
    patient_id: 'pat-102',
    patient_uid: 'CLN-202609-0002',
    patient_name: 'Ananya Sharma',
    patient_phone: '+91 98765 22222',
    patient_age: 29,
    patient_gender: 'Female',
    patient_address: '12 Poorvi Marg, Vasant Vihar, New Delhi - 110057',
    doctor_id: 'doc-202',
    doctor_name: 'Dr. Michael Chang',
    doctor_specialization: 'Spine & Posture Specialist',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
      { service_name: 'Cupping & Myofascial Release Therapy', price: 700, quantity: 1, total: 700 },
    ],
    subtotal: 1600,
    discount: 100,
    discount_preset_name: 'Staff Loyalty Discount',
    total: 1500,
    payment_mode: 'Cash',
    payment_status: 'Paid',
    notes: 'C-spine Grade II mobilization and upper trapezius myofascial release.',
    visit_date: new Date(Date.now() - 86400000 * 14).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    id: 'vis-106',
    bill_number: 'INV-202609-0012',
    patient_id: 'pat-102',
    patient_uid: 'CLN-202609-0002',
    patient_name: 'Ananya Sharma',
    patient_phone: '+91 98765 22222',
    patient_age: 29,
    patient_gender: 'Female',
    patient_address: '12 Poorvi Marg, Vasant Vihar, New Delhi - 110057',
    doctor_id: 'doc-101',
    doctor_name: 'Dr. Sarah Jenkins',
    doctor_specialization: 'Orthopedic Physiotherapy',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Follow-up Consultation & Review', price: 400, quantity: 1, total: 400 },
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
    ],
    subtotal: 1200,
    discount: 120,
    discount_preset_name: 'Privilege 10%',
    total: 1080,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Follow-up visit at New Friends Colony clinic. Cervical pain visual analog score down to 2/10.',
    visit_date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'vis-107',
    bill_number: 'INV-202608-0029',
    patient_id: 'pat-103',
    patient_uid: 'CLN-202609-0003',
    patient_name: 'Vikram Malhotra',
    patient_phone: '+91 98210 98765',
    patient_age: 54,
    patient_gender: 'Male',
    patient_address: 'Villa 45, Phase 1, DLF City, Gurugram - 122002',
    doctor_id: 'doc-301',
    doctor_name: 'Dr. Priya Nair',
    doctor_specialization: 'Cardiorespiratory Rehab',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
      { service_name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, quantity: 1, total: 750 },
    ],
    subtotal: 2250,
    discount: 250,
    discount_preset_name: 'Senior Citizen Discount',
    total: 2000,
    payment_mode: 'Card',
    payment_status: 'Paid',
    notes: 'Frozen shoulder right GH joint. Marked capsular stiffness. Grade II glide provided.',
    visit_date: new Date(Date.now() - 86400000 * 24).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 24).toISOString(),
  },
  {
    id: 'vis-108',
    bill_number: 'INV-202609-0008',
    patient_id: 'pat-103',
    patient_uid: 'CLN-202609-0003',
    patient_name: 'Vikram Malhotra',
    patient_phone: '+91 98210 98765',
    patient_age: 54,
    patient_gender: 'Male',
    patient_address: 'Villa 45, Phase 1, DLF City, Gurugram - 122002',
    doctor_id: 'doc-302',
    doctor_name: 'Dr. David Kim',
    doctor_specialization: 'Pediatric Physiotherapy',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
      { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
      { service_name: 'Kinesiology Taping & Strapping', price: 450, quantity: 1, total: 450 },
    ],
    subtotal: 1750,
    discount: 150,
    discount_preset_name: 'Loyalty Privilege',
    total: 1600,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Inferior & posterior glide mobilizations. Abduction improved to 105 deg.',
    visit_date: new Date(Date.now() - 86400000 * 8).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: 'vis-109',
    bill_number: 'INV-202609-0003',
    patient_id: 'pat-104',
    patient_uid: 'CLN-202609-0004',
    patient_name: 'Priya Sundaram',
    patient_phone: '+91 99100 87654',
    patient_age: 42,
    patient_gender: 'Female',
    patient_address: 'C-14, Maharani Bagh, New Delhi',
    doctor_id: 'doc-101',
    doctor_name: 'Dr. Sarah Jenkins',
    doctor_specialization: 'Orthopedic Physiotherapy',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Spine Decompression & Mechanical Traction', price: 950, quantity: 1, total: 950 },
    ],
    subtotal: 1550,
    discount: 150,
    discount_preset_name: 'Clinic Community Offer',
    total: 1400,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'L4-L5 spondylolisthesis evaluation. Directional preference core stabilization initiated.',
    visit_date: new Date(Date.now() - 86400000 * 18).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 18).toISOString(),
  },
  {
    id: 'vis-110',
    bill_number: 'INV-202609-0010',
    patient_id: 'pat-104',
    patient_uid: 'CLN-202609-0004',
    patient_name: 'Priya Sundaram',
    patient_phone: '+91 99100 87654',
    patient_age: 42,
    patient_gender: 'Female',
    patient_address: 'C-14, Maharani Bagh, New Delhi',
    doctor_id: 'doc-201',
    doctor_name: 'Dr. Emily Watson',
    doctor_specialization: 'Neuro Physiotherapy',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Follow-up Consultation & Review', price: 400, quantity: 1, total: 400 },
      { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
    ],
    subtotal: 900,
    discount: 0,
    total: 900,
    payment_mode: 'Cash',
    payment_status: 'Paid',
    notes: 'Cross-branch review in Vasant Vihar. Sciatica resolved, dynamic isometric core exercises prescribed.',
    visit_date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'vis-111',
    bill_number: 'INV-202608-0019',
    patient_id: 'pat-105',
    patient_uid: 'CLN-202609-0005',
    patient_name: 'Rajesh Khanna',
    patient_phone: '+91 98188 11223',
    patient_age: 61,
    patient_gender: 'Male',
    patient_address: 'B-72, Greater Kailash 1, New Delhi',
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    doctor_specialization: 'Sports Rehabilitation',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
      { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
    ],
    subtotal: 1900,
    discount: 200,
    discount_preset_name: 'Senior Citizen Discount',
    total: 1700,
    payment_mode: 'Cash',
    payment_status: 'Paid',
    notes: 'Bilateral knee osteoarthritis. High joint load. Shortwave diathermy and quad activation.',
    visit_date: new Date(Date.now() - 86400000 * 32).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 32).toISOString(),
  },
  {
    id: 'vis-112',
    bill_number: 'INV-202609-0004',
    patient_id: 'pat-105',
    patient_uid: 'CLN-202609-0005',
    patient_name: 'Rajesh Khanna',
    patient_phone: '+91 98188 11223',
    patient_age: 61,
    patient_gender: 'Male',
    patient_address: 'B-72, Greater Kailash 1, New Delhi',
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    doctor_specialization: 'Sports Rehabilitation',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Post-Operative Orthopedic Rehab (ACL/Knee/Hip)', price: 1100, quantity: 1, total: 1100 },
      { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
    ],
    subtotal: 2000,
    discount: 200,
    discount_preset_name: 'Senior Citizen Privilege',
    total: 1800,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'VMO biofeedback training and gait retraining with viscoelastic knee supports.',
    visit_date: new Date(Date.now() - 86400000 * 16).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 16).toISOString(),
  },
  {
    id: 'vis-113',
    bill_number: 'INV-202609-0006',
    patient_id: 'pat-106',
    patient_uid: 'CLN-202609-0006',
    patient_name: 'Meera Nair',
    patient_phone: '+91 97112 34567',
    patient_age: 33,
    patient_gender: 'Female',
    patient_address: 'House 89, Sushant Lok Phase 1, Gurugram',
    doctor_id: 'doc-301',
    doctor_name: 'Dr. Priya Nair',
    doctor_specialization: 'Cardiorespiratory Rehab',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Neurological Rehabilitation Session', price: 1300, quantity: 1, total: 1300 },
    ],
    subtotal: 1900,
    discount: 190,
    discount_preset_name: 'Welcome 10% Discount',
    total: 1710,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Post-partum rectus diastasis (2.5 finger gap). Transverse abdominis ultrasound recruitment.',
    visit_date: new Date(Date.now() - 86400000 * 16).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 16).toISOString(),
  },
  {
    id: 'vis-114',
    bill_number: 'INV-202609-0011',
    patient_id: 'pat-106',
    patient_uid: 'CLN-202609-0006',
    patient_name: 'Meera Nair',
    patient_phone: '+91 97112 34567',
    patient_age: 33,
    patient_gender: 'Female',
    patient_address: 'House 89, Sushant Lok Phase 1, Gurugram',
    doctor_id: 'doc-301',
    doctor_name: 'Dr. Priya Nair',
    doctor_specialization: 'Cardiorespiratory Rehab',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Follow-up Consultation & Review', price: 400, quantity: 1, total: 400 },
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
    ],
    subtotal: 1200,
    discount: 100,
    discount_preset_name: 'Loyalty Discount',
    total: 1100,
    payment_mode: 'Card',
    payment_status: 'Paid',
    notes: 'Diastasis gap reduced to 1.5 finger gap. Core stamina and functional endurance significantly higher.',
    visit_date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'vis-115',
    bill_number: 'INV-202609-0007',
    patient_id: 'pat-107',
    patient_uid: 'CLN-202609-0007',
    patient_name: 'Rohan Mehta',
    patient_phone: '+91 99998 87766',
    patient_age: 24,
    patient_gender: 'Male',
    patient_address: 'D-55, Defence Colony, New Delhi',
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    doctor_specialization: 'Sports Rehabilitation',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Sports Injury Rehabilitation & Conditioning', price: 1200, quantity: 1, total: 1200 },
      { service_name: 'Kinesiology Taping & Strapping', price: 450, quantity: 1, total: 450 },
    ],
    subtotal: 2250,
    discount: 250,
    discount_preset_name: 'Athlete Support Discount',
    total: 2000,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Grade 2 ATFL right ankle sprain. Cryotherapy & lymphatic drainage taping applied.',
    visit_date: new Date(Date.now() - 86400000 * 10).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 'vis-116',
    bill_number: 'INV-202609-0013',
    patient_id: 'pat-107',
    patient_uid: 'CLN-202609-0007',
    patient_name: 'Rohan Mehta',
    patient_phone: '+91 99998 87766',
    patient_age: 24,
    patient_gender: 'Male',
    patient_address: 'D-55, Defence Colony, New Delhi',
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    doctor_specialization: 'Sports Rehabilitation',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Sports Injury Rehabilitation & Conditioning', price: 1200, quantity: 1, total: 1200 },
    ],
    subtotal: 1200,
    discount: 100,
    discount_preset_name: 'Loyalty Discount',
    total: 1100,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Single leg stance stability test passed with zero lateral translation. Cleared for light jogging.',
    visit_date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'vis-117',
    bill_number: 'INV-202608-0027',
    patient_id: 'pat-108',
    patient_uid: 'CLN-202609-0008',
    patient_name: 'Sunita Gupta',
    patient_phone: '+91 98114 45566',
    patient_age: 68,
    patient_gender: 'Female',
    patient_address: '24 Anand Lok, New Delhi',
    doctor_id: 'doc-201',
    doctor_name: 'Dr. Emily Watson',
    doctor_specialization: 'Neuro Physiotherapy',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Stroke & Paralysis Functional Rehab', price: 1500, quantity: 1, total: 1500 },
      { service_name: 'Neurological Rehabilitation Session', price: 1300, quantity: 1, total: 1300 },
    ],
    subtotal: 2800,
    discount: 300,
    discount_preset_name: 'Senior Citizen Package',
    total: 2500,
    payment_mode: 'Card',
    payment_status: 'Paid',
    notes: 'Post-stroke hemiparesis. Bobath neuro-developmental facilitation for upper limb motor recovery.',
    visit_date: new Date(Date.now() - 86400000 * 25).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 25).toISOString(),
  },
  {
    id: 'vis-118',
    bill_number: 'INV-202609-0009',
    patient_id: 'pat-108',
    patient_uid: 'CLN-202609-0008',
    patient_name: 'Sunita Gupta',
    patient_phone: '+91 98114 45566',
    patient_age: 68,
    patient_gender: 'Female',
    patient_address: '24 Anand Lok, New Delhi',
    doctor_id: 'doc-202',
    doctor_name: 'Dr. Michael Chang',
    doctor_specialization: 'Spine & Posture Specialist',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Neurological Rehabilitation Session', price: 1300, quantity: 1, total: 1300 },
      { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
    ],
    subtotal: 2200,
    discount: 200,
    discount_preset_name: 'Senior Citizen Discount',
    total: 2000,
    payment_mode: 'Cash',
    payment_status: 'Paid',
    notes: 'Sit-to-stand transfers achieved independently. Quadripod cane gait stability verified.',
    visit_date: new Date(Date.now() - 86400000 * 9).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
  {
    id: 'vis-119',
    bill_number: 'INV-202608-0033',
    patient_id: 'pat-109',
    patient_uid: 'CLN-202609-0009',
    patient_name: 'Amit Chawla',
    patient_phone: '+91 98711 22334',
    patient_age: 47,
    patient_gender: 'Male',
    patient_address: 'Tower 3, Nirvana Country, Sector 50, Gurugram',
    doctor_id: 'doc-302',
    doctor_name: 'Dr. David Kim',
    doctor_specialization: 'Pediatric Physiotherapy',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
    centre_phone: '+91 92171 83736',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, quantity: 1, total: 750 },
      { service_name: 'Cupping & Myofascial Release Therapy', price: 700, quantity: 1, total: 700 },
    ],
    subtotal: 2050,
    discount: 200,
    discount_preset_name: 'Corporate Desk Discount',
    total: 1850,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Tennis elbow right forearm. Trigger points in ECRB and extensor digitorum deactivated.',
    visit_date: new Date(Date.now() - 86400000 * 20).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: 'vis-120',
    bill_number: 'INV-202609-0002',
    patient_id: 'pat-110',
    patient_uid: 'CLN-202609-0010',
    patient_name: 'Dr. Kavita Rao',
    patient_phone: '+91 98200 33445',
    patient_age: 52,
    patient_gender: 'Female',
    patient_address: '18 Shanti Niketan, New Delhi',
    doctor_id: 'doc-201',
    doctor_name: 'Dr. Emily Watson',
    doctor_specialization: 'Neuro Physiotherapy',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    centre_address: '86 Basement, Poorvi Marg, Indian Air Lines & Air India Estate, Vasant Vihar, New Delhi, Delhi 110057',
    centre_phone: '08700264533',
    items: [
      { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
      { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
    ],
    subtotal: 1500,
    discount: 150,
    discount_preset_name: 'Doctor Referral Privilege',
    total: 1350,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Thoracic outlet syndrome. First rib mobilization and scalene trigger point deactivation.',
    visit_date: new Date(Date.now() - 86400000 * 14).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    id: 'vis-121',
    bill_number: 'INV-202609-0014',
    patient_id: 'pat-110',
    patient_uid: 'CLN-202609-0010',
    patient_name: 'Dr. Kavita Rao',
    patient_phone: '+91 98200 33445',
    patient_age: 52,
    patient_gender: 'Female',
    patient_address: '18 Shanti Niketan, New Delhi',
    doctor_id: 'doc-101',
    doctor_name: 'Dr. Sarah Jenkins',
    doctor_specialization: 'Orthopedic Physiotherapy',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
    centre_phone: '08383936905',
    items: [
      { service_name: 'Follow-up Consultation & Review', price: 400, quantity: 1, total: 400 },
      { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
    ],
    subtotal: 1200,
    discount: 100,
    discount_preset_name: 'Doctor Privilege',
    total: 1100,
    payment_mode: 'UPI',
    payment_status: 'Paid',
    notes: 'Cross-centre follow-up in NFC clinic. Bilateral finger numbness completely subsided.',
    visit_date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
]

export async function getVisits(centreId?: string, query?: string): Promise<StoredVisit[]> {
  const CACHE_KEY = 'physio_visits_cache_v7'
  
  // 1. Read local cache first
  let cachedVisits: StoredVisit[] = []
  const cachedRaw = localStorage.getItem(CACHE_KEY) || localStorage.getItem('physio_visits_cache')
  if (cachedRaw) {
    try {
      const parsed = JSON.parse(cachedRaw)
      if (Array.isArray(parsed)) cachedVisits = parsed
    } catch (_) {}
  }
  if (cachedVisits.length === 0) {
    cachedVisits = DEFAULT_VISITS
  }

  let dbVisits: StoredVisit[] = []
  try {
    const qParam = centreId && centreId !== 'all' ? `?centreId=${encodeURIComponent(centreId)}` : ''
    const res = await fetch(`/api/visits${qParam}`, { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        dbVisits = json.data
      }
    }
  } catch (_) {}

  if (dbVisits.length === 0) {
    try {
      const supabase = createClient()
      let q = supabase.from('visits').select('*, visit_services(*), patients(*)').order('created_at', { ascending: false })
      if (centreId && centreId !== 'all') {
        q = q.eq('centre_id', centreId)
      }
      const { data } = await q
      if (data && data.length > 0) {
        dbVisits = data.map((v: any) => ({
          id: v.id,
          bill_number: v.bill_number,
          patient_id: v.patient_id,
          patient_uid: v.patients?.uid || 'CLN-PATIENT',
          patient_name: v.patients?.full_name || 'Patient',
          patient_phone: v.patients?.phone || '',
          patient_age: v.patients?.age,
          patient_gender: v.patients?.gender,
          patient_address: v.patients?.address || '',
          doctor_id: v.doctor_id,
          doctor_name: v.doctor_name,
          doctor_specialization: '',
          primary_doctor_id: v.primary_doctor_id || null,
          primary_doctor_name: v.primary_doctor_name || null,
          physiotherapist_id: v.physiotherapist_id || null,
          physiotherapist_name: v.physiotherapist_name || null,
          centre_id: v.centre_id,
          centre_name: v.centre_name,
          centre_address: '',
          centre_phone: '',
          items: (v.visit_services || []).map((s: any) => ({
            id: s.id,
            service_id: s.service_id,
            service_name: s.service_name,
            price: Number(s.price) || 0,
            quantity: Number(s.quantity) || 1,
            total: (Number(s.price) || 0) * (Number(s.quantity) || 1),
          })),
          subtotal: Number(v.subtotal) || 0,
          discount: Number(v.discount) || 0,
          total: Number(v.total) || 0,
          payment_mode: (v.payment_mode as any) || 'Cash',
          payment_status: 'Paid',
          visit_date: v.visit_date,
          created_at: v.created_at,
        }))
      }
    } catch (_) {}
  }

  // Merge DB visits with cached visits (deduplicating by ID and bill_number)
  const map = new Map<string, StoredVisit>()
  
  // Cached first
  cachedVisits.forEach(v => {
    if (v.id) map.set(v.id, v)
    if (v.bill_number) map.set(v.bill_number, v)
  })

  // Supabase DB visits over cached
  dbVisits.forEach(v => {
    if (v.id) map.set(v.id, v)
    if (v.bill_number) map.set(v.bill_number, v)
  })

  const mergedList = Array.from(new Set(map.values())).map((v, idx) => {
    const defaultDocId = v.doctor_id || (idx % 2 === 0 ? 'doc-101' : 'doc-102')
    const defaultDocName = v.doctor_name || (idx % 2 === 0 ? 'Dr. Sarah Jenkins' : 'Dr. Rajesh Sharma')
    const defaultPhysioId = idx % 2 === 0 ? 'pt-101' : 'pt-102'
    const defaultPhysioName = idx % 2 === 0 ? 'PT Ananya Sen' : 'PT Vikram Verma'

    return {
      ...v,
      primary_doctor_id: v.primary_doctor_id || defaultDocId,
      primary_doctor_name: v.primary_doctor_name || defaultDocName,
      physiotherapist_id: v.physiotherapist_id || defaultPhysioId,
      physiotherapist_name: v.physiotherapist_name || defaultPhysioName,
    }
  }).sort((a, b) => {
    const da = new Date(a.created_at || a.visit_date || 0).getTime()
    const db = new Date(b.created_at || b.visit_date || 0).getTime()
    return db - da
  })

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(mergedList))
    localStorage.setItem('physio_visits_cache', JSON.stringify(mergedList))
  } catch (_) {}

  return filterVisits(mergedList, centreId, query)
}

function filterVisits(list: StoredVisit[], centreId?: string, query?: string): StoredVisit[] {
  let res = list
  if (centreId && centreId !== 'all') {
    res = res.filter(v => v.centre_id === centreId || v.centre_name?.toLowerCase().includes(centreId.toLowerCase()))
  }
  if (query?.trim()) {
    const q = query.toLowerCase().trim()
    res = res.filter(v =>
      v.bill_number.toLowerCase().includes(q) ||
      v.patient_name.toLowerCase().includes(q) ||
      v.patient_uid.toLowerCase().includes(q) ||
      v.patient_phone.includes(q) ||
      (v.doctor_name && v.doctor_name.toLowerCase().includes(q)) ||
      (v.primary_doctor_name && v.primary_doctor_name.toLowerCase().includes(q)) ||
      (v.physiotherapist_name && v.physiotherapist_name.toLowerCase().includes(q)) ||
      (v.centre_name && v.centre_name.toLowerCase().includes(q))
    )
  }
  return res
}

export async function saveVisit(
  visitData: {
    patient: Patient
    doctor?: Doctor | null
    primaryDoctor?: Doctor | null
    physiotherapist?: Physiotherapist | null
    primary_doctor_id?: string | null
    primary_doctor_name?: string | null
    physiotherapist_id?: string | null
    physiotherapist_name?: string | null
    centre?: Centre | null
    items: BillLineItem[]
    subtotal: number
    discount: number
    discountPresetName?: string
    total: number
    paymentMode: 'Cash' | 'Card' | 'UPI' | 'Insurance' | 'Bank Transfer'
    notes?: string
  }
): Promise<StoredVisit> {
  const current = await getVisits()
  const now = new Date()
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
  const billNumber = `INV-${yyyymm}-${String(current.length + 1).padStart(4, '0')}`

  const primaryDocId = visitData.primary_doctor_id || visitData.primaryDoctor?.id || visitData.patient?.primary_doctor_id || null
  const primaryDocName = visitData.primary_doctor_name || visitData.primaryDoctor?.name || null
  const physioId = visitData.physiotherapist_id || visitData.physiotherapist?.id || visitData.patient?.physiotherapist_id || null
  const physioName = visitData.physiotherapist_name || visitData.physiotherapist?.name || null

  const newVisit: StoredVisit = {
    id: `vis-${Date.now()}`,
    bill_number: billNumber,
    patient_id: visitData.patient.id,
    patient_uid: visitData.patient.uid,
    patient_name: visitData.patient.full_name,
    patient_phone: visitData.patient.phone,
    patient_age: visitData.patient.age,
    patient_gender: visitData.patient.gender,
    patient_address: visitData.patient.address || undefined,
    doctor_id: visitData.doctor?.id || null,
    doctor_name: visitData.doctor?.name || null,
    doctor_specialization: visitData.doctor?.specialization || null,
    primary_doctor_id: primaryDocId,
    primary_doctor_name: primaryDocName,
    physiotherapist_id: physioId,
    physiotherapist_name: physioName,
    centre_id: visitData.centre?.id || null,
    centre_name: visitData.centre?.name || null,
    centre_address: visitData.centre?.address || null,
    centre_phone: visitData.centre?.phone || null,
    items: visitData.items,
    subtotal: visitData.subtotal,
    discount: visitData.discount,
    discount_preset_name: visitData.discountPresetName,
    total: visitData.total,
    payment_mode: visitData.paymentMode,
    payment_status: 'Paid',
    notes: visitData.notes,
    visit_date: now.toISOString().split('T')[0],
    created_at: now.toISOString(),
  }

  const updated = [newVisit, ...current.filter(v => v.id !== newVisit.id && v.bill_number !== newVisit.bill_number)]
  try {
    localStorage.setItem('physio_visits_cache_v7', JSON.stringify(updated))
    localStorage.setItem('physio_visits_cache', JSON.stringify(updated))
  } catch (_) {}

  try {
    const res = await fetch('/api/visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newVisit,
        patient: visitData.patient,
        items: newVisit.items,
      }),
    })
    if (res.ok) {
      const json = await res.json()
      if (json.success && json.visit?.id) {
        newVisit.id = json.visit.id
      }
    }
  } catch (err) {
    console.warn('API /api/visits POST error:', err)
  }

  try {
    const supabase = createClient()
    
    // Resolve UUID for Supabase FK if patient was created locally
    let realPatientId = visitData.patient.id
    if (!realPatientId || realPatientId.startsWith('pat-')) {
      const { data: foundP } = await supabase.from('patients').select('id').eq('uid', visitData.patient.uid).single()
      if (foundP) {
        realPatientId = foundP.id
      }
    }

    // Only attempt insert if we have a valid UUID for patient_id (or if UUID format)
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(realPatientId)
    
    if (isUuid) {
      const isDocUuid = newVisit.doctor_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newVisit.doctor_id) : false
      const isPrimaryDocUuid = newVisit.primary_doctor_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newVisit.primary_doctor_id) : false
      const isPhysioUuid = newVisit.physiotherapist_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newVisit.physiotherapist_id) : false
      const isCentreUuid = newVisit.centre_id ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newVisit.centre_id) : false

      const { data: vRecord, error } = await supabase.from('visits').insert({
        bill_number: newVisit.bill_number,
        patient_id: realPatientId,
        subtotal: newVisit.subtotal,
        discount: newVisit.discount,
        total: newVisit.total,
        payment_mode: newVisit.payment_mode === 'Bank Transfer' ? 'UPI' : newVisit.payment_mode,
        visit_date: newVisit.visit_date,
        centre_id: isCentreUuid ? newVisit.centre_id : null,
        doctor_id: isDocUuid ? newVisit.doctor_id : null,
        doctor_name: newVisit.doctor_name,
        primary_doctor_id: isPrimaryDocUuid ? newVisit.primary_doctor_id : null,
        primary_doctor_name: newVisit.primary_doctor_name,
        physiotherapist_id: isPhysioUuid ? newVisit.physiotherapist_id : null,
        physiotherapist_name: newVisit.physiotherapist_name,
        centre_name: newVisit.centre_name,
      }).select('id').single()

      if (vRecord && !error) {
        await supabase.from('visit_services').insert(
          newVisit.items.map(i => ({
            visit_id: vRecord.id,
            service_id: (i.service_id && isUuid) ? i.service_id : null,
            service_name: i.service_name,
            price: i.price,
            quantity: i.quantity,
          }))
        )
      }
    }
  } catch (err) {
    console.warn('Supabase visit save skipped due to offline/UUID fallback:', err)
  }

  return newVisit
}

export const addVisit = saveVisit

export function exportBillsToExcel(visits: StoredVisit[]) {
  const exportData = visits.map((v, idx) => ({
    'Sr No': idx + 1,
    'Invoice Number': v.bill_number,
    'Date': v.visit_date,
    'Patient UID': v.patient_uid,
    'Patient Name': v.patient_name,
    'Patient Phone': v.patient_phone,
    'Patient Age / Gender': `${v.patient_age || ''} / ${v.patient_gender || ''}`,
    'Consulting Doctor': v.doctor_name ? `Dr. ${v.doctor_name}` : 'Not Specified',
    'Clinic Centre': v.centre_name || 'New Friends Colony, New Delhi',
    'Services Breakdown': v.items.map(i => `${i.service_name} (x${i.quantity} @ ₹${i.price})`).join('; '),
    'Subtotal (INR)': v.subtotal,
    'Discount (INR)': v.discount,
    'Net Total (INR)': v.total,
    'Payment Mode': v.payment_mode,
    'Payment Status': v.payment_status,
  }))

  const ws = XLSX.utils.json_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Billing_Ledger')
  XLSX.writeFile(wb, `Physionautics_Billing_Ledger_${new Date().toISOString().split('T')[0]}.xlsx`)
}

export function exportSingleBillToExcel(v: StoredVisit) {
  const meta = [
    ['PHYSIONAUTICS CLINIC - PATIENT INVOICE & RECEIPT'],
    ['Branch / Centre:', v.centre_name || 'Physionautics Main Centre'],
    ['Centre Address:', v.centre_address || 'Clinic Reception'],
    ['Centre Phone:', v.centre_phone || ''],
    [],
    ['Invoice Number:', v.bill_number, 'Invoice Date:', v.visit_date],
    ['Patient UID:', v.patient_uid, 'Payment Mode:', v.payment_mode],
    ['Patient Name:', v.patient_name, 'Payment Status:', v.payment_status],
    ['Patient Phone:', v.patient_phone, 'Doctor:', v.doctor_name ? `Dr. ${v.doctor_name}` : 'Consultant'],
    ['Age / Gender:', `${v.patient_age || ''} / ${v.patient_gender || ''}`, 'Specialization:', v.doctor_specialization || 'Physiotherapist'],
    [],
    ['ITEMIZED CHARGES BREAKDOWN'],
    ['S.No', 'Service / Procedure Description', 'Rate (INR)', 'Qty', 'Line Total (INR)'],
  ]

  const itemsRows = v.items.map((i, idx) => [
    idx + 1,
    i.service_name,
    i.price,
    i.quantity,
    i.price * i.quantity,
  ])

  const totals = [
    [],
    ['', '', '', 'Subtotal (INR):', v.subtotal],
    ['', '', '', 'Discount Applied (INR):', v.discount],
    ['', '', '', 'GRAND TOTAL (INR):', v.total],
    [],
    ['Notes / Instructions:', v.notes || 'Thank you for choosing Physionautics. Get well soon!'],
    ['Authorized Signatory:', 'Physionautics Billing Desk'],
  ]

  const fullSheetData = [...meta, ...itemsRows, ...totals]
  const ws = XLSX.utils.aoa_to_sheet(fullSheetData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Invoice')
  XLSX.writeFile(wb, `Invoice_${v.bill_number}_${v.patient_uid}.xlsx`)
}

// ================= PACKAGES & PATIENT CREDITS =================
export const DEFAULT_PACKAGES: PackagePreset[] = [
  {
    id: 'pkg-1',
    name: '5-Session Pain Relief & Recovery Pack',
    description: 'Includes 5 manual therapy & electrotherapy sessions with home exercise protocol.',
    total_sessions: 5,
    price: 3600,
    validity_days: 60,
    is_active: true,
  },
  {
    id: 'pkg-2',
    name: '10-Session Comprehensive Rehab Bundle',
    description: '10 structured sessions with doctor reviews, dry needling, and joint mobilization.',
    total_sessions: 10,
    price: 6800,
    validity_days: 90,
    is_active: true,
  },
  {
    id: 'pkg-3',
    name: '20-Session Spine & Neuro Extended Rehab',
    description: 'Ideal for stroke, paralysis, or severe spinal disc rehabilitation.',
    total_sessions: 20,
    price: 12500,
    validity_days: 180,
    is_active: true,
  },
  {
    id: 'pkg-4',
    name: 'Post-Operative Orthopedic 8-Pack',
    description: 'ACL, knee replacement, or shoulder post-surgery mobilization.',
    total_sessions: 8,
    price: 7200,
    validity_days: 90,
    is_active: true,
  },
  {
    id: 'pkg-5',
    name: 'Elderly Care & Gait Training 6-Pack',
    description: 'Fall prevention, balance retraining, and geriatric strengthening.',
    total_sessions: 6,
    price: 4200,
    validity_days: 60,
    is_active: true,
  },
]

export const DEFAULT_PATIENT_CREDITS: PatientPackageCredit[] = [
  {
    id: 'cred-1',
    patient_id: 'pat-1',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '+91 98765 11111',
    package_id: 'pkg-2',
    package_name: '10-Session Comprehensive Rehab Bundle',
    total_sessions: 10,
    remaining_sessions: 7,
    used_sessions: 3,
    price_paid: 6800,
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    purchased_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    expires_at: new Date(Date.now() + 86400000 * 83).toISOString(),
    status: 'Active',
  },
]

export async function getPackages(): Promise<PackagePreset[]> {
  const cached = localStorage.getItem('physio_packages_cache')
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      if (parsed.length > 0) return parsed
    } catch (_) {}
  }
  localStorage.setItem('physio_packages_cache', JSON.stringify(DEFAULT_PACKAGES))
  return DEFAULT_PACKAGES
}

export async function savePackage(pkg: Partial<PackagePreset>): Promise<PackagePreset> {
  const current = await getPackages()
  let updated: PackagePreset[]
  let saved: PackagePreset

  if (pkg.id) {
    saved = { ...current.find(p => p.id === pkg.id)!, ...pkg } as PackagePreset
    updated = current.map(p => p.id === pkg.id ? saved : p)
  } else {
    saved = {
      id: `pkg-${Date.now()}`,
      name: pkg.name || 'Custom Package',
      description: pkg.description || '',
      total_sessions: Number(pkg.total_sessions) || 5,
      price: Number(pkg.price) || 3000,
      validity_days: Number(pkg.validity_days) || 60,
      is_active: true,
      created_at: new Date().toISOString(),
    }
    updated = [...current, saved]
  }
  localStorage.setItem('physio_packages_cache', JSON.stringify(updated))
  return saved
}

export async function deletePackage(id: string): Promise<void> {
  const current = await getPackages()
  const updated = current.filter(p => p.id !== id)
  localStorage.setItem('physio_packages_cache', JSON.stringify(updated))
}

export async function getPatientCredits(patientId?: string): Promise<PatientPackageCredit[]> {
  let list: PatientPackageCredit[] = []
  const cached = localStorage.getItem('physio_patient_credits_cache')
  if (cached) {
    try { list = JSON.parse(cached) } catch (_) {}
  } else {
    list = DEFAULT_PATIENT_CREDITS
    localStorage.setItem('physio_patient_credits_cache', JSON.stringify(DEFAULT_PATIENT_CREDITS))
  }

  if (patientId) {
    return list.filter(c => c.patient_id === patientId || c.patient_uid === patientId)
  }
  return list
}

export async function purchasePatientPackage(data: {
  patient: Patient
  packagePreset: PackagePreset
  centre?: Centre | null
  paymentMode: string
}): Promise<PatientPackageCredit> {
  const current = await getPatientCredits()
  const now = new Date()
  const expiresAt = new Date(now.getTime() + (data.packagePreset.validity_days || 60) * 86400000)

  const newCredit: PatientPackageCredit = {
    id: `cred-${Date.now()}`,
    patient_id: data.patient.id,
    patient_uid: data.patient.uid,
    patient_name: data.patient.full_name,
    patient_phone: data.patient.phone,
    package_id: data.packagePreset.id,
    package_name: data.packagePreset.name,
    total_sessions: data.packagePreset.total_sessions,
    remaining_sessions: data.packagePreset.total_sessions,
    used_sessions: 0,
    price_paid: data.packagePreset.price,
    centre_id: data.centre?.id || null,
    centre_name: data.centre?.name || null,
    purchased_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
    status: 'Active',
  }

  const updated = [newCredit, ...current]
  localStorage.setItem('physio_patient_credits_cache', JSON.stringify(updated))
  return newCredit
}

export async function redeemPackageSession(creditId: string): Promise<{ success: boolean; remaining: number }> {
  const current = await getPatientCredits()
  let remaining = 0
  const updated = current.map(c => {
    if (c.id === creditId && c.remaining_sessions > 0) {
      const nextRemaining = c.remaining_sessions - 1
      const nextUsed = c.used_sessions + 1
      remaining = nextRemaining
      return {
        ...c,
        remaining_sessions: nextRemaining,
        used_sessions: nextUsed,
        status: nextRemaining <= 0 ? 'Exhausted' as const : 'Active' as const,
      }
    }
    return c
  })

  localStorage.setItem('physio_patient_credits_cache', JSON.stringify(updated))
  return { success: true, remaining }
}

// ================= PATIENT FEEDBACK =================
export const DEFAULT_FEEDBACK: PatientFeedback[] = [
  {
    id: 'fb-1',
    bill_number: 'INV-202609-0001',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '+91 98765 11111',
    doctor_name: 'Dr. Sarah Jenkins',
    centre_name: 'New Friends Colony, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Great lower back pain relief after dry needling. Very clean clinic and polite staff!',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'fb-2',
    bill_number: 'INV-202609-0002',
    patient_uid: 'CLN-202609-0002',
    patient_name: 'Ananya Sharma',
    patient_phone: '+91 98765 22222',
    doctor_name: 'Dr. Emily Watson',
    centre_name: 'Vasant Vihar, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'My neck stiffness feels much lighter after cupping therapy. Highly recommended!',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
]

// ================= DYNAMIC FORM TEMPLATES (GOOGLE FORMS STYLE) =================

export const DEFAULT_FEEDBACK_TEMPLATES: FeedbackFormTemplate[] = [
  {
    id: 'tmpl-clinical-comprehensive',
    title: 'Physiotherapy Clinical Experience & Treatment Assessment',
    description: 'Help us ensure the highest standards of physical rehabilitation and doctor care.',
    is_active: true,
    show_doctor_badge: true,
    show_invoice_badge: true,
    show_centre_badge: true,
    show_procedures_badge: true,
    accent_color: '#0d9488',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    fields: [
      {
        id: 'q-doctor-care',
        type: 'star_rating',
        title: 'Doctor Attentiveness & Treatment Explanation',
        description: 'Did your physiotherapist listen to your symptoms and explain the therapy clearly?',
        required: true,
        category: 'doctor',
      },
      {
        id: 'q-pain-relief',
        type: 'linear_scale',
        title: 'Pain Reduction & Mobility Improvement (1 = Minimal, 10 = Maximum Relief)',
        description: 'Rate your physical improvement after today’s therapy session.',
        required: true,
        min_scale: 1,
        max_scale: 10,
        min_label: '1 (Little change)',
        max_label: '10 (Significant relief)',
        category: 'treatment',
      },
      {
        id: 'q-hygiene',
        type: 'star_rating',
        title: 'Clinic Cleanliness & Equipment Sanitization',
        description: 'How satisfied are you with the treatment bay, bed linen, and modality hygiene?',
        required: true,
        category: 'facility',
      },
      {
        id: 'q-staff-courtesy',
        type: 'star_rating',
        title: 'Reception & Front-Desk Staff Cordiality',
        description: 'Speed of billing, appointment scheduling, and polite assistance.',
        required: true,
        category: 'general',
      },
      {
        id: 'q-waiting-time',
        type: 'multiple_choice',
        title: 'How would you rate your waiting time before seeing the doctor?',
        required: false,
        options: ['Directly attended without wait (0-5 mins)', 'Short acceptable wait (5-15 mins)', 'Moderate wait (15-30 mins)', 'Long wait (> 30 mins)'],
        category: 'facility',
      },
      {
        id: 'q-improvement-areas',
        type: 'checkbox',
        title: 'Areas where you felt the most improvement today:',
        required: false,
        options: ['Pain Relief & Stiffness', 'Range of Motion & Flexibility', 'Spine / Joint Alignment', 'Muscle Strength & Posture', 'Exercise Confidence'],
        category: 'treatment',
      },
      {
        id: 'q-nps',
        type: 'nps',
        title: 'How likely are you to recommend Physionautics to friends and family?',
        description: '0 = Not Likely, 10 = Extremely Likely',
        required: true,
        min_scale: 0,
        max_scale: 10,
        category: 'general',
      },
      {
        id: 'q-remarks',
        type: 'textarea',
        title: 'Personal Remarks for Your Doctor & Care Team',
        description: 'Any specific feedback or praise for your treating therapist?',
        required: false,
        category: 'doctor',
      },
    ],
  },
  {
    id: 'tmpl-sports-postop',
    title: 'Post-Operative & Sports Rehab Progress Tracker',
    description: 'Targeted survey evaluating recovery milestones, modality comfort, and strength progression.',
    is_active: false,
    show_doctor_badge: true,
    show_invoice_badge: true,
    show_centre_badge: true,
    show_procedures_badge: true,
    accent_color: '#2563eb',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    fields: [
      {
        id: 'q-sport-guidance',
        type: 'star_rating',
        title: 'Doctor Rehabilitation Protocol & Precision',
        description: 'Quality of exercise biomechanics correction and home exercise guidance.',
        required: true,
        category: 'doctor',
      },
      {
        id: 'q-sport-pain-score',
        type: 'linear_scale',
        title: 'Post-Therapy Joint Comfort Level',
        required: true,
        min_scale: 1,
        max_scale: 10,
        min_label: '1 (Severe Discomfort)',
        max_label: '10 (Complete Comfort)',
        category: 'treatment',
      },
      {
        id: 'q-sport-modality',
        type: 'checkbox',
        title: 'Which treatment modalities provided the best comfort?',
        required: false,
        options: ['Class 4 High-Power Laser', 'Joint Mobilization / Manual Therapy', 'Dry Needling & Cupping', 'Mechanical Spine Traction', 'Therapeutic Exercise'],
        category: 'treatment',
      },
      {
        id: 'q-sport-comments',
        type: 'textarea',
        title: 'Doctor Notes & Home Workout Experience',
        required: false,
        category: 'doctor',
      },
    ],
  },
]

export async function getFeedbackTemplates(): Promise<FeedbackFormTemplate[]> {
  const CACHE_KEY = 'physio_feedback_templates_v2'
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      } catch (_) {}
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(DEFAULT_FEEDBACK_TEMPLATES))
  }
  return DEFAULT_FEEDBACK_TEMPLATES
}

export async function getActiveFeedbackTemplate(): Promise<FeedbackFormTemplate> {
  const templates = await getFeedbackTemplates()
  return templates.find(t => t.is_active) || templates[0] || DEFAULT_FEEDBACK_TEMPLATES[0]
}

export async function saveFeedbackTemplate(tmpl: Partial<FeedbackFormTemplate>): Promise<FeedbackFormTemplate> {
  const current = await getFeedbackTemplates()
  let updated: FeedbackFormTemplate[]
  let saved: FeedbackFormTemplate

  if (tmpl.id && current.some(t => t.id === tmpl.id)) {
    // If setting active, deactivate others
    if (tmpl.is_active) {
      current.forEach(t => { t.is_active = false })
    }
    saved = {
      ...current.find(t => t.id === tmpl.id)!,
      ...tmpl,
      updated_at: new Date().toISOString(),
    } as FeedbackFormTemplate
    updated = current.map(t => (t.id === tmpl.id ? saved : t))
  } else {
    if (tmpl.is_active) {
      current.forEach(t => { t.is_active = false })
    }
    saved = {
      id: `tmpl-${Date.now()}`,
      title: tmpl.title || 'Untitled Feedback Form',
      description: tmpl.description || 'Patient satisfaction and clinical survey.',
      is_active: tmpl.is_active ?? true,
      show_doctor_badge: tmpl.show_doctor_badge ?? true,
      show_invoice_badge: tmpl.show_invoice_badge ?? true,
      show_centre_badge: tmpl.show_centre_badge ?? true,
      show_procedures_badge: tmpl.show_procedures_badge ?? true,
      accent_color: tmpl.accent_color || '#0d9488',
      fields: tmpl.fields || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    updated = [saved, ...current]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('physio_feedback_templates_v2', JSON.stringify(updated))
  }
  return saved
}

export async function deleteFeedbackTemplate(id: string): Promise<void> {
  const current = await getFeedbackTemplates()
  const updated = current.filter(t => t.id !== id)
  if (updated.length > 0 && !updated.some(t => t.is_active)) {
    updated[0].is_active = true
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem('physio_feedback_templates_v2', JSON.stringify(updated))
  }
}

export async function getPatientFeedback(): Promise<PatientFeedback[]> {
  // 1. Try server API route backed by Supabase admin client
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/feedback', { cache: 'no-store' })
      if (res.ok) {
        const json = await res.json()
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          localStorage.setItem('physio_feedback_cache_v6', JSON.stringify(json.data))
          return json.data as PatientFeedback[]
        }
      }
    } catch (_) {}
  } else {
    // Server-side direct admin query if invoked in server environment
    try {
      const { createAdminClient } = await import('@/lib/supabase/admin')
      const supabase = createAdminClient()
      const { data, error } = await supabase
        .from('patient_feedback')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && data && data.length > 0) {
        return data as PatientFeedback[]
      }
    } catch (_) {}
  }

  const CACHE_KEY = 'physio_feedback_cache_v6'
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      } catch (_) {}
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(DEMO_FEEDBACK))
  }
  return DEMO_FEEDBACK
}

export async function savePatientFeedback(fb: Omit<PatientFeedback, 'id' | 'created_at'>): Promise<PatientFeedback> {
  let createdRecord: PatientFeedback | null = null

  // 1. Submit to server API route backed by Supabase admin client (bypasses RLS)
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fb),
      })
      if (res.ok) {
        const json = await res.json()
        if (json.success && json.data) {
          createdRecord = json.data as PatientFeedback
        }
      }
    } catch (err) {
      console.warn('API feedback submission error, falling back locally:', err)
    }
  }

  const newFb: PatientFeedback = createdRecord || {
    id: `fb-${Date.now()}`,
    ...fb,
    created_at: new Date().toISOString(),
  }

  // Update local cache
  if (typeof window !== 'undefined') {
    const current = await getPatientFeedback()
    const updated = [newFb, ...current.filter(f => f.id !== newFb.id)]
    localStorage.setItem('physio_feedback_cache_v6', JSON.stringify(updated))
  }
  return newFb
}

export async function getDoctorSatisfactionMetrics(): Promise<{
  doctor_name: string
  avg_rating: number
  total_reviews: number
  hygiene_score: number
  treatment_score: number
  staff_score: number
  centre_name?: string
  recent_comments: string[]
}[]> {
  const feedbacks = await getPatientFeedback()
  const doctors = await getDoctors()
  
  const map = new Map<string, {
    doctor_name: string
    ratings: number[]
    hygiene: number[]
    treatment: number[]
    staff: number[]
    centre_name?: string
    comments: string[]
  }>()

  // Initialize with known doctors
  doctors.forEach(doc => {
    map.set(doc.name, {
      doctor_name: doc.name,
      ratings: [],
      hygiene: [],
      treatment: [],
      staff: [],
      centre_name: (doc as any).centre_name || 'Assigned Clinic',
      comments: [],
    })
  })

  // Map feedbacks with normalized Dr. prefix matching
  feedbacks.forEach(fb => {
    const rawFbDoc = (fb.doctor_name || '').trim()
    const fbClean = rawFbDoc.replace(/^Dr\.\s*/i, '').toLowerCase()

    // Find if matches an existing doctor in directory
    const matchedDoc = fbClean ? doctors.find(d => {
      const dClean = d.name.replace(/^Dr\.\s*/i, '').trim().toLowerCase()
      return dClean.includes(fbClean) || fbClean.includes(dClean)
    }) : undefined

    const targetKey = matchedDoc ? matchedDoc.name : (rawFbDoc || 'Unassigned / General')
    if (!map.has(targetKey)) {
      map.set(targetKey, {
        doctor_name: targetKey,
        ratings: [],
        hygiene: [],
        treatment: [],
        staff: [],
        centre_name: fb.centre_name,
        comments: [],
      })
    }
    const entry = map.get(targetKey)!
    if (fb.rating) entry.ratings.push(fb.rating)
    if (fb.hygiene_rating) entry.hygiene.push(fb.hygiene_rating)
    if (fb.treatment_rating) entry.treatment.push(fb.treatment_rating)
    if (fb.staff_rating) entry.staff.push(fb.staff_rating)
    if (fb.comments) entry.comments.push(fb.comments)
  })

  const avg = (arr: number[]) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : 5.0)

  return Array.from(map.values()).map(item => ({
    doctor_name: item.doctor_name,
    avg_rating: avg(item.ratings),
    total_reviews: item.ratings.length,
    hygiene_score: avg(item.hygiene),
    treatment_score: avg(item.treatment),
    staff_score: avg(item.staff),
    centre_name: item.centre_name,
    recent_comments: item.comments.slice(0, 5),
  }))
}


// ================= RICH DEMO DATASETS & DATA MANAGEMENT =================

export const DEMO_PATIENTS: Patient[] = [
  {
    id: 'pat-101',
    uid: 'CLN-202609-0001',
    full_name: 'Rahul Verma',
    age: 38,
    gender: 'Male',
    phone: '9876511111',
    email: 'rahul.verma@example.com',
    address: 'D-42, South Extension Part 2, New Delhi',
    blood_group: 'B+',
    medical_notes: 'L4-L5 Lumbar Disc Bulge with Sciatica. Radiating pain to left leg.',
    created_at: new Date(Date.now() - 86400000 * 50).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-102',
    uid: 'CLN-202609-0002',
    full_name: 'Ananya Sharma',
    age: 29,
    gender: 'Female',
    phone: '9876522222',
    email: 'ananya.s@example.com',
    address: 'Flat 304, Poorvi Enclave, Vasant Vihar, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Cervical Spondylosis & Postural Tech Neck. Severe upper trapezius spasms.',
    created_at: new Date(Date.now() - 86400000 * 49).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-103',
    uid: 'CLN-202609-0003',
    full_name: 'Rajesh Singhania',
    age: 54,
    gender: 'Male',
    phone: '9876533333',
    email: 'rajesh.singhania@example.com',
    address: 'Villa 18, Arjun Marg, DLF Phase 1, Gurugram',
    blood_group: 'A+',
    medical_notes: 'Post-operative Total Knee Arthroplasty (Right Knee). Week 4 rehabilitation.',
    created_at: new Date(Date.now() - 86400000 * 48).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-104',
    uid: 'CLN-202609-0004',
    full_name: 'Meera Krishnan',
    age: 46,
    gender: 'Female',
    phone: '9876544444',
    email: 'meera.k@example.com',
    address: 'A-12, Friends Colony West, New Delhi',
    blood_group: 'AB+',
    medical_notes: 'Adhesive Capsulitis (Frozen Shoulder Left). Limited abduction & external rotation.',
    created_at: new Date(Date.now() - 86400000 * 47).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-105',
    uid: 'CLN-202609-0005',
    full_name: 'Kabir Oberoi',
    age: 24,
    gender: 'Male',
    phone: '9876555555',
    email: 'kabir.oberoi@example.com',
    address: 'Tower 4, Golf Course Road, DLF Phase 5, Gurugram',
    blood_group: 'O-',
    medical_notes: 'Sports Injury: Left ACL Reconstruction + Meniscal Repair (Football injury).',
    created_at: new Date(Date.now() - 86400000 * 46).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-106',
    uid: 'CLN-202609-0006',
    full_name: 'Sunita Agarwal',
    age: 63,
    gender: 'Female',
    phone: '9876566666',
    email: 'sunita.agarwal@example.com',
    address: '88 Basement, Poorvi Marg, Vasant Vihar, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Bilateral Knee Osteoarthritis (Grade 3). Requires quadriceps strengthening & balance drills.',
    created_at: new Date(Date.now() - 86400000 * 45).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-107',
    uid: 'CLN-202609-0007',
    full_name: 'Siddharth Roy',
    age: 34,
    gender: 'Male',
    phone: '9876577777',
    email: 'siddharth.roy@example.com',
    address: 'C-55, Nizamuddin East, New Delhi',
    blood_group: 'A-',
    medical_notes: 'Chronic Sacroiliac Joint Dysfunction and piriformis tightness.',
    created_at: new Date(Date.now() - 86400000 * 44).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-108',
    uid: 'CLN-202609-0008',
    full_name: 'Pooja Mehta',
    age: 31,
    gender: 'Female',
    phone: '9876588888',
    email: 'pooja.mehta@example.com',
    address: 'House 71, Sector 28, Gurugram',
    blood_group: 'O+',
    medical_notes: 'Lateral Epicondylitis (Tennis Elbow Right). High-power laser therapy recommended.',
    created_at: new Date(Date.now() - 86400000 * 43).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-109',
    uid: 'CLN-202609-0009',
    full_name: 'Amitav Sen',
    age: 72,
    gender: 'Male',
    phone: '9876599999',
    email: 'amitav.sen@example.com',
    address: 'C-22, Vasant Marg, Vasant Vihar, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Post-Ischemic Stroke Left Hemiparesis. Gait re-education & upper limb neuromuscular facilitation.',
    created_at: new Date(Date.now() - 86400000 * 42).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-110',
    uid: 'CLN-202609-0010',
    full_name: 'Divya Saxena',
    age: 37,
    gender: 'Female',
    phone: '9871112345',
    email: 'divya.saxena@example.com',
    address: 'E-14, CV Raman Marg, New Friends Colony, New Delhi',
    blood_group: 'AB-',
    medical_notes: 'Thoracic Kyphoscoliosis & chronic upper back pain due to desk work posture.',
    created_at: new Date(Date.now() - 86400000 * 41).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-111',
    uid: 'CLN-202609-0011',
    full_name: 'Vikram Malhotra',
    age: 45,
    gender: 'Male',
    phone: '9810011223',
    email: 'vikram.m@example.com',
    address: 'B-102, Greater Kailash 1, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Supraspinatus Tendinopathy & Subacromial Impingement in right shoulder.',
    created_at: new Date(Date.now() - 86400000 * 40).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-112',
    uid: 'CLN-202609-0012',
    full_name: 'Ritu Chaudhary',
    age: 52,
    gender: 'Female',
    phone: '9810022334',
    email: 'ritu.c@example.com',
    address: 'H-401, Uniworld City, Sector 30, Gurugram',
    blood_group: 'A+',
    medical_notes: 'Plantar Fasciitis (Bilateral) with morning heel pain & calcaneal spur.',
    created_at: new Date(Date.now() - 86400000 * 39).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-113',
    uid: 'CLN-202609-0013',
    full_name: 'Arjun Kapoor',
    age: 27,
    gender: 'Male',
    phone: '9810033445',
    email: 'arjun.k@example.com',
    address: 'Flat 12B, Shanti Niketan, New Delhi',
    blood_group: 'B-',
    medical_notes: 'Hamstring Grade 2 Strain during sprinting. Eccentric strengthening protocol.',
    created_at: new Date(Date.now() - 86400000 * 38).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-114',
    uid: 'CLN-202609-0014',
    full_name: 'Neelam Kapoor',
    age: 68,
    gender: 'Female',
    phone: '9810044556',
    email: 'neelam.k@example.com',
    address: 'C-78, Defence Colony, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Parkinsons Disease stage 2 - balance impairment, postural instability, and freezing gait.',
    created_at: new Date(Date.now() - 86400000 * 37).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-115',
    uid: 'CLN-202609-0015',
    full_name: 'Tarun Bhardwaj',
    age: 41,
    gender: 'Male',
    phone: '9810055667',
    email: 'tarun.b@example.com',
    address: 'K-9, Green Park Main, New Delhi',
    blood_group: 'A-',
    medical_notes: 'Ankylosing Spondylitis with reduced spinal mobility and morning stiffness.',
    created_at: new Date(Date.now() - 86400000 * 36).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-116',
    uid: 'CLN-202609-0016',
    full_name: 'Shweta Tiwari',
    age: 33,
    gender: 'Female',
    phone: '9810066778',
    email: 'shweta.t@example.com',
    address: 'Plot 45, Sushant Lok Phase 1, Gurugram',
    blood_group: 'AB+',
    medical_notes: 'Post-partum Diastasis Recti (3cm gap) and core weakness.',
    created_at: new Date(Date.now() - 86400000 * 35).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-117',
    uid: 'CLN-202609-0017',
    full_name: 'Manish Chawla',
    age: 50,
    gender: 'Male',
    phone: '9810077889',
    email: 'manish.c@example.com',
    address: 'House 34, Maharani Bagh, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Carpal Tunnel Syndrome (Right Hand) with numbness in thumb and index finger.',
    created_at: new Date(Date.now() - 86400000 * 34).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-118',
    uid: 'CLN-202609-0018',
    full_name: 'Kavita Joshi',
    age: 58,
    gender: 'Female',
    phone: '9810088990',
    email: 'kavita.j@example.com',
    address: 'Tower C, The Palms, South City 1, Gurugram',
    blood_group: 'O+',
    medical_notes: 'Cervicogenic Headache accompanied by vestibular dizziness.',
    created_at: new Date(Date.now() - 86400000 * 33).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-119',
    uid: 'CLN-202609-0019',
    full_name: 'Rohan Deshmukh',
    age: 22,
    gender: 'Male',
    phone: '9810099001',
    email: 'rohan.d@example.com',
    address: 'Hostel Block 4, IIT Delhi Campus, Hauz Khas',
    blood_group: 'A+',
    medical_notes: 'Ankle Inversion Sprain (ATFL partial tear) from basketball match.',
    created_at: new Date(Date.now() - 86400000 * 32).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-120',
    uid: 'CLN-202609-0020',
    full_name: 'Alka Bhattacharya',
    age: 65,
    gender: 'Female',
    phone: '9811100112',
    email: 'alka.b@example.com',
    address: 'Flat 502, Golf View Apts, Saket, New Delhi',
    blood_group: 'B-',
    medical_notes: 'Total Hip Replacement (Left) - Post-surgical week 6 gait training and hip abductor rehab.',
    created_at: new Date(Date.now() - 86400000 * 31).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-121',
    uid: 'CLN-202609-0021',
    full_name: 'Gaurav Kulkarni',
    age: 36,
    gender: 'Male',
    phone: '9811111223',
    email: 'gaurav.k@example.com',
    address: 'M-14, Hauz Khas Enclave, New Delhi',
    blood_group: 'O-',
    medical_notes: 'De Quervain Tenosynovitis (Right Wrist) from repetitive smartphone/mouse use.',
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-122',
    uid: 'CLN-202609-0022',
    full_name: 'Deepa Nambiar',
    age: 49,
    gender: 'Female',
    phone: '9811122334',
    email: 'deepa.n@example.com',
    address: 'Plot 112, Nirvana Country, Sector 50, Gurugram',
    blood_group: 'AB-',
    medical_notes: 'Patellofemoral Pain Syndrome (Runners Knee) in left knee.',
    created_at: new Date(Date.now() - 86400000 * 29).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-123',
    uid: 'CLN-202609-0023',
    full_name: 'Nitin Rastogi',
    age: 43,
    gender: 'Male',
    phone: '9811133445',
    email: 'nitin.r@example.com',
    address: 'C-19, Panchsheel Park, New Delhi',
    blood_group: 'A+',
    medical_notes: 'C5-C6 Cervical Radiculopathy radiating tingling sensation to right forearm.',
    created_at: new Date(Date.now() - 86400000 * 28).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-124',
    uid: 'CLN-202609-0024',
    full_name: 'Sangeeta Pillai',
    age: 61,
    gender: 'Female',
    phone: '9811144556',
    email: 'sangeeta.p@example.com',
    address: 'House 89, Sector 15 Part 2, Gurugram',
    blood_group: 'B+',
    medical_notes: 'Bilateral Lumbar Canal Stenosis with neurogenic claudication at 150m walking.',
    created_at: new Date(Date.now() - 86400000 * 27).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-125',
    uid: 'CLN-202609-0025',
    full_name: 'Aakash Gupta',
    age: 26,
    gender: 'Male',
    phone: '9811155667',
    email: 'aakash.g@example.com',
    address: 'G-12, Lajpat Nagar 3, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Gym injury: Pectoralis Major muscle strain and anterior shoulder soreness.',
    created_at: new Date(Date.now() - 86400000 * 26).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-126',
    uid: 'CLN-202609-0026',
    full_name: 'Pallavi Sen',
    age: 39,
    gender: 'Female',
    phone: '9811166778',
    email: 'pallavi.sen@example.com',
    address: 'Villa 42, Heritage City, MG Road, Gurugram',
    blood_group: 'A-',
    medical_notes: 'Myofascial Pain Syndrome with active trigger points across rhomboids.',
    created_at: new Date(Date.now() - 86400000 * 25).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-127',
    uid: 'CLN-202609-0027',
    full_name: 'Harish Chandra',
    age: 67,
    gender: 'Male',
    phone: '9811177889',
    email: 'harish.c@example.com',
    address: 'D-88, Gulmohar Park, New Delhi',
    blood_group: 'AB+',
    medical_notes: 'Peripheral Neuropathy lower limbs with sensory ataxia and balance instability.',
    created_at: new Date(Date.now() - 86400000 * 24).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-128',
    uid: 'CLN-202609-0028',
    full_name: 'Simran Walia',
    age: 28,
    gender: 'Female',
    phone: '9811188990',
    email: 'simran.w@example.com',
    address: 'Tower 2, Belaire, Golf Course Road, Gurugram',
    blood_group: 'O+',
    medical_notes: 'Post-arthroscopy Meniscal Repair right knee. Week 2 isometric protocol.',
    created_at: new Date(Date.now() - 86400000 * 23).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-129',
    uid: 'CLN-202609-0029',
    full_name: 'Karan Mehra',
    age: 35,
    gender: 'Male',
    phone: '9811199001',
    email: 'karan.m@example.com',
    address: 'S-214, Greater Kailash 2, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Achilles Tendinopathy (Insertional) right heel from marathon training.',
    created_at: new Date(Date.now() - 86400000 * 22).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-130',
    uid: 'CLN-202609-0030',
    full_name: 'Geeta Goswami',
    age: 56,
    gender: 'Female',
    phone: '9812200112',
    email: 'geeta.g@example.com',
    address: 'House 5, Sarvapriya Vihar, New Delhi',
    blood_group: 'A+',
    medical_notes: 'Post-mastectomy Lymphoedema right upper limb. Manual lymphatic drainage.',
    created_at: new Date(Date.now() - 86400000 * 21).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-131',
    uid: 'CLN-202609-0031',
    full_name: 'Pradeep Goel',
    age: 48,
    gender: 'Male',
    phone: '9812211223',
    email: 'pradeep.g@example.com',
    address: 'Plot 88, Sector 43, Golf Course Ext, Gurugram',
    blood_group: 'O-',
    medical_notes: 'L5-S1 Spondylolisthesis (Grade 1) with lumbar instability & hamstring tightness.',
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-132',
    uid: 'CLN-202609-0032',
    full_name: 'Sneha Reddy',
    age: 30,
    gender: 'Female',
    phone: '9812222334',
    email: 'sneha.r@example.com',
    address: 'Flat 101, Anand Lok, New Delhi',
    blood_group: 'B-',
    medical_notes: 'Temporomandibular Joint (TMJ) dysfunction with jaw clicking and masticatory spasm.',
    created_at: new Date(Date.now() - 86400000 * 19).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-133',
    uid: 'CLN-202609-0033',
    full_name: 'Yuvraj Bhatia',
    age: 19,
    gender: 'Male',
    phone: '9812233445',
    email: 'yuvraj.b@example.com',
    address: 'B-6, Safdarjung Enclave, New Delhi',
    blood_group: 'AB+',
    medical_notes: 'Recurrent Glenohumeral Anterior Shoulder Dislocation - rotator cuff strengthening.',
    created_at: new Date(Date.now() - 86400000 * 18).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-134',
    uid: 'CLN-202609-0034',
    full_name: 'Madhu Srivastava',
    age: 64,
    gender: 'Female',
    phone: '9812244556',
    email: 'madhu.s@example.com',
    address: 'House 120, Sector 14, Gurugram',
    blood_group: 'O+',
    medical_notes: 'Osteoporotic Vertebral Compression Fracture (T12) - conservative postural care.',
    created_at: new Date(Date.now() - 86400000 * 17).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-135',
    uid: 'CLN-202609-0035',
    full_name: 'Ashwin Nair',
    age: 44,
    gender: 'Male',
    phone: '9812255667',
    email: 'ashwin.n@example.com',
    address: 'C-303, Som Vihar, RK Puram, New Delhi',
    blood_group: 'A+',
    medical_notes: 'Thoracic Outlet Syndrome with right arm paraesthesia and vascular heaviness.',
    created_at: new Date(Date.now() - 86400000 * 16).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-136',
    uid: 'CLN-202609-0036',
    full_name: 'Bhavna Kapoor',
    age: 51,
    gender: 'Female',
    phone: '9812266778',
    email: 'bhavna.k@example.com',
    address: 'Villa 9, DLF Phase 2, Gurugram',
    blood_group: 'B+',
    medical_notes: 'Greater Trochanteric Pain Syndrome (Gluteal tendinopathy left hip).',
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-137',
    uid: 'CLN-202609-0037',
    full_name: 'Devendra Chauhan',
    age: 70,
    gender: 'Male',
    phone: '9812277889',
    email: 'devendra.c@example.com',
    address: 'E-33, Vasant Marg, Vasant Vihar, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Post-CABG Cardiac Rehabilitation phase 2. Aerobic conditioning and telemetry.',
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-138',
    uid: 'CLN-202609-0038',
    full_name: 'Isha Singhal',
    age: 25,
    gender: 'Female',
    phone: '9812288990',
    email: 'isha.s@example.com',
    address: 'Flat 7B, Sukhdev Vihar, New Delhi',
    blood_group: 'A-',
    medical_notes: 'Medial Tibial Stress Syndrome (Shin Splints) from half-marathon running.',
    created_at: new Date(Date.now() - 86400000 * 13).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-139',
    uid: 'CLN-202609-0039',
    full_name: 'Rajat Bajaj',
    age: 38,
    gender: 'Male',
    phone: '9812299001',
    email: 'rajat.b@example.com',
    address: 'House 56, Sector 56, Gurugram',
    blood_group: 'AB-',
    medical_notes: 'Medial Epicondylitis (Golfers Elbow Right) with wrist flexor tendinosis.',
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-140',
    uid: 'CLN-202609-0040',
    full_name: 'Zoya Khan',
    age: 32,
    gender: 'Female',
    phone: '9813300112',
    email: 'zoya.k@example.com',
    address: 'A-210, Jamia Nagar, Okhla, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Fibromyalgia - generalized widespread muscular tenderness, dry needling prescribed.',
    created_at: new Date(Date.now() - 86400000 * 11).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-141',
    uid: 'CLN-202609-0041',
    full_name: 'Suresh Menon',
    age: 60,
    gender: 'Male',
    phone: '9813311223',
    email: 'suresh.m@example.com',
    address: 'B-72, Mayfair Gardens, Hauz Khas, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Bilateral Primary Hip Osteoarthritis with restricted internal rotation.',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-142',
    uid: 'CLN-202609-0042',
    full_name: 'Tanvi Mathur',
    age: 23,
    gender: 'Female',
    phone: '9813322334',
    email: 'tanvi.m@example.com',
    address: 'Tower 8, Central Park 2, Sohna Road, Gurugram',
    blood_group: 'A+',
    medical_notes: 'Post-Bells Palsy Facial Palsy (Right) - neuromuscular electrical stimulation.',
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-143',
    uid: 'CLN-202609-0043',
    full_name: 'Harpreet Singh',
    age: 47,
    gender: 'Male',
    phone: '9813333445',
    email: 'harpreet.s@example.com',
    address: 'Plot 14, Westend Colony, Rao Tula Ram Marg, New Delhi',
    blood_group: 'B+',
    medical_notes: 'Lumbar Facet Arthropathy and chronic low back stiffness.',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-144',
    uid: 'CLN-202609-0044',
    full_name: 'Rashmi Nanda',
    age: 55,
    gender: 'Female',
    phone: '9813344556',
    email: 'rashmi.n@example.com',
    address: 'House 204, Sector 17, Gurugram',
    blood_group: 'O-',
    medical_notes: 'Post-Colles Fracture (Right Wrist) 8 weeks post-cast removal. Joint stiffness.',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-145',
    uid: 'CLN-202609-0045',
    full_name: 'Aditya Swaminathan',
    age: 31,
    gender: 'Male',
    phone: '9813355667',
    email: 'aditya.s@example.com',
    address: 'Flat 402, Tara Apts, Alaknanda, New Delhi',
    blood_group: 'AB+',
    medical_notes: 'Iliotibial (IT) Band Friction Syndrome in right lateral knee.',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-146',
    uid: 'CLN-202609-0046',
    full_name: 'Preeti Aggarwal',
    age: 42,
    gender: 'Female',
    phone: '9813366778',
    email: 'preeti.a@example.com',
    address: 'House 16, Block E, Masjid Moth, Greater Kailash 3',
    blood_group: 'A-',
    medical_notes: 'Cervical Spondylotic Myelopathy (Early) with brisk reflexes and balance training.',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-147',
    uid: 'CLN-202609-0047',
    full_name: 'Naveen Jindal',
    age: 53,
    gender: 'Male',
    phone: '9813377889',
    email: 'naveen.j@example.com',
    address: 'Villa 6, Laburnum, Sushant Lok A Block, Gurugram',
    blood_group: 'B+',
    medical_notes: 'Chronic Calcaneal Spur & Plantar Fascial Thickening left foot.',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-148',
    uid: 'CLN-202609-0048',
    full_name: 'Kavita Dasgupta',
    age: 66,
    gender: 'Female',
    phone: '9813388990',
    email: 'kavita.d@example.com',
    address: 'B-14, Maharani Bagh, New Delhi',
    blood_group: 'O+',
    medical_notes: 'Multiple Sclerosis - fatigue management, energy conservation and spasticity relief.',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-149',
    uid: 'CLN-202609-0049',
    full_name: 'Samar Pratap Singh',
    age: 21,
    gender: 'Male',
    phone: '9813399001',
    email: 'samar.s@example.com',
    address: 'House 88, Sector 4, R.K. Puram, New Delhi',
    blood_group: 'A+',
    medical_notes: 'Quadriceps Contusion & Hematoma from martial arts sparring.',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'pat-150',
    uid: 'CLN-202609-0050',
    full_name: 'Dr. Ananya Mukherjee',
    age: 46,
    gender: 'Female',
    phone: '9814400112',
    email: 'ananya.m@example.com',
    address: 'Flat 801, Beverly Park 1, MG Road, Gurugram',
    blood_group: 'AB+',
    medical_notes: 'Post-COVID Deconditioning and Restrictive Lung Pattern. Incentive spirometry & pulmonary rehab.',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function generateDemoVisits(): StoredVisit[] {
  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  const d1 = new Date(now.getTime() - 86400000 * 1).toISOString().split('T')[0]
  const d2 = new Date(now.getTime() - 86400000 * 2).toISOString().split('T')[0]
  const d3 = new Date(now.getTime() - 86400000 * 3).toISOString().split('T')[0]
  const d4 = new Date(now.getTime() - 86400000 * 4).toISOString().split('T')[0]
  const d5 = new Date(now.getTime() - 86400000 * 5).toISOString().split('T')[0]
  const d6 = new Date(now.getTime() - 86400000 * 6).toISOString().split('T')[0]
  const d7 = new Date(now.getTime() - 86400000 * 7).toISOString().split('T')[0]
  const d8 = new Date(now.getTime() - 86400000 * 8).toISOString().split('T')[0]
  const d10 = new Date(now.getTime() - 86400000 * 10).toISOString().split('T')[0]

  return [
    // === TODAY'S VISITS (ALL CENTRES & DOCTORS) ===
    {
      id: 'vis-demo-1',
      bill_number: 'INV-202609-0001',
      patient_id: 'pat-101',
      patient_uid: 'CLN-202609-0001',
      patient_name: 'Rahul Verma',
      patient_phone: '9876511111',
      patient_age: 38,
      patient_gender: 'Male',
      doctor_id: 'doc-101',
      doctor_name: 'Dr. Sarah Jenkins',
      doctor_specialization: 'Orthopedic Physiotherapy',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
      centre_phone: '08383936905',
      items: [
        { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
        { service_name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, quantity: 1, total: 750 },
        { service_name: 'Spine Decompression & Mechanical Traction', price: 950, quantity: 1, total: 950 },
      ],
      subtotal: 2300,
      discount: 200,
      discount_preset_name: 'Special Care Discount (₹200)',
      total: 2100,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Significant spasm reduction after lumbar dry needling. Ice pack applied post-session.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 5).toISOString(),
    },
    {
      id: 'vis-demo-2',
      bill_number: 'INV-202609-0002',
      patient_id: 'pat-102',
      patient_uid: 'CLN-202609-0002',
      patient_name: 'Ananya Sharma',
      patient_phone: '9876522222',
      patient_age: 29,
      patient_gender: 'Female',
      doctor_id: 'doc-201',
      doctor_name: 'Dr. Emily Watson',
      doctor_specialization: 'Neuro Physiotherapy',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      centre_address: '86 Basement, Poorvi Marg, Vasant Vihar, New Delhi – 110057',
      centre_phone: '08700264533',
      items: [
        { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
        { service_name: 'Cupping & Myofascial Release Therapy', price: 700, quantity: 1, total: 700 },
      ],
      subtotal: 1600,
      discount: 160,
      discount_preset_name: 'Welcome 10% Off',
      total: 1440,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Suboccipital release and cervical postural alignment exercises demonstrated.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 3).toISOString(),
    },
    {
      id: 'vis-demo-3',
      bill_number: 'INV-202609-0003',
      patient_id: 'pat-103',
      patient_uid: 'CLN-202609-0003',
      patient_name: 'Rajesh Singhania',
      patient_phone: '9876533333',
      patient_age: 54,
      patient_gender: 'Male',
      doctor_id: 'doc-301',
      doctor_name: 'Dr. Priya Nair',
      doctor_specialization: 'Cardiorespiratory Rehab',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
      centre_phone: '+91 92171 83736',
      items: [
        { service_name: '10-Session Comprehensive Rehab Bundle', price: 6800, quantity: 1, total: 6800 },
      ],
      subtotal: 6800,
      discount: 300,
      discount_preset_name: 'Corporate Privilege (₹300)',
      total: 6500,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Enrolled in 10-session knee arthroplasty recovery protocol. Session 1 completed.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 2).toISOString(),
    },
    {
      id: 'vis-demo-4',
      bill_number: 'INV-202609-0004',
      patient_id: 'pat-105',
      patient_uid: 'CLN-202609-0005',
      patient_name: 'Kabir Oberoi',
      patient_phone: '9876555555',
      patient_age: 24,
      patient_gender: 'Male',
      doctor_id: 'doc-102',
      doctor_name: 'Dr. Rajesh Sharma',
      doctor_specialization: 'Sports Rehabilitation',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      centre_address: 'D-819, Ground Floor, CV Raman Marg, New Friends Colony, New Delhi – 110025',
      centre_phone: '08383936905',
      items: [
        { service_name: 'Sports Injury Rehabilitation & Conditioning', price: 1200, quantity: 1, total: 1200 },
        { service_name: 'High-Power Laser Therapy (Class 4)', price: 1000, quantity: 1, total: 1000 },
      ],
      subtotal: 2200,
      discount: 0,
      total: 2200,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Proprioceptive single-leg balance and laser therapy on patellar tendon.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 1).toISOString(),
    },
    {
      id: 'vis-demo-5',
      bill_number: 'INV-202609-0005',
      patient_id: 'pat-107',
      patient_uid: 'CLN-202609-0007',
      patient_name: 'Siddharth Roy',
      patient_phone: '9876577777',
      patient_age: 34,
      patient_gender: 'Male',
      doctor_id: 'doc-202',
      doctor_name: 'Dr. Michael Chang',
      doctor_specialization: 'Spine & Posture Specialist',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      centre_address: '86 Basement, Poorvi Marg, Vasant Vihar, New Delhi – 110057',
      centre_phone: '08700264533',
      items: [
        { service_name: 'Spine Decompression & Mechanical Traction', price: 950, quantity: 2, total: 1900 },
        { service_name: 'Ergonomic Evaluation & Posture Correction', price: 850, quantity: 1, total: 850 },
      ],
      subtotal: 2750,
      discount: 250,
      discount_preset_name: 'Spine Care Package Discount',
      total: 2500,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Lumbar traction with spinal realignment protocol by Dr. Chang.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 4).toISOString(),
    },
    {
      id: 'vis-demo-6',
      bill_number: 'INV-202609-0006',
      patient_id: 'pat-108',
      patient_uid: 'CLN-202609-0008',
      patient_name: 'Pooja Mehta',
      patient_phone: '9876588888',
      patient_age: 31,
      patient_gender: 'Female',
      doctor_id: 'doc-302',
      doctor_name: 'Dr. David Kim',
      doctor_specialization: 'Pediatric Physiotherapy',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      centre_address: 'C2/17, Arjun Marg, DLF Phase 1, Gurugram, Haryana – 122002',
      centre_phone: '+91 92171 83736',
      items: [
        { service_name: 'Pediatric Physiotherapy & Motor Skills', price: 1000, quantity: 2, total: 2000 },
        { service_name: 'Kinesiology Taping & Strapping', price: 450, quantity: 1, total: 450 },
      ],
      subtotal: 2450,
      discount: 200,
      total: 2250,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Motor milestones developmental therapy and stabilizing taping.',
      visit_date: todayStr,
      created_at: new Date(now.getTime() - 3600000 * 2).toISOString(),
    },

    // === PAST DAYS: DR. SARAH JENKINS (NFC) ===
    {
      id: 'vis-demo-7',
      bill_number: 'INV-202609-0007',
      patient_id: 'pat-104',
      patient_uid: 'CLN-202609-0004',
      patient_name: 'Meera Krishnan',
      patient_phone: '9876544444',
      patient_age: 46,
      patient_gender: 'Female',
      doctor_id: 'doc-101',
      doctor_name: 'Dr. Sarah Jenkins',
      doctor_specialization: 'Orthopedic Physiotherapy',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      items: [
        { service_name: '5-Session Pain Relief & Recovery Bundle', price: 3600, quantity: 1, total: 3600 },
      ],
      subtotal: 3600,
      discount: 200,
      total: 3400,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Frozen shoulder mobilization package booked.',
      visit_date: d1,
      created_at: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: 'vis-demo-8',
      bill_number: 'INV-202609-0008',
      patient_id: 'pat-110',
      patient_uid: 'CLN-202609-0010',
      patient_name: 'Divya Saxena',
      patient_phone: '9871112345',
      patient_age: 37,
      patient_gender: 'Female',
      doctor_id: 'doc-101',
      doctor_name: 'Dr. Sarah Jenkins',
      doctor_specialization: 'Orthopedic Physiotherapy',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      items: [
        { service_name: 'Ergonomic Evaluation & Posture Correction', price: 850, quantity: 1, total: 850 },
        { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
      ],
      subtotal: 1750,
      discount: 200,
      total: 1550,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Thoracic mobilization and ergonomic chair lumbar support recommendation.',
      visit_date: d3,
      created_at: new Date(now.getTime() - 86400000 * 3).toISOString(),
    },
    {
      id: 'vis-demo-9',
      bill_number: 'INV-202609-0009',
      patient_id: 'pat-101',
      patient_uid: 'CLN-202609-0001',
      patient_name: 'Rahul Verma',
      patient_phone: '9876511111',
      doctor_id: 'doc-101',
      doctor_name: 'Dr. Sarah Jenkins',
      doctor_specialization: 'Orthopedic Physiotherapy',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      items: [
        { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
        { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
      ],
      subtotal: 1300,
      discount: 100,
      total: 1200,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Core stabilization and bridging exercises performed with good control.',
      visit_date: d4,
      created_at: new Date(now.getTime() - 86400000 * 4).toISOString(),
    },

    // === PAST DAYS: DR. RAJESH SHARMA (NFC) ===
    {
      id: 'vis-demo-10',
      bill_number: 'INV-202609-0010',
      patient_id: 'pat-105',
      patient_uid: 'CLN-202609-0005',
      patient_name: 'Kabir Oberoi',
      patient_phone: '9876555555',
      patient_age: 24,
      patient_gender: 'Male',
      doctor_id: 'doc-102',
      doctor_name: 'Dr. Rajesh Sharma',
      doctor_specialization: 'Sports Rehabilitation',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      items: [
        { service_name: '5-Session Pain Relief & Recovery Bundle', price: 3600, quantity: 1, total: 3600 },
        { service_name: 'High-Power Laser Therapy (Class 4)', price: 1000, quantity: 1, total: 1000 },
      ],
      subtotal: 4600,
      discount: 400,
      total: 4200,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'ACL return-to-sport agility and rotational conditioning drills.',
      visit_date: d2,
      created_at: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'vis-demo-11',
      bill_number: 'INV-202609-0011',
      patient_id: 'pat-103',
      patient_uid: 'CLN-202609-0003',
      patient_name: 'Rajesh Singhania',
      patient_phone: '9876533333',
      doctor_id: 'doc-102',
      doctor_name: 'Dr. Rajesh Sharma',
      doctor_specialization: 'Sports Rehabilitation',
      centre_id: 'c1111111-1111-1111-1111-111111111111',
      centre_name: 'New Friends Colony, New Delhi',
      items: [
        { service_name: 'Post-Operative Orthopedic Rehab (ACL/Knee/Hip)', price: 1100, quantity: 2, total: 2200 },
        { service_name: 'Kinesiology Taping & Strapping', price: 450, quantity: 1, total: 450 },
      ],
      subtotal: 2650,
      discount: 250,
      total: 2400,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Quadriceps activation and knee flexor progressive loading.',
      visit_date: d5,
      created_at: new Date(now.getTime() - 86400000 * 5).toISOString(),
    },

    // === PAST DAYS: DR. EMILY WATSON (VASANT VIHAR) ===
    {
      id: 'vis-demo-12',
      bill_number: 'INV-202609-0012',
      patient_id: 'pat-106',
      patient_uid: 'CLN-202609-0006',
      patient_name: 'Sunita Agarwal',
      patient_phone: '9876566666',
      patient_age: 63,
      patient_gender: 'Female',
      doctor_id: 'doc-201',
      doctor_name: 'Dr. Emily Watson',
      doctor_specialization: 'Neuro Physiotherapy',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      items: [
        { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 1, total: 800 },
        { service_name: 'Electrotherapy (IFT / TENS / Ultrasound)', price: 500, quantity: 1, total: 500 },
      ],
      subtotal: 1300,
      discount: 100,
      total: 1200,
      payment_mode: 'Cash',
      payment_status: 'Paid',
      notes: 'Knee joint IFT therapy & isometric quadriceps strengthening.',
      visit_date: d1,
      created_at: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: 'vis-demo-13',
      bill_number: 'INV-202609-0013',
      patient_id: 'pat-109',
      patient_uid: 'CLN-202609-0009',
      patient_name: 'Amitav Sen',
      patient_phone: '9876599999',
      patient_age: 72,
      patient_gender: 'Male',
      doctor_id: 'doc-201',
      doctor_name: 'Dr. Emily Watson',
      doctor_specialization: 'Neuro Physiotherapy',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      items: [
        { service_name: 'Stroke & Paralysis Functional Rehab', price: 1500, quantity: 2, total: 3000 },
        { service_name: 'Neurological Rehabilitation Session', price: 1300, quantity: 1, total: 1300 },
      ],
      subtotal: 4300,
      discount: 300,
      total: 4000,
      payment_mode: 'Insurance',
      payment_status: 'Paid',
      notes: 'Post-stroke hemiparesis gait training and upper extremity fine motor coordination.',
      visit_date: d3,
      created_at: new Date(now.getTime() - 86400000 * 3).toISOString(),
    },
    {
      id: 'vis-demo-14',
      bill_number: 'INV-202609-0014',
      patient_id: 'pat-102',
      patient_uid: 'CLN-202609-0002',
      patient_name: 'Ananya Sharma',
      patient_phone: '9876522222',
      doctor_id: 'doc-201',
      doctor_name: 'Dr. Emily Watson',
      doctor_specialization: 'Neuro Physiotherapy',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      items: [
        { service_name: 'Initial Consultation & Assessment', price: 600, quantity: 1, total: 600 },
        { service_name: 'High-Power Laser Therapy (Class 4)', price: 1000, quantity: 1, total: 1000 },
      ],
      subtotal: 1600,
      discount: 100,
      total: 1500,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Initial cervical consultation with class 4 laser on trigger bands.',
      visit_date: d6,
      created_at: new Date(now.getTime() - 86400000 * 6).toISOString(),
    },

    // === PAST DAYS: DR. MICHAEL CHANG (VASANT VIHAR) ===
    {
      id: 'vis-demo-15',
      bill_number: 'INV-202609-0015',
      patient_id: 'pat-107',
      patient_uid: 'CLN-202609-0007',
      patient_name: 'Siddharth Roy',
      patient_phone: '9876577777',
      patient_age: 34,
      patient_gender: 'Male',
      doctor_id: 'doc-202',
      doctor_name: 'Dr. Michael Chang',
      doctor_specialization: 'Spine & Posture Specialist',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      items: [
        { service_name: '20-Session Spine & Neuro Extended Rehab', price: 12500, quantity: 1, total: 12500 },
      ],
      subtotal: 12500,
      discount: 1000,
      discount_preset_name: 'Executive Rehab Package (₹1000)',
      total: 11500,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: '20-session disc decompression and postural rehabilitation protocol enrolled.',
      visit_date: d2,
      created_at: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'vis-demo-16',
      bill_number: 'INV-202609-0016',
      patient_id: 'pat-110',
      patient_uid: 'CLN-202609-0010',
      patient_name: 'Divya Saxena',
      patient_phone: '9871112345',
      doctor_id: 'doc-202',
      doctor_name: 'Dr. Michael Chang',
      doctor_specialization: 'Spine & Posture Specialist',
      centre_id: 'c2222222-2222-2222-2222-222222222222',
      centre_name: 'Vasant Vihar, New Delhi',
      items: [
        { service_name: 'Spine Decompression & Mechanical Traction', price: 950, quantity: 1, total: 950 },
        { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
      ],
      subtotal: 1850,
      discount: 150,
      total: 1700,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Cervicothoracic mobilization with gentle mechanical traction.',
      visit_date: d4,
      created_at: new Date(now.getTime() - 86400000 * 4).toISOString(),
    },

    // === PAST DAYS: DR. PRIYA NAIR (GURUGRAM) ===
    {
      id: 'vis-demo-17',
      bill_number: 'INV-202609-0017',
      patient_id: 'pat-108',
      patient_uid: 'CLN-202609-0008',
      patient_name: 'Pooja Mehta',
      patient_phone: '9876588888',
      patient_age: 31,
      patient_gender: 'Female',
      doctor_id: 'doc-301',
      doctor_name: 'Dr. Priya Nair',
      doctor_specialization: 'Cardiorespiratory Rehab',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: 'High-Power Laser Therapy (Class 4)', price: 1000, quantity: 1, total: 1000 },
        { service_name: 'Kinesiology Taping & Strapping', price: 450, quantity: 1, total: 450 },
      ],
      subtotal: 1450,
      discount: 0,
      total: 1450,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Laser therapy on extensor carpi radialis brevis tendon with inhibitory taping.',
      visit_date: d2,
      created_at: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'vis-demo-18',
      bill_number: 'INV-202609-0018',
      patient_id: 'pat-104',
      patient_uid: 'CLN-202609-0004',
      patient_name: 'Meera Krishnan',
      patient_phone: '9876544444',
      doctor_id: 'doc-301',
      doctor_name: 'Dr. Priya Nair',
      doctor_specialization: 'Cardiorespiratory Rehab',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: 'Chest Physiotherapy & Postural Drainage', price: 750, quantity: 2, total: 1500 },
        { service_name: 'Full Body Wellness & Recovery Package', price: 2500, quantity: 1, total: 2500 },
      ],
      subtotal: 4000,
      discount: 300,
      total: 3700,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Breathing re-education and thoracic capacity expansion exercises.',
      visit_date: d5,
      created_at: new Date(now.getTime() - 86400000 * 5).toISOString(),
    },
    {
      id: 'vis-demo-19',
      bill_number: 'INV-202609-0019',
      patient_id: 'pat-103',
      patient_uid: 'CLN-202609-0003',
      patient_name: 'Rajesh Singhania',
      patient_phone: '9876533333',
      doctor_id: 'doc-301',
      doctor_name: 'Dr. Priya Nair',
      doctor_specialization: 'Cardiorespiratory Rehab',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 2, total: 1800 },
        { service_name: 'Dry Needling Therapy (Trigger Point Release)', price: 750, quantity: 1, total: 750 },
      ],
      subtotal: 2550,
      discount: 150,
      total: 2400,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Patellofemoral joint glide and vastus medialis trigger release.',
      visit_date: d7,
      created_at: new Date(now.getTime() - 86400000 * 7).toISOString(),
    },

    // === PAST DAYS: DR. DAVID KIM (GURUGRAM) ===
    {
      id: 'vis-demo-20',
      bill_number: 'INV-202609-0020',
      patient_id: 'pat-108',
      patient_uid: 'CLN-202609-0008',
      patient_name: 'Pooja Mehta',
      patient_phone: '9876588888',
      patient_age: 31,
      patient_gender: 'Female',
      doctor_id: 'doc-302',
      doctor_name: 'Dr. David Kim',
      doctor_specialization: 'Pediatric Physiotherapy',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: '5-Session Pain Relief & Recovery Bundle', price: 3600, quantity: 1, total: 3600 },
      ],
      subtotal: 3600,
      discount: 300,
      total: 3300,
      payment_mode: 'UPI',
      payment_status: 'Paid',
      notes: 'Pediatric gross motor coordination and balance retraining 5-pack.',
      visit_date: d4,
      created_at: new Date(now.getTime() - 86400000 * 4).toISOString(),
    },
    {
      id: 'vis-demo-21',
      bill_number: 'INV-202609-0021',
      patient_id: 'pat-105',
      patient_uid: 'CLN-202609-0005',
      patient_name: 'Kabir Oberoi',
      patient_phone: '9876555555',
      doctor_id: 'doc-302',
      doctor_name: 'Dr. David Kim',
      doctor_specialization: 'Pediatric Physiotherapy',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: 'Pediatric Physiotherapy & Motor Skills', price: 1000, quantity: 1, total: 1000 },
        { service_name: 'Manual Therapy & Joint Mobilization', price: 900, quantity: 1, total: 900 },
      ],
      subtotal: 1900,
      discount: 100,
      total: 1800,
      payment_mode: 'Card',
      payment_status: 'Paid',
      notes: 'Youth sports biomechanics and jumping landing alignment.',
      visit_date: d6,
      created_at: new Date(now.getTime() - 86400000 * 6).toISOString(),
    },
    {
      id: 'vis-demo-22',
      bill_number: 'INV-202609-0022',
      patient_id: 'pat-101',
      patient_uid: 'CLN-202609-0001',
      patient_name: 'Rahul Verma',
      patient_phone: '9876511111',
      doctor_id: 'doc-302',
      doctor_name: 'Dr. David Kim',
      doctor_specialization: 'Pediatric Physiotherapy',
      centre_id: 'c3333333-3333-3333-3333-333333333333',
      centre_name: 'Gurugram – DLF Phase 1',
      items: [
        { service_name: 'Standard Physiotherapy Session (45 min)', price: 800, quantity: 2, total: 1600 },
      ],
      subtotal: 1600,
      discount: 100,
      total: 1500,
      payment_mode: 'Cash',
      payment_status: 'Paid',
      notes: 'Gait assessment and functional rehabilitation review.',
      visit_date: d8,
      created_at: new Date(now.getTime() - 86400000 * 8).toISOString(),
    },
  ]
}

export const DEMO_FEEDBACK: PatientFeedback[] = [
  {
    id: 'fb-demo-1',
    bill_number: 'INV-202609-0001',
    patient_uid: 'CLN-202609-0001',
    patient_name: 'Rahul Verma',
    patient_phone: '9876511111',
    doctor_name: 'Dr. Sarah Jenkins',
    centre_name: 'New Friends Colony, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Outstanding relief from lower back pain in just 3 sessions with Dr. Sarah Jenkins. Dry needling was super effective!',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'fb-demo-2',
    bill_number: 'INV-202609-0002',
    patient_uid: 'CLN-202609-0002',
    patient_name: 'Ananya Sharma',
    patient_phone: '9876522222',
    doctor_name: 'Dr. Emily Watson',
    centre_name: 'Vasant Vihar, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Dr. Emily Watson helped me recover full neck flexibility. Very clean, tranquil clinic in Vasant Vihar!',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'fb-demo-3',
    bill_number: 'INV-202609-0003',
    patient_uid: 'CLN-202609-0003',
    patient_name: 'Rajesh Singhania',
    patient_phone: '9876533333',
    doctor_name: 'Dr. Priya Nair',
    centre_name: 'Gurugram – DLF Phase 1',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'World-class knee rehabilitation facility in DLF Phase 1. Dr. Priya is exceptionally caring, patient and knowledgeable.',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: 'fb-demo-4',
    bill_number: 'INV-202609-0004',
    patient_uid: 'CLN-202609-0005',
    patient_name: 'Kabir Oberoi',
    patient_phone: '9876555555',
    doctor_name: 'Dr. Rajesh Sharma',
    centre_name: 'New Friends Colony, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Dr. Rajesh Sharma’s sports drills got me back on the football pitch after my ACL tear. 10/10 recommendation!',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'fb-demo-5',
    bill_number: 'INV-202609-0006',
    patient_uid: 'CLN-202609-0006',
    patient_name: 'Sunita Agarwal',
    patient_phone: '9876566666',
    doctor_name: 'Dr. Emily Watson',
    centre_name: 'Vasant Vihar, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Very gentle and effective physiotherapy for my knee osteoarthritis. I can now climb stairs without hesitation.',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'fb-demo-6',
    bill_number: 'INV-202609-0010',
    patient_uid: 'CLN-202609-0010',
    patient_name: 'Divya Saxena',
    patient_phone: '9871112345',
    doctor_name: 'Dr. Sarah Jenkins',
    centre_name: 'New Friends Colony, New Delhi',
    rating: 4,
    hygiene_rating: 5,
    treatment_rating: 4,
    staff_rating: 5,
    comments: 'Great ergonomic advice and posture release. Clinic ambience is very peaceful.',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'fb-demo-7',
    bill_number: 'INV-202609-0015',
    patient_uid: 'CLN-202609-0007',
    patient_name: 'Siddharth Roy',
    patient_phone: '9876577777',
    doctor_name: 'Dr. Michael Chang',
    centre_name: 'Vasant Vihar, New Delhi',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Dr. Michael Chang is an expert with spinal decompression. My chronic back stiffness has vanished!',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'fb-demo-8',
    bill_number: 'INV-202609-0020',
    patient_uid: 'CLN-202609-0008',
    patient_name: 'Pooja Mehta',
    patient_phone: '9876588888',
    doctor_name: 'Dr. David Kim',
    centre_name: 'Gurugram – DLF Phase 1',
    rating: 5,
    hygiene_rating: 5,
    treatment_rating: 5,
    staff_rating: 5,
    comments: 'Dr. David Kim was remarkably patient and kind during our pediatric motor sessions. Superb progress!',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
]

export async function seedDemoData(): Promise<{ patients: number; visits: number; feedback: number }> {
  localStorage.setItem('physio_patients_cache_v5', JSON.stringify(DEMO_PATIENTS))
  localStorage.setItem('physio_visits_cache_v7', JSON.stringify(DEFAULT_VISITS))
  localStorage.setItem('physio_feedback_cache_v6', JSON.stringify(DEMO_FEEDBACK))

  return {
    patients: DEMO_PATIENTS.length,
    visits: DEFAULT_VISITS.length,
    feedback: DEMO_FEEDBACK.length,
  }
}

export async function clearDemoData(): Promise<void> {
  const currentPatients = await getPatients()
  const currentVisits = await getVisits()
  const currentFeedback = await getPatientFeedback()

  const nonDemoPatients = currentPatients.filter(p => !p.id.startsWith('pat-') && !p.id.startsWith('pat-demo'))
  const nonDemoVisits = currentVisits.filter(v => !v.id.startsWith('vis-') && !v.id.startsWith('vis-demo'))
  const nonDemoFeedback = currentFeedback.filter(f => !f.id.startsWith('fb-') && !f.id.startsWith('fb-demo'))

  localStorage.setItem('physio_patients_cache_v5', JSON.stringify(nonDemoPatients))
  localStorage.setItem('physio_visits_cache_v7', JSON.stringify(nonDemoVisits))
  localStorage.setItem('physio_feedback_cache_v6', JSON.stringify(nonDemoFeedback))
}

export async function resetToCleanSlate(): Promise<void> {
  localStorage.setItem('physio_patients_cache_v5', JSON.stringify([]))
  localStorage.setItem('physio_visits_cache_v7', JSON.stringify([]))
  localStorage.setItem('physio_feedback_cache_v6', JSON.stringify([]))
}

export async function exportFullDatabaseBackup() {
  const [patients, visits, feedback, centres, doctors, services] = await Promise.all([
    getPatients(),
    getVisits(),
    getPatientFeedback(),
    getCentres(),
    getDoctors(),
    getServices(),
  ])

  const wb = XLSX.utils.book_new()

  // Sheet 1: Patients
  const wsPatients = XLSX.utils.json_to_sheet(patients.map(p => ({
    'UID': p.uid,
    'Name': p.full_name,
    'Age': p.age,
    'Gender': p.gender,
    'Phone': p.phone,
    'Email': p.email || '',
    'Address': p.address || '',
    'Blood Group': p.blood_group || '',
    'Medical Notes': p.medical_notes || '',
    'Registered Date': p.created_at,
  })))
  XLSX.utils.book_append_sheet(wb, wsPatients, 'Patients')

  // Sheet 2: Billing Ledger
  const wsVisits = XLSX.utils.json_to_sheet(visits.map(v => ({
    'Bill Number': v.bill_number,
    'Date': v.visit_date,
    'Patient UID': v.patient_uid,
    'Patient Name': v.patient_name,
    'Phone': v.patient_phone,
    'Centre': v.centre_name,
    'Doctor': v.doctor_name ? `Dr. ${v.doctor_name}` : '',
    'Services Breakdown': v.items?.map(i => `${i.service_name} (x${i.quantity} @ ₹${i.price})`).join('; '),
    'Subtotal': v.subtotal,
    'Discount': v.discount,
    'Total Paid': v.total,
    'Payment Mode': v.payment_mode,
    'Notes': v.notes || '',
  })))
  XLSX.utils.book_append_sheet(wb, wsVisits, 'Billing_Ledger')

  // Sheet 3: Feedback
  const wsFeedback = XLSX.utils.json_to_sheet(feedback.map(f => ({
    'Patient Name': f.patient_name,
    'Patient UID': f.patient_uid,
    'Overall Rating (1-5)': f.rating,
    'Treatment Rating': f.treatment_rating,
    'Hygiene Rating': f.hygiene_rating,
    'Staff Rating': f.staff_rating,
    'Comments / Review': f.comments || '',
    'Doctor': f.doctor_name,
    'Centre': f.centre_name,
    'Date': f.created_at,
  })))
  XLSX.utils.book_append_sheet(wb, wsFeedback, 'Patient_Feedback')

  // Sheet 4: Centres
  const wsCentres = XLSX.utils.json_to_sheet(centres)
  XLSX.utils.book_append_sheet(wb, wsCentres, 'Centres')

  // Sheet 5: Doctors
  const wsDoctors = XLSX.utils.json_to_sheet(doctors)
  XLSX.utils.book_append_sheet(wb, wsDoctors, 'Doctors')

  // Sheet 6: Services
  const wsServices = XLSX.utils.json_to_sheet(services)
  XLSX.utils.book_append_sheet(wb, wsServices, 'Services')

  XLSX.writeFile(wb, `Physionautics_Complete_Backup_${new Date().toISOString().split('T')[0]}.xlsx`)
}

// ================= CLINIC OPERATIONAL EXPENSES STORE =================
const EXPENSES_STORAGE_KEY = 'physio_expenses_v1'

const DEFAULT_EXPENSES: ClinicExpense[] = [
  {
    id: 'exp-1',
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Staff Salaries',
    description: 'Physiotherapist & Front Desk Staff Monthly Allowance',
    amount: 12500,
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    logged_by_name: 'Clinic Manager',
    payment_method: 'Bank Transfer',
    created_at: new Date().toISOString(),
  },
  {
    id: 'exp-2',
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Rent & Lease',
    description: 'Monthly Facility Rent & Maintenance Fee',
    amount: 8000,
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    logged_by_name: 'Clinic Manager',
    payment_method: 'Bank Transfer',
    created_at: new Date().toISOString(),
  },
  {
    id: 'exp-3',
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Equipment & Maintenance',
    description: 'Spine Decompression Machine Calibration & IFT Gel Re-stock',
    amount: 3500,
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    logged_by_name: 'Dr. Emily Watson',
    payment_method: 'UPI',
    created_at: new Date().toISOString(),
  },
  {
    id: 'exp-4',
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Medical Supplies',
    description: 'Acupuncture Needles, Kinesio Tapes & Sanitizer Disinfectants',
    amount: 2200,
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    logged_by_name: 'Front Desk Lead',
    payment_method: 'Cash',
    created_at: new Date().toISOString(),
  },
  {
    id: 'exp-5',
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Utilities & Bills',
    description: 'Electricity & High Speed Fiber Internet Bill',
    amount: 2800,
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    logged_by_name: 'Front Desk Lead',
    payment_method: 'UPI',
    created_at: new Date().toISOString(),
  },
]

export async function uploadExpenseReceipt(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop() || 'png'
  const fileName = `receipt-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`
  const filePath = `receipts/${fileName}`

  try {
    const supabase = createClient()
    const { data, error } = await supabase.storage.from('expense-receipts').upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    })

    if (!error && data) {
      const { data: urlData } = supabase.storage.from('expense-receipts').getPublicUrl(filePath)
      if (urlData?.publicUrl) {
        return urlData.publicUrl
      }
    }
  } catch (err) {
    console.warn('Storage bucket upload failed, using DataURL fallback:', err)
  }

  // Fallback: convert file to Base64 DataURL so proof is NEVER lost
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (e) => reject(e)
    reader.readAsDataURL(file)
  })
}

export async function uploadBroadcastMedia(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop() || 'png'
  const fileName = `broadcast-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`
  const filePath = `media/${fileName}`

  try {
    const supabase = createClient()
    const { data, error } = await supabase.storage.from('broadcast-media').upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    })

    if (!error && data) {
      const { data: urlData } = supabase.storage.from('broadcast-media').getPublicUrl(filePath)
      if (urlData?.publicUrl) {
        return urlData.publicUrl
      }
    }
  } catch (err) {
    console.warn('Broadcast media bucket upload failed:', err)
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (e) => reject(e)
    reader.readAsDataURL(file)
  })
}

export async function getExpenses(): Promise<ClinicExpense[]> {
  try {
    const res = await fetch('/api/expenses', { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        if (typeof window !== 'undefined') {
          localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(json.data))
        }
        return json.data as ClinicExpense[]
      }
    }
  } catch (_) {}

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('clinic_expenses')
      .select('*')
      .order('expense_date', { ascending: false })

    if (!error && Array.isArray(data) && data.length > 0) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(data))
      }
      return data as ClinicExpense[]
    }
  } catch (err) {
    console.warn('Supabase getExpenses fallback to local cache:', err)
  }

  if (typeof window === 'undefined') return DEFAULT_EXPENSES
  try {
    const cached = localStorage.getItem(EXPENSES_STORAGE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch (_) {}
  return DEFAULT_EXPENSES
}

export async function addExpense(expense: Omit<ClinicExpense, 'id' | 'created_at'>): Promise<ClinicExpense> {
  const newExp: ClinicExpense = {
    ...expense,
    id: `exp-${Date.now()}`,
    created_at: new Date().toISOString(),
  }

  try {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExp),
    })
    if (res.ok) {
      const json = await res.json()
      if (json.success && json.expense?.id) {
        newExp.id = json.expense.id
      }
    }
  } catch (err) {
    console.warn('API /api/expenses POST error:', err)
  }

  try {
    const current = await getExpenses()
    const updated = [newExp, ...current.filter(e => e.id !== newExp.id)]
    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('physio-expenses-updated', { detail: updated }))
    }
  } catch (err) {
    console.error('Failed to cache expense:', err)
  }
  return newExp
}

export async function updateExpense(id: string, updates: Partial<ClinicExpense>): Promise<ClinicExpense | null> {
  try {
    await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    })
  } catch (err) {
    console.warn('API /api/expenses update error:', err)
  }

  try {
    const current = await getExpenses()
    let updatedObj: ClinicExpense | null = null
    const updated = current.map(e => {
      if (e.id === id) {
        updatedObj = { ...e, ...updates }
        return updatedObj
      }
      return e
    })
    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('physio-expenses-updated', { detail: updated }))
    }
    return updatedObj
  } catch (err) {
    console.error('Failed to update expense:', err)
    return null
  }
}

export async function deleteExpense(id: string): Promise<void> {
  try {
    await fetch(`/api/expenses?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  } catch (err) {
    console.warn('API /api/expenses delete error:', err)
  }

  try {
    const current = await getExpenses()
    const updated = current.filter(e => e.id !== id)
    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('physio-expenses-updated', { detail: updated }))
    }
  } catch (err) {
    console.error('Failed to delete expense:', err)
  }
}

export function exportExpensesToExcel(expenses: ClinicExpense[]): void {
  const wb = XLSX.utils.book_new()
  const data = expenses.map(e => ({
    'Date': e.expense_date,
    'Category': e.category,
    'Description': e.description,
    'Amount (₹)': e.amount,
    'Clinic Centre': e.centre_name || 'All Centres',
    'Payment Method': e.payment_method || 'Cash',
    'Logged By': e.logged_by_name || 'Staff',
    'Receipt / Proof': e.receipt_url || 'No attachment',
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Operational_Expenses')
  XLSX.writeFile(wb, `Physionautics_Clinic_Expenses_${new Date().toISOString().split('T')[0]}.xlsx`)
}

// ================= CLINIC ATTENDANCE SYSTEM =================
export interface AttendanceRecord {
  id: string
  date: string // YYYY-MM-DD
  staff_id: string
  staff_name: string
  role: 'admin' | 'clinic_reception' | 'doctor'
  centre_id: string
  centre_name: string
  status: 'Present' | 'Absent' | 'Half-Day' | 'On Leave' | 'Late'
  check_in_time?: string
  check_out_time?: string
  notes?: string
  updated_at: string
}

const ATTENDANCE_STORAGE_KEY = 'physio_attendance_cache_v1'

const todayDateStr = new Date().toISOString().split('T')[0]

const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  // Today's attendance defaults for New Friends Colony
  {
    id: `att-today-1`,
    date: todayDateStr,
    staff_id: 'usr-centre1-01',
    staff_name: 'New Friends Colony Reception',
    role: 'clinic_reception',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    status: 'Present',
    check_in_time: '09:00 AM',
    check_out_time: '06:00 PM',
    notes: 'Morning shift check-in',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-2`,
    date: todayDateStr,
    staff_id: 'doc-101',
    staff_name: 'Dr. Sarah Jenkins',
    role: 'doctor',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    status: 'Present',
    check_in_time: '09:15 AM',
    check_out_time: '05:30 PM',
    notes: 'In-person consultations',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-3`,
    date: todayDateStr,
    staff_id: 'doc-102',
    staff_name: 'Dr. Rajesh Sharma',
    role: 'doctor',
    centre_id: 'c1111111-1111-1111-1111-111111111111',
    centre_name: 'New Friends Colony, New Delhi',
    status: 'Late',
    check_in_time: '10:05 AM',
    check_out_time: '06:30 PM',
    notes: 'Traffic delay on DND Flyway',
    updated_at: new Date().toISOString(),
  },

  // Today's attendance defaults for Vasant Vihar
  {
    id: `att-today-4`,
    date: todayDateStr,
    staff_id: 'usr-centre2-01',
    staff_name: 'Vasant Vihar Reception',
    role: 'clinic_reception',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    status: 'Present',
    check_in_time: '08:50 AM',
    check_out_time: '05:45 PM',
    notes: 'On duty',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-5`,
    date: todayDateStr,
    staff_id: 'doc-201',
    staff_name: 'Dr. Emily Watson',
    role: 'doctor',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    status: 'Present',
    check_in_time: '09:00 AM',
    check_out_time: '05:00 PM',
    notes: 'Neuro Rehab Specialist',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-6`,
    date: todayDateStr,
    staff_id: 'doc-202',
    staff_name: 'Dr. Michael Chang',
    role: 'doctor',
    centre_id: 'c2222222-2222-2222-2222-222222222222',
    centre_name: 'Vasant Vihar, New Delhi',
    status: 'On Leave',
    notes: 'Approved personal leave',
    updated_at: new Date().toISOString(),
  },

  // Today's attendance defaults for Gurugram
  {
    id: `att-today-7`,
    date: todayDateStr,
    staff_id: 'usr-centre3-01',
    staff_name: 'Gurugram DLF Phase 1 Desk',
    role: 'clinic_reception',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    status: 'Present',
    check_in_time: '09:10 AM',
    check_out_time: '06:00 PM',
    notes: 'Desk active',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-8`,
    date: todayDateStr,
    staff_id: 'doc-301',
    staff_name: 'Dr. Priya Nair',
    role: 'doctor',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    status: 'Present',
    check_in_time: '09:00 AM',
    check_out_time: '05:30 PM',
    notes: 'Cardio rehab sessions',
    updated_at: new Date().toISOString(),
  },
  {
    id: `att-today-9`,
    date: todayDateStr,
    staff_id: 'doc-302',
    staff_name: 'Dr. David Kim',
    role: 'doctor',
    centre_id: 'c3333333-3333-3333-3333-333333333333',
    centre_name: 'Gurugram – DLF Phase 1',
    status: 'Half-Day',
    check_in_time: '09:00 AM',
    check_out_time: '01:30 PM',
    notes: 'Morning shift only',
    updated_at: new Date().toISOString(),
  },
]

export async function getAttendance(date?: string, centreId?: string): Promise<AttendanceRecord[]> {
  if (typeof window === 'undefined') return DEFAULT_ATTENDANCE
  let records: AttendanceRecord[] = DEFAULT_ATTENDANCE
  try {
    const cached = localStorage.getItem(ATTENDANCE_STORAGE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length > 0) records = parsed
    }
  } catch (_) {}

  return records.filter(r => {
    if (date && r.date !== date) return false
    if (centreId && centreId !== 'all' && r.centre_id !== centreId) return false
    return true
  })
}

export async function saveAttendanceRecord(record: Partial<AttendanceRecord>): Promise<AttendanceRecord> {
  const current = await getAttendance()
  const targetDate = record.date || new Date().toISOString().split('T')[0]
  const targetStaffId = record.staff_id || 'unknown'
  
  const existingIdx = current.findIndex(r => r.date === targetDate && r.staff_id === targetStaffId)
  
  let updatedRecord: AttendanceRecord
  if (existingIdx >= 0) {
    updatedRecord = {
      ...current[existingIdx],
      ...record,
      updated_at: new Date().toISOString(),
    } as AttendanceRecord
    current[existingIdx] = updatedRecord
  } else {
    updatedRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: targetDate,
      staff_id: targetStaffId,
      staff_name: record.staff_name || 'Staff Member',
      role: record.role || 'clinic_reception',
      centre_id: record.centre_id || 'c1111111-1111-1111-1111-111111111111',
      centre_name: record.centre_name || 'New Friends Colony, New Delhi',
      status: record.status || 'Present',
      check_in_time: record.check_in_time || '09:00 AM',
      check_out_time: record.check_out_time || '06:00 PM',
      notes: record.notes || '',
      updated_at: new Date().toISOString(),
    }
    current.unshift(updatedRecord)
  }

  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(current))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('physio-attendance-updated', { detail: current }))
  }
  return updatedRecord
}

export async function markBulkAttendance(records: Partial<AttendanceRecord>[]): Promise<void> {
  for (const r of records) {
    await saveAttendanceRecord(r)
  }
}

export function exportAttendanceToExcel(records: AttendanceRecord[]): void {
  const wb = XLSX.utils.book_new()
  const data = records.map(r => ({
    'Date': r.date,
    'Employee Name': r.staff_name,
    'Role': r.role === 'doctor' ? 'Doctor / Therapist' : r.role === 'admin' ? 'Administrator' : 'Clinic Staff',
    'Clinic Centre': r.centre_name,
    'Attendance Status': r.status,
    'Check-In Time': r.check_in_time || '—',
    'Check-Out Time': r.check_out_time || '—',
    'Notes / Shift Log': r.notes || '—',
    'Last Updated': new Date(r.updated_at).toLocaleString(),
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance_Register')
  XLSX.writeFile(wb, `Physionautics_Attendance_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
}

export interface MonthlyAttendanceExportOptions {
  month: string // "YYYY-MM"
  staffId?: string // 'all' or specific staff ID
  centreId?: string // 'all' or specific centre ID
  staffList: { id: string; name: string; role: string; centre_id: string; centre_name: string }[]
}

export function exportMonthlyPersonAttendanceToExcel(options: MonthlyAttendanceExportOptions): void {
  const [yearStr, monthStr] = options.month.split('-')
  const year = parseInt(yearStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate()

  let allRecords: AttendanceRecord[] = DEFAULT_ATTENDANCE
  try {
    const cached = localStorage.getItem(ATTENDANCE_STORAGE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length > 0) allRecords = parsed
    }
  } catch (_) {}

  let targetStaff = [...options.staffList]
  if (options.staffId && options.staffId !== 'all') {
    targetStaff = targetStaff.filter(s => s.id === options.staffId)
  }
  if (options.centreId && options.centreId !== 'all') {
    targetStaff = targetStaff.filter(s => s.centre_id === options.centreId)
  }

  const recordMap = new Map<string, AttendanceRecord>()
  allRecords.forEach(r => {
    recordMap.set(`${r.date}_${r.staff_id}`, r)
  })

  const dailyLogs: any[] = []
  const personSummaries: any[] = []

  targetStaff.forEach(staff => {
    let presentDays = 0
    let lateDays = 0
    let halfDays = 0
    let leaveDays = 0
    let absentDays = 0

    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day < 10 ? `0${day}` : `${day}`
      const dateStr = `${options.month}-${dayStr}`
      const dateObj = new Date(year, monthIdx, day)
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' })
      const isSunday = dateObj.getDay() === 0

      const key = `${dateStr}_${staff.id}`
      const existing = recordMap.get(key)

      let status: string = existing?.status || (isSunday ? 'Off' : 'Present')

      if (status === 'Present') presentDays++
      else if (status === 'Late') lateDays++
      else if (status === 'Half-Day') halfDays++
      else if (status === 'On Leave') leaveDays++
      else if (status === 'Absent') absentDays++

      const checkIn = existing?.check_in_time || (status === 'Absent' || status === 'On Leave' || status === 'Off' ? '—' : '09:00 AM')
      const checkOut = existing?.check_out_time || (status === 'Absent' || status === 'On Leave' || status === 'Off' ? '—' : '06:00 PM')
      const notes = existing?.notes || (isSunday ? 'Sunday Weekly Off' : '')

      dailyLogs.push({
        'Date': dateStr,
        'Day': dayName,
        'Employee ID': staff.id,
        'Employee Name': staff.name,
        'Role': staff.role === 'doctor' ? 'Doctor / Therapist' : staff.role === 'admin' ? 'Administrator' : 'Clinic Staff',
        'Clinic Branch': staff.centre_name,
        'Attendance Status': status,
        'Check-In Time': checkIn,
        'Check-Out Time': checkOut,
        'Shift Notes': notes,
      })
    }

    const workingDaysCount = daysInMonth - Math.floor(daysInMonth / 7)
    const effectivePresent = presentDays + lateDays + (halfDays * 0.5)
    const attendancePct = workingDaysCount > 0 ? Math.min(100, Math.round((effectivePresent / workingDaysCount) * 100)) : 100

    personSummaries.push({
      'Employee ID': staff.id,
      'Employee Name': staff.name,
      'Role': staff.role === 'doctor' ? 'Doctor' : staff.role === 'admin' ? 'Admin' : 'Front Desk Staff',
      'Clinic Branch': staff.centre_name,
      'Month': options.month,
      'Total Days in Month': daysInMonth,
      'Days Present': presentDays,
      'Days Late': lateDays,
      'Half-Days': halfDays,
      'Days On Leave': leaveDays,
      'Days Absent': absentDays,
      'Attendance Score %': `${attendancePct}%`,
    })
  })

  const wb = XLSX.utils.book_new()
  const wsSummary = XLSX.utils.json_to_sheet(personSummaries)
  const wsDaily = XLSX.utils.json_to_sheet(dailyLogs)

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Monthly_Person_Summary')
  XLSX.utils.book_append_sheet(wb, wsDaily, 'Daily_Attendance_Logs')

  const fileNamePersonTag = options.staffId && options.staffId !== 'all' && targetStaff[0]
    ? `_${targetStaff[0].name.replace(/[^a-zA-Z0-9]/g, '_')}`
    : '_All_Staff'

  XLSX.writeFile(wb, `Physionautics_Attendance_Report_${options.month}${fileNamePersonTag}.xlsx`)
}

// ================= CLINICAL ASSESSMENTS (PHYSIO & NEURO) =================
export const DEFAULT_CLINICAL_ASSESSMENTS: ClinicalAssessment[] = [
  {
    id: 'ass-seed-101',
    patient_id: 'pat-1',
    patient_uid: 'CLN-202609-0001',
    type: 'physiotherapy',
    assessment_date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    doctor_id: 'doc-101',
    doctor_name: 'Dr. Sarah Jenkins',
    vas_score: 7,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    data: {
      main_problem: 'L4-L5 Lumbar Disc Herniation with Right Sciatica Radiation',
      onset_date: new Date(Date.now() - 86400000 * 20).toISOString().split('T')[0],
      cause: 'Lifting heavy equipment at home',
      pain_description: 'Sharp shooting pain into right buttock & calf',
      aggravating_factors: 'Forward bending, prolonged sitting over 20 mins',
      relieving_factors: 'Lying supine with knees flexed, hot fermentation',
      previous_treatment: 'Oral analgesics & muscle relaxants',
      medical_history_checks: ['High Blood Pressure'],
      current_medications: 'Tab Pregabalin 75mg, Tab Pantoprazole 40mg',
      allergies: 'None',
      activity_limitations: 'Difficulty walking > 500m and prolonged desk work',
      work_status: 'Working',
      type_of_work: 'IT Senior Consultant / Desk Job',
      hobbies_sports: 'Badminton (currently paused)',
      posture_observation: 'Antalgic lumbar lordosis flattening with right sciatic list',
      rom_findings: 'Lumbar flexion 40% restricted & painful; Extension full',
      mmt_findings: 'EHL Grade 4/5, Quadriceps 5/5',
      special_tests: 'SLR Positive at 40° Right, Lasegue test positive',
      clinical_diagnosis: 'Acute L4-L5 Lumbar Disc Radiculopathy with Piriformis Tightness',
      short_term_goals: 'Reduce VAS pain score from 7/10 to 3/10 within 6 sessions',
      long_term_goals: 'Full lumbar flexional ROM & return to recreational sports',
      treatment_modalities: ['Manual Therapy', 'Electrotherapy', 'Postural Training', 'Ergonomic Advice'],
      physio_name: 'Dr. Sarah Jenkins',
      patient_consent: true,
    }
  },
  {
    id: 'ass-seed-102',
    patient_id: 'pat-2',
    patient_uid: 'CLN-202609-0002',
    type: 'physiotherapy',
    assessment_date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    doctor_id: 'doc-102',
    doctor_name: 'Dr. Rajesh Sharma',
    vas_score: 6,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    data: {
      main_problem: 'Cervical Spondylosis & Trapezius Myofascial Trigger Points',
      onset_date: new Date(Date.now() - 86400000 * 14).toISOString().split('T')[0],
      cause: 'Prolonged computer monitor screen time',
      pain_description: 'Dull aching stiffness spreading to upper back & neck',
      aggravating_factors: 'End-of-day desk work, neck rotation',
      relieving_factors: 'Neck stretching, warm shower',
      previous_treatment: 'Physiotherapy 1 year ago',
      medical_history_checks: ['Diabetes'],
      current_medications: 'Metformin 500mg',
      allergies: 'None',
      activity_limitations: 'Neck stiffness while driving and overhead reading',
      work_status: 'Working',
      type_of_work: 'Corporate Executive',
      posture_observation: 'Forward head posture with rounded shoulders',
      rom_findings: 'Cervical lateral flexion restricted bilaterally 25%',
      mmt_findings: 'Deep cervical flexors 3+/5',
      special_tests: 'Spurling test negative',
      clinical_diagnosis: 'Cervical Myofascial Pain Syndrome & Postural Upper Cross Syndrome',
      short_term_goals: 'Relieve upper trapezius spasm & restore neck rotation',
      long_term_goals: 'Postural correction and workplace ergonomic compliance',
      treatment_modalities: ['Manual Therapy', 'Postural Training', 'Ergonomic Advice'],
      physio_name: 'Dr. Rajesh Sharma',
      patient_consent: true,
    }
  },
  {
    id: 'ass-seed-103',
    patient_id: 'pat-101',
    patient_uid: 'CLN-202609-0001',
    type: 'neurotherapy',
    assessment_date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    doctor_id: 'doc-201',
    doctor_name: 'Dr. Emily Watson',
    vas_score: 4,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    data: {
      diagnosis_condition: 'Post-Ischemic Stroke Right Hemiparesis',
      mode_of_onset: 'Stroke / Vascular Event',
      presenting_symptoms: 'Right arm spasticity, circumductory gait, mild dysarthria',
      main_concerns: 'Improve independent walking and right hand grasping',
      has_pain: 'Yes',
      pain_location: 'Right Shoulder',
      medical_history_checks: ['High Blood Pressure', 'Neurological Conditions'],
      current_medications: 'Aspirin 75mg, Atorvastatin 20mg, Amlodipine 5mg',
      allergies: 'None',
      history_of_falls: 'Yes',
      fall_frequency: '1 fall last month during pivot turn',
      assistive_devices_used: 'Yes',
      assistive_device_type: 'Single Point Quad Cane',
      mobility_status: 'With Assistance',
      adls_status: 'Needs Assistance',
      sitting_balance: 'Good',
      standing_balance: 'Fair',
      transfers_status: 'Assisted',
      gait_type: 'Hemiplegic',
      communication_status: 'Impaired',
      cognition_status: 'Intact',
      muscle_tone: 'Spastic',
      ashworth_scale: 'Grade 1+ on right elbow flexors',
      rom_findings: 'Right shoulder abduction limited to 110° due to tightness',
      sensation_status: 'Impaired',
      reflexes_status: 'Hyperreflexia',
      clinical_diagnosis: 'Post-Stroke Right Subacute Hemiparesis with Shoulder Subluxation Risk',
      short_term_goals: 'Improve standing balance to Good & independent sit-to-stand',
      long_term_goals: 'Independent outdoor gait without cane assistance',
      treatment_modalities: ['NDT (Neurodevelopmental)', 'PNF Techniques', 'Balance Training', 'Gait Retraining'],
      physio_name: 'Dr. Emily Watson',
      patient_consent: true,
    }
  },
  {
    id: 'ass-seed-104',
    patient_id: 'pat-102',
    patient_uid: 'CLN-202609-0002',
    type: 'physiotherapy',
    assessment_date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    doctor_id: 'doc-202',
    doctor_name: 'Dr. Michael Chang',
    vas_score: 8,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    data: {
      main_problem: 'Adhesive Capsulitis (Right Frozen Shoulder - Freezing Stage)',
      onset_date: new Date(Date.now() - 86400000 * 30).toISOString().split('T')[0],
      cause: 'Idiopathic / post-minor strain',
      pain_description: 'Severe night pain & deep joint aching',
      aggravating_factors: 'Reaching behind back, comb hair, sleeping on right side',
      relieving_factors: 'Ice packs & arm sling support',
      previous_treatment: 'Intra-articular steroid injection 2 weeks ago',
      medical_history_checks: ['Diabetes'],
      current_medications: 'Tab Glimepiride 1mg',
      allergies: 'None',
      activity_limitations: 'Unable to wear shirt independently',
      work_status: 'Working',
      posture_observation: 'Elevated right scapula with guarding posture',
      rom_findings: 'External rotation 10°, Abduction 70°, Flexion 90°',
      mmt_findings: 'Rotator cuff muscles painful 4/5',
      special_tests: 'Hawkins-Kennedy positive, Painful Arc positive',
      clinical_diagnosis: 'Stage 2 Adhesive Capsulitis Right Glenohumeral Joint',
      short_term_goals: 'Night pain reduction & increase abduction to 120°',
      long_term_goals: 'Restore full multi-planar shoulder ROM',
      treatment_modalities: ['Manual Therapy', 'Electrotherapy', 'Exercise Therapy'],
      physio_name: 'Dr. Michael Chang',
      patient_consent: true,
    }
  }
]

export async function getAssessments(patientId?: string): Promise<ClinicalAssessment[]> {
  const CACHE_KEY = 'physio_clinical_assessments_v1'
  let list: ClinicalAssessment[] = []

  // 1. Read from local cache first
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) list = parsed
      } catch (_) {}
    }
  }

  // 2. Fetch from Supabase cloud via /api/assessment
  try {
    const query = patientId ? `?patientId=${encodeURIComponent(patientId)}` : ''
    const res = await fetch(`/api/assessment${query}`, { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        // Merge cloud assessments with local cache
        const cloudList: ClinicalAssessment[] = json.data
        const map = new Map<string, ClinicalAssessment>()
        list.forEach(a => map.set(a.id, a))
        cloudList.forEach(a => map.set(a.id, a))
        list = Array.from(map.values())
        if (typeof window !== 'undefined') {
          localStorage.setItem(CACHE_KEY, JSON.stringify(list))
        }
      }
    }
  } catch (err) {
    // Offline or SSR fallback
  }

  if (list.length === 0) {
    list = DEFAULT_CLINICAL_ASSESSMENTS
    if (typeof window !== 'undefined') {
      localStorage.setItem(CACHE_KEY, JSON.stringify(DEFAULT_CLINICAL_ASSESSMENTS))
    }
  }

  const sorted = [...list].sort((a, b) => {
    const timeA = new Date(a.assessment_date || a.created_at || 0).getTime()
    const timeB = new Date(b.assessment_date || b.created_at || 0).getTime()
    return timeB - timeA
  })

  if (patientId) {
    return sorted.filter(a => a.patient_id === patientId || a.patient_uid === patientId)
  }
  return sorted
}

export async function getAssessmentById(id: string): Promise<ClinicalAssessment | null> {
  const all = await getAssessments()
  const found = all.find(a => a.id === id)
  if (found) return found

  // Fetch directly from API by ID
  try {
    const res = await fetch(`/api/assessment?aid=${encodeURIComponent(id)}`, { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        return json.data[0]
      }
    }
  } catch (_) {}

  return null
}

export async function saveAssessment(assessment: Partial<ClinicalAssessment>): Promise<ClinicalAssessment> {
  const CACHE_KEY = 'physio_clinical_assessments_v1'
  const current = await getAssessments()

  const newRecord: ClinicalAssessment = {
    id: assessment.id || `ass-${Date.now()}`,
    patient_id: assessment.patient_id || '',
    patient_uid: assessment.patient_uid || 'CLN-PATIENT',
    type: assessment.type || 'physiotherapy',
    status: assessment.status || 'completed',
    skipped_sections: assessment.skipped_sections || [],
    assessment_date: assessment.assessment_date || new Date().toISOString().split('T')[0],
    doctor_id: assessment.doctor_id || null,
    doctor_name: assessment.doctor_name || null,
    vas_score: assessment.vas_score !== undefined && assessment.vas_score !== null ? Number(assessment.vas_score) : null,
    data: assessment.data || {},
    created_at: assessment.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const updated = [newRecord, ...current.filter(a => a.id !== newRecord.id)]

  if (typeof window !== 'undefined') {
    localStorage.setItem(CACHE_KEY, JSON.stringify(updated))
  }

  // Persist directly to Supabase cloud
  try {
    const res = await fetch('/api/assessment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord),
    })
    if (!res.ok) {
      console.warn('Supabase assessment sync warning, status:', res.status)
    }
  } catch (err) {
    console.warn('Background Supabase assessment sync error:', err)
  }

  return newRecord
}

export async function savePatientConsent(consent: Partial<import('@/lib/supabase/types').PatientConsent>) {
  const CACHE_KEY = 'physio_patient_consents_v1'
  const res = await fetch('/api/consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(consent),
  })
  const json = await res.json()
  const saved = json.data || consent
  if (typeof window !== 'undefined' && saved?.patient_uid) {
    try {
      const existing = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
      existing[saved.patient_uid] = saved
      localStorage.setItem(CACHE_KEY, JSON.stringify(existing))
    } catch (_) {}
  }
  return saved
}

export async function getPatientConsent(uidOrId: string): Promise<import('@/lib/supabase/types').PatientConsent | null> {
  const CACHE_KEY = 'physio_patient_consents_v1'
  try {
    const res = await fetch(`/api/consent?uid=${encodeURIComponent(uidOrId)}&patientId=${encodeURIComponent(uidOrId)}`, { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        return json.data[0]
      }
    }
  } catch (_) {}
  if (typeof window !== 'undefined') {
    try {
      const existing = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
      return existing[uidOrId] || null
    } catch (_) {}
  }
  return null
}

export async function getFallRiskAssessments(patientId?: string): Promise<import('@/lib/supabase/types').FallRiskAssessment[]> {
  const CACHE_KEY = 'physio_fall_risk_assessments_v1'
  let cloudList: import('@/lib/supabase/types').FallRiskAssessment[] = []
  try {
    const qs = patientId ? `?uid=${encodeURIComponent(patientId)}&patientId=${encodeURIComponent(patientId)}` : ''
    const res = await fetch(`/api/fall-risk${qs}`, { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.success && Array.isArray(json.data)) {
        cloudList = json.data
      }
    }
  } catch (_) {}

  let localList: import('@/lib/supabase/types').FallRiskAssessment[] = []
  if (typeof window !== 'undefined') {
    try {
      localList = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')
      if (!Array.isArray(localList)) localList = []
    } catch (_) {}
  }

  const map = new Map<string, import('@/lib/supabase/types').FallRiskAssessment>()
  for (const item of [...localList, ...cloudList]) {
    if (!item?.id) continue
    const prev = map.get(item.id)
    if (!prev || (item.updated_at || item.created_at) >= (prev.updated_at || prev.created_at)) {
      map.set(item.id, item)
    }
  }
  const merged = Array.from(map.values()).sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
  if (patientId) {
    return merged.filter(r => r.patient_id === patientId || r.patient_uid === patientId)
  }
  return merged
}

export async function saveFallRiskAssessment(record: Partial<import('@/lib/supabase/types').FallRiskAssessment>) {
  const CACHE_KEY = 'physio_fall_risk_assessments_v1'
  const res = await fetch('/api/fall-risk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  })
  const json = await res.json()
  const saved = json.data || record
  if (typeof window !== 'undefined' && saved?.id) {
    try {
      const existing = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')
      const updated = [saved, ...(Array.isArray(existing) ? existing.filter((x: any) => x.id !== saved.id) : [])]
      localStorage.setItem(CACHE_KEY, JSON.stringify(updated))
    } catch (_) {}
  }
  return saved
}
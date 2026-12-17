'use client'

import React, { useRef, useState, useEffect } from 'react'
import { ShieldCheck, Eraser, CheckCircle2, FileSignature, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface DpdpConsentCardProps {
  consentChecked: boolean
  onConsentCheckedChange: (checked: boolean) => void
  signatureDataUrl: string | null
  onSignatureChange: (dataUrl: string | null) => void
  patientName?: string
  error?: string
}

export function DpdpConsentCard({
  consentChecked,
  onConsentCheckedChange,
  signatureDataUrl,
  onSignatureChange,
  patientName,
  error,
}: DpdpConsentCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(Boolean(signatureDataUrl))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0f172a'
  }, [])

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    if ('touches' in e && e.touches.length > 0) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    const mouseEvent = e as React.MouseEvent
    return {
      x: (mouseEvent.clientX - rect.left) * scaleX,
      y: (mouseEvent.clientY - rect.top) * scaleY,
    }
  }

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { x, y } = getCoordinates(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    setIsDrawing(true)
    setHasDrawn(true)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { x, y } = getCoordinates(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    if (!isDrawing) return
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (canvas && hasDrawn) {
      onSignatureChange(canvas.toDataURL('image/png'))
    }
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawn(false)
    onSignatureChange(null)
  }

  return (
    <div className="space-y-3 pt-4 border-t border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          4. Mandatory Patient Data & Treatment Consent (DPDP Act, 2023)
        </h3>
        <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold">
          Valid for Entire Treatment Duration
        </Badge>
      </div>

      <Card className="border-blue-100 bg-blue-50/30 rounded-2xl shadow-none">
        <CardContent className="p-4 space-y-4">
          {/* Itemized DPDP Notice */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-600 space-y-2 leading-relaxed">
            <p className="font-bold text-slate-800">
              Notice & Informed Consent for Personal & Clinical Health Data Processing
            </p>
            <p>
              In compliance with the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>,{' '}
              <strong>PhysioNautics</strong> requests your explicit consent to collect, store, and process your personal
              and clinical health information{patientName ? ` for ${patientName}` : ''} solely for:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-600">
              <li>
                <strong>Clinical Care & Assessments:</strong> Recording medical history, fall-risk screening, physiotherapy/neurotherapy evaluations, and treatment progress.
              </li>
              <li>
                <strong>Digital Patient Report Card & Billing:</strong> Creating your unified Patient Report Card, computerized tax invoices, and delivering digital copies via WhatsApp/email.
              </li>
              <li>
                <strong>Validity & Rights:</strong> This single consent remains active for the full duration of your treatment at PhysioNautics. You may request access, correction, or withdrawal of consent at any time via the clinic desk or <span className="font-mono text-slate-700">contact@physionautics.com</span>.
              </li>
            </ul>
          </div>

          {/* Mandatory Affirmative Checkbox */}
          <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-blue-300 transition-colors">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => onConsentCheckedChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-xs text-slate-800 font-medium leading-snug">
              I have read and understood the above DPDP Notice. I freely and voluntarily give my consent to PhysioNautics to collect my clinical data, prepare my Patient Report Card, and share digital invoices/reports for the duration of my treatment. <span className="text-red-500 font-bold">*</span>
            </span>
          </label>

          {/* Digital Signature Canvas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileSignature className="w-3.5 h-3.5 text-blue-600" />
                Patient / Guardian Signature <span className="text-red-500">*</span>
              </span>
              <div className="flex items-center gap-2">
                {hasDrawn && (
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                  </span>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearSignature}
                  className="h-7 px-2 text-xs text-slate-500 hover:text-slate-800 gap-1"
                >
                  <Eraser className="w-3 h-3" /> Clear
                </Button>
              </div>
            </div>

            <div className="bg-white border-2 border-dashed border-slate-300 rounded-xl overflow-hidden touch-none">
              <canvas
                ref={canvasRef}
                width={560}
                height={130}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-[110px] cursor-crosshair block"
              />
            </div>
            <p className="text-[10px] text-slate-400">
              Sign above using mouse, stylus, or finger on tablet/touchscreen.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

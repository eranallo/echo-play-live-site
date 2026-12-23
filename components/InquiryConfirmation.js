'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { inquiryCopyText, latestInquiry } from '@/lib/public/inquiry-receipt.mjs'

export default function InquiryConfirmation() {
  const [inquiry, setInquiry] = useState(null)
  const statusRef = useRef(null)
  useEffect(() => {
    const sent = latestInquiry()
    if (!sent) return
    setInquiry(sent)
    requestAnimationFrame(() => statusRef.current?.focus({ preventScroll: true }))
  }, [])

  function saveCopy() {
    const url = URL.createObjectURL(new Blob([inquiryCopyText(inquiry)], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${inquiry.receipt.reference}-inquiry.txt`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (!inquiry)
    return (
      <div className="booking-form booking-success">
        <h2>Just sent us an inquiry?</h2>
        <p>It went straight to Evan, and he’ll follow up by email.</p>
        <p>Haven’t sent one yet? <Link className="text-link" href="/contact">Tell us about your event →</Link></p>
      </div>
    )
  const { receipt, form } = inquiry
  return (
    <div className="booking-form booking-success" role="status" tabIndex={-1} ref={statusRef}>
      <div className="success-mark" aria-hidden="true">✓</div>
      <h2>Your inquiry is on its way.</h2>
      <p>
        It’s been sent to Evan. He’ll review the details and follow up at <strong>{form.email}</strong>.
      </p>
      {receipt.reference && <div className="booking-receipt">
        <p>Reference: <strong>{receipt.reference}</strong></p>
        <button className="text-link" type="button" onClick={saveCopy}>Save a copy of your inquiry ↓</button>
      </div>}
    </div>
  )
}

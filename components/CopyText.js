'use client'
import { useState } from 'react'

export default function CopyText({ text, label = 'Copy band bio', done = 'Bio copied.' }) {
  const [status, setStatus] = useState('')
  const [showText, setShowText] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(done)
      setShowText(false)
    } catch {
      setStatus('Select and copy the text below.')
      setShowText(true)
    }
  }
  return (
    <div className="copy-bio">
      <button className="text-link" type="button" onClick={copy}>
        {label}
      </button>
      <span className="form-note" role="status">
        {status}
      </span>
      {showText && (
        <textarea
          aria-label="Text to copy"
          readOnly
          value={text}
          rows={Math.min(7, Math.ceil(text.length / 60))}
          onFocus={(event) => event.target.select()}
        />
      )}
    </div>
  )
}

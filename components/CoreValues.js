import Link from 'next/link'
import { CORE_VALUES, CORE_VALUES_HEADING } from '@/lib/public/core-values.mjs'

// The five core values, as a numbered panel in the portal frame.
export default function CoreValues({ id = 'core-values-heading', aside }) {
  return (
    <section className="scene-panel core-values" aria-labelledby={id}>
      <div className="scene-section-bar"><h2 id={id}>{CORE_VALUES_HEADING}</h2>{aside ? <span>{aside}</span> : <Link href="/about">Our story →</Link>}</div>
      <ol className="core-values-list">
        {CORE_VALUES.map((value, index) => (
          <li key={value.title}>
            <span className="core-values-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <strong>{value.title}</strong>
            <p>{value.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

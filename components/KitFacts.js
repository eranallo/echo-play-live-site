import { quickFacts } from '@/lib/press/kit-content.mjs'

export default function KitFacts({ kit }) {
  return (
    <dl className="kit-facts">
      {quickFacts(kit).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <div>
        <dt>How to list the show</dt>
        <dd>
          {kit.billing}
          {kit.tributeTo && <small>Please call it a tribute anywhere {kit.tributeTo} is mentioned, so fans know who’s playing.</small>}
        </dd>
      </div>
    </dl>
  )
}

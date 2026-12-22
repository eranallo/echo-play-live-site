export default function BrandLogo({ variant = 'white', size = 72, compact = false, className = '' }) {
  return (
    <img
      className={`brand-logo ${className}`.trim()}
      src={`/brand/epl-seal-${compact ? 'small-' : ''}${variant}.svg`}
      width={size}
      height={size}
      alt="Echo Play Live — Established 2023"
    />
  )
}

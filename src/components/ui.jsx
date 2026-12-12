import { maskNumber, money } from '../utils'

const files = import.meta.glob('../assets/img/*', { eager: true, import: 'default' })
export const img = (name) => files[`../assets/img/${name}`]

// One-colour SVG icon painted with currentColor through a CSS mask
export const MaskIcon = ({ name, size = 25, className = '' }) => (
  <span
    aria-hidden="true"
    className={`mask-icon ${className}`}
    style={{ '--icon': `url("${img(name)}")`, width: size, height: size }}
  />
)

// Crops of the original photos, as positioned by the masks in the Figma file (base = mask size)
const PHOTOS = {
  user: { file: 'photo-christina.png', base: 60, w: 138.462, h: 92.308, x: 58.154, y: 0 },
  livia: { file: 'photo-julia.png', base: 70, w: 236, h: 352.907, x: 85, y: 138 },
  randy: { file: 'photo-marcel.png', base: 70, w: 174, h: 260, x: 52, y: 23 },
  workman: { file: 'photo-emanuel.png', base: 70, w: 167, h: 251, x: 71, y: 34 },
  jemi: { file: 'photo-austin.png', base: 70, w: 139.175, h: 93, x: 30, y: 0 },
}

export function Avatar({ photo = 'user', src, size = 60, alt = '' }) {
  if (src) return <img className="avatar" src={src} alt={alt} width={size} height={size} />
  const p = PHOTOS[photo]
  const k = size / p.base
  return (
    <span
      role="img"
      aria-label={alt}
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundImage: `url("${img(p.file)}")`,
        backgroundSize: `${p.w * k}px ${p.h * k}px`,
        backgroundPosition: `-${p.x * k}px -${p.y * k}px`,
      }}
    />
  )
}

export function BankCard({ card, chip }) {
  const light = card.variant === 'light'
  return (
    <article className={`bank-card bank-card--${card.variant} ${card.blocked ? 'is-blocked' : ''}`}>
      <div className="bank-card__top">
        <div>
          <span className="bank-card__label">Balance</span>
          <strong className="bank-card__balance">{money(card.balance)}</strong>
        </div>
        <img src={img(chip || (light ? 'chip-dark.png' : 'chip-light.png'))} alt="" width="35" height="35" />
      </div>
      <div className="bank-card__meta">
        <div>
          <span className="bank-card__label">CARD HOLDER</span>
          <strong>{card.holder}</strong>
        </div>
        <div>
          <span className="bank-card__label">VALID THRU</span>
          <strong>{card.valid}</strong>
        </div>
      </div>
      <div className="bank-card__bottom">
        <span className="bank-card__number">{maskNumber(card.number)}</span>
        <img src={img(light ? 'mc-dark.svg' : 'mc-light.svg')} alt="" width="44" height="30" />
      </div>
      {card.blocked && <span className="bank-card__badge">Blocked</span>}
    </article>
  )
}

export const Section = ({ title, action, className = '', children }) => (
  <section className={`section ${className}`}>
    <header className="section__head">
      <h2>{title}</h2>
      {action}
    </header>
    {children}
  </section>
)

export const PeriodToggle = ({ options, value, onChange, label }) => (
  <div className="period" role="group" aria-label={label}>
    {options.map((o) => (
      <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>
        {o}
      </button>
    ))}
  </div>
)

export const Switch = ({ checked, onChange, label, id }) => (
  <label className="switch-row" htmlFor={id}>
    <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="switch" aria-hidden="true" />
    <span>{label}</span>
  </label>
)

export function Field({ label, error, id, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <span className="field__error" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

// Props for an input wired to a form state object
export const bind = (form, setForm, errors, name) => ({
  id: name,
  name,
  value: form[name],
  'aria-invalid': !!errors[name],
  'aria-describedby': errors[name] ? `${name}-err` : undefined,
  onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
})

// Soft-coloured circle with a one-colour icon (stats on Investments, Loans, Services)
export const TINT = {
  teal: { background: '#DCFAF8', color: '#16DBCC' },
  pink: { background: '#FFE0EB', color: '#FF82AC' },
  blue: { background: '#E7EDFF', color: '#396AFF' },
  yellow: { background: '#FFF5D9', color: '#FFBB38' },
}

export const IconChip = ({ icon, tint, size = 30, className = 'stat__icon' }) => (
  <span className={className} style={TINT[tint]}>
    <MaskIcon name={icon} size={size} />
  </span>
)

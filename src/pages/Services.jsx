import { useState } from 'react'
import { useStore } from '../store'
import { IconChip, Section } from '../components/ui'

const TOP = [
  { title: 'Life Insurance', sub: 'Unlimited protection', icon: 'svc-shield.svg', tint: 'blue' },
  { title: 'Shopping', sub: 'Buy. Think. Grow.', icon: 'svc-bag.svg', tint: 'yellow' },
  { title: 'Safety', sub: 'We are your allies', icon: 'svc-shield-check.svg', tint: 'teal' },
]

const SERVICE_ICON = {
  hand: { icon: 'nav-loan.svg', tint: 'pink' },
  briefcase: { icon: 'svc-briefcase.svg', tint: 'yellow' },
  chart: { icon: 'svc-chart.svg', tint: 'pink' },
  user: { icon: 'nav-user.svg', tint: 'blue' },
  shield: { icon: 'svc-shield.svg', tint: 'teal' },
}

export default function Services() {
  const { services } = useStore()
  const [openId, setOpenId] = useState(null)

  return (
    <div className="grid services">
      <div className="stats stats--3 area-stats">
        {TOP.map((s) => (
          <div key={s.title} className="panel stat stat--service">
            <IconChip icon={s.icon} tint={s.tint} />
            <div>
              <strong>{s.title}</strong>
              <span>{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <Section title="Bank Services List" className="area-list">
        <ul className="service-list">
          {services.map((s) => {
            const open = openId === s.id
            return (
              <li key={s.id} className={`panel ${open ? 'is-open' : ''}`}>
                <div className="service-list__row">
                  <IconChip {...SERVICE_ICON[s.icon]} size={22} className="tx-icon tx-icon--square" />
                  <div className="service-list__name">
                    <strong>{s.name}</strong>
                    <span>It is a long established</span>
                  </div>
                  {s.facts.map(([value, label]) => (
                    <div key={label} className="hide-tablet">
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn-outline btn-outline--sm service-list__btn"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : s.id)}
                  >
                    {open ? 'Hide Details' : 'View Details'}
                  </button>
                </div>
                {open && (
                  <div className="service-list__details">
                    <p>{s.about}</p>
                    <dl>
                      {s.facts.map(([value, label]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}

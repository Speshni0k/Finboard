import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { BankCard, Field, MaskIcon, Section, bind, img } from '../components/ui'
import { CardExpenseChart } from '../components/charts'
import { formatCardInput, lastFour, luhn, money } from '../utils'

const BANK_COLORS = { 'DBL Bank': '#4C78FF', 'BRC Bank': '#FF82AC', 'ABM Bank': '#16DBCC', 'MCP Bank': '#FFBB38' }
const ROW_COLORS = [
  { bg: '#E7EDFF', fg: '#396AFF' },
  { bg: '#FFE0EB', fg: '#FF82AC' },
  { bg: '#FFF5D9', fg: '#FFBB38' },
]

export default function CreditCards() {
  const { cards, transactions, toggleBlock, toast } = useStore()
  const [openId, setOpenId] = useState(null)
  const [selectedId, setSelectedId] = useState(cards[0]?.id)
  const selected = cards.find((c) => c.id === selectedId) || cards[0]

  // Spending per bank, from the card each expense was paid with
  const byBank = useMemo(() => {
    const sums = Object.fromEntries(Object.keys(BANK_COLORS).map((b) => [b, 0]))
    for (const t of transactions) {
      const card = cards.find((c) => c.id === t.cardId)
      if (t.amount < 0 && card) sums[card.bank] = (sums[card.bank] || 0) - t.amount
    }
    return Object.entries(sums).map(([name, value]) => ({ name, value, fill: BANK_COLORS[name] || '#B1B1B1' }))
  }, [transactions, cards])

  const settings = [
    {
      title: selected?.blocked ? 'Unblock Card' : 'Block Card',
      sub: selected ? `${selected.bank} ${lastFour(selected.number)}` : 'Instantly block your card',
      bg: '#FFF5D9',
      icon: <MaskIcon name="nav-cards.svg" size={24} className="c-yellow" />,
      onClick: () => {
        toggleBlock(selected.id)
        toast(`${selected.bank} card ${selected.blocked ? 'unblocked' : 'blocked'}`)
      },
    },
    { title: 'Change Pin Code', sub: 'Choose another pin code', bg: '#E7EDFF', icon: <LockIcon />, demo: true },
    { title: 'Add to Google Pay', sub: 'Withdraw without any card', bg: '#FFE0EB', icon: <span className="g-icon">G</span>, demo: true },
    { title: 'Add to Apple Pay', sub: 'Withdraw without any card', bg: '#DCFAF8', icon: <img src={img('ic-apple.svg')} alt="" width="25" height="25" />, demo: true },
    { title: 'Add to Apple Store', sub: 'Withdraw without any card', bg: '#DCFAF8', icon: <img src={img('ic-apple.svg')} alt="" width="25" height="25" />, demo: true },
  ]

  return (
    <div className="grid credit">
      <Section title="My Cards" className="area-cards">
        <div className="cards-row cards-row--all">
          {cards.map((c) => (
            <BankCard key={c.id} card={c} chip={c.variant === 'light' ? 'chip-grey.png' : undefined} />
          ))}
        </div>
      </Section>

      <Section title="Card Expense Statistics" className="area-stats">
        <div className="panel chart-panel">
          <div className="chart chart--donut">
            <CardExpenseChart data={byBank} />
          </div>
          <ul className="legend legend--grid">
            {byBank.map((b) => (
              <li key={b.name}>
                <i style={{ background: b.fill }} />
                {b.name}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Card List" className="area-list">
        <ul className="card-list">
          {cards.map((c, i) => {
            const col = ROW_COLORS[i % ROW_COLORS.length]
            const open = openId === c.id
            return (
              <li key={c.id} className={`panel card-list__item ${selectedId === c.id ? 'is-selected' : ''}`}>
                <div className="card-list__row">
                  <span className="tx-icon tx-icon--square" style={{ background: col.bg, color: col.fg }}>
                    <MaskIcon name="nav-cards.svg" size={24} />
                  </span>
                  <dl>
                    <div><dt>Card Type</dt><dd>{c.type}</dd></div>
                    <div><dt>Bank</dt><dd>{c.bank}</dd></div>
                    <div className="hide-mobile"><dt>Card Number</dt><dd>{lastFour(c.number)}</dd></div>
                    <div className="hide-tablet"><dt>Name on Card</dt><dd>{c.holder}</dd></div>
                  </dl>
                  <button
                    type="button"
                    className="link-btn"
                    aria-expanded={open}
                    onClick={() => {
                      setOpenId(open ? null : c.id)
                      setSelectedId(c.id)
                    }}
                  >
                    {open ? 'Hide Details' : 'View Details'}
                  </button>
                </div>
                {open && (
                  <div className="card-list__details">
                    <span>Balance: <b>{money(c.balance)}</b></span>
                    <span>Valid thru: <b>{c.valid}</b></span>
                    <span>Status: <b className={c.blocked ? 'neg' : 'pos'}>{c.blocked ? 'Blocked' : 'Active'}</b></span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="Add New Card" className="area-add">
        <AddCardForm />
      </Section>

      <Section title="Card Setting" className="area-setting">
        <ul className="panel setting-list">
          {settings.map((s) => (
            <li key={s.title}>
              <button type="button" onClick={s.onClick || (() => toast(`${s.title}: not available in the demo`, 'info'))}>
                <span className="tx-icon tx-icon--square" style={{ background: s.bg }}>
                  {s.icon}
                </span>
                <span>
                  <strong>{s.title}</strong>
                  <small>{s.sub}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

const EMPTY = { type: 'Classic', name: '', number: '', expiry: '' }
const BANKS = ['DBL Bank', 'BRC Bank', 'ABM Bank', 'MCP Bank']

export function validateCard(f, now = new Date()) {
  const e = {}
  const digits = f.number.replace(/\s/g, '')
  if (!/^[A-Za-z][A-Za-z .'-]{1,39}$/.test(f.name.trim())) e.name = 'Enter the name as it is on the card'
  if (!/^\d{16}$/.test(digits)) e.number = 'Card number must have 16 digits'
  else if (!luhn(digits)) e.number = 'This card number is not valid'
  if (!f.expiry) e.expiry = 'Choose the expiration date'
  else {
    const [y, m] = f.expiry.split('-').map(Number)
    if (y * 12 + m < now.getFullYear() * 12 + now.getMonth() + 1) e.expiry = 'This card has expired'
  }
  return e
}

function AddCardForm() {
  const { cards, addCard, toast } = useStore()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const field = (name) => bind(form, setForm, errors, name)

  const submit = (ev) => {
    ev.preventDefault()
    const e = validateCard(form)
    setErrors(e)
    if (Object.keys(e).length) return
    const [y, m] = form.expiry.split('-')
    addCard({
      holder: form.name.trim(),
      number: form.number.replace(/\s/g, ''),
      valid: `${m}/${y.slice(2)}`,
      type: form.type,
      bank: BANKS[cards.length % BANKS.length],
      variant: cards.length % 2 ? 'primary' : 'light',
    })
    toast('New card added')
    setForm(EMPTY)
  }

  return (
    <form className="panel add-card" onSubmit={submit} noValidate>
      <p className="add-card__intro">
        Credit Card generally means a plastic card issued by Scheduled Commercial Banks assigned to a Cardholder, with a credit
        limit, that can be used to purchase goods and services on credit or obtain cash advances.
      </p>
      <div className="form-grid">
        <Field label="Card Type" id="type">
          <select className="input" {...field('type')}>
            <option>Classic</option>
            <option>Secondary</option>
            <option>Gold</option>
            <option>Platinum</option>
          </select>
        </Field>
        <Field label="Name On Card" id="name" error={errors.name}>
          <input className="input" placeholder="My Cards" autoComplete="cc-name" {...field('name')} />
        </Field>
        <Field label="Card Number" id="number" error={errors.number}>
          <input
            className="input"
            placeholder="**** **** **** ****"
            inputMode="numeric"
            autoComplete="off"
            {...field('number')}
            onChange={(e) => setForm((f) => ({ ...f, number: formatCardInput(e.target.value) }))}
          />
        </Field>
        <Field label="Expiration Date" id="expiry" error={errors.expiry}>
          <input className="input" type="month" {...field('expiry')} />
        </Field>
      </div>
      <p className="hint">Tip: try the test number 4242 4242 4242 4242.</p>
      <button type="submit" className="btn">Add Card</button>
    </form>
  )
}

const LockIcon = () => (
  <svg width="22" height="24" viewBox="0 0 22 24" fill="none" aria-hidden="true">
    <rect x="2" y="10" width="18" height="13" rx="3" stroke="#396AFF" strokeWidth="2" />
    <path d="M6 10V7a5 5 0 0 1 10 0v3" stroke="#396AFF" strokeWidth="2" />
    <circle cx="11" cy="16.5" r="1.8" fill="#396AFF" />
  </svg>
)

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { BankCard, img, PeriodToggle, Section } from '../components/ui'
import { DebitCreditChart } from '../components/charts'
import { mediumDate, money, signed } from '../utils'

const TYPE_ICON = {
  Shopping: { bg: '#DCFAF8', icon: 'ic-renew.svg' },
  Service: { bg: '#E7EDFF', icon: 'ic-tools.svg' },
  Bill: { bg: '#E7EDFF', icon: 'ic-tools.svg' },
  other: { bg: '#FFE0EB', icon: 'ic-user-pink.svg' },
}

const INVOICE_ICON = {
  apple: { bg: '#DCFAF8', icon: 'ic-apple.svg' },
  'user-yellow': { bg: '#FFF5D9', icon: 'ic-user-yellow.svg' },
  playstation: { bg: '#E7EDFF', icon: 'ic-playstation.svg' },
  'user-pink': { bg: '#FFE0EB', icon: 'ic-user-pink2.svg' },
}

export default function Accounts() {
  const { cards, transactions, invoices, charts } = useStore()
  const [week, setWeek] = useState('This week')
  const month = transactions.filter((t) => t.date.startsWith('2026-12'))
  const income = month.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const expense = month.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0)
  const balance = cards.reduce((s, c) => s + c.balance, 0)
  const data = charts.debitCredit[week]
  const debit = data.reduce((s, d) => s + d.debit, 0)
  const credit = data.reduce((s, d) => s + d.credit, 0)
  const myCard = cards.find((c) => c.variant === 'sky') || cards[0]

  const stats = [
    { label: 'My Balance', value: balance, icon: <img src={img('stat-balance.svg')} alt="" width="70" height="70" /> },
    { label: 'Income', value: income, icon: <img src={img('stat-income.svg')} alt="" width="70" height="70" /> },
    {
      label: 'Expense',
      value: expense,
      icon: (
        <span className="stat__icon" style={{ background: '#FFE0EB' }}>
          <img src={img('stat-expense-ic.svg')} alt="" width="27" height="30" />
        </span>
      ),
    },
    { label: 'Total Saving', value: 7920, icon: <img src={img('stat-saving.svg')} alt="" width="70" height="70" /> },
  ]

  return (
    <div className="grid accounts">
      <div className="stats area-stats">
        {stats.map((s) => (
          <div key={s.label} className="panel stat">
            {s.icon}
            <div>
              <span>{s.label}</span>
              <strong>{money(s.value)}</strong>
            </div>
          </div>
        ))}
      </div>

      <Section title="Last Transaction" className="area-last">
        <ul className="panel last-list">
          {transactions.slice(0, 3).map((t) => {
            const ic = TYPE_ICON[t.type] || TYPE_ICON.other
            return (
              <li key={t.id}>
                <span className="tx-icon tx-icon--square" style={{ background: ic.bg }}>
                  <img src={img(ic.icon)} alt="" width="25" height="25" />
                </span>
                <div className="last-list__desc">
                  <strong>{t.desc}</strong>
                  <span>{mediumDate(t.date)}</span>
                </div>
                <span className="muted hide-mobile">{t.type}</span>
                <span className="muted hide-tablet">{cards.find((c) => c.id === t.cardId)?.number.slice(0, 4)} ****</span>
                <span className="muted hide-mobile">{t.status}</span>
                <span className={`amount-cell ${t.amount < 0 ? 'neg' : 'pos'}`}>{signed(t.amount)}</span>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="My Card" className="area-mycard" action={<Link className="link" to="/credit-cards">See All</Link>}>
        <BankCard card={myCard} />
      </Section>

      <Section
        title="Debit & Credit Overview"
        className="area-debit"
        action={<PeriodToggle label="Debit and credit period" options={['This week', 'Last week']} value={week} onChange={setWeek} />}
      >
        <div className="panel chart-panel">
          <div className="debit-head">
            <p>
              <b>{money(debit)}</b> Debited &amp; <b>{money(credit)}</b> Credited in this Week
            </p>
            <div className="legend legend--square">
              <span><i style={{ background: '#1A16F3' }} />Debit</span>
              <span><i style={{ background: '#FCAA0B' }} />Credit</span>
            </div>
          </div>
          <div className="chart chart--debit">
            <DebitCreditChart data={data} />
          </div>
        </div>
      </Section>

      <Section title="Invoices Sent" className="area-invoices">
        <ul className="panel invoice-list">
          {invoices.map((i) => (
            <li key={i.id}>
              <span className="tx-icon tx-icon--square tx-icon--60" style={{ background: INVOICE_ICON[i.icon].bg }}>
                <img src={img(INVOICE_ICON[i.icon].icon)} alt="" width="25" height="25" />
              </span>
              <div>
                <strong>{i.name}</strong>
                <span>{i.ago}</span>
              </div>
              <span className="muted">{money(i.amount)}</span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

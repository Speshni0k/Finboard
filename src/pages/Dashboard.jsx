import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Avatar, BankCard, img, PeriodToggle, Section } from '../components/ui'
import { BalanceChart, ExpenseStatsChart, WeeklyActivityChart } from '../components/charts'
import { longDate, money, signed } from '../utils'

const TX_ICON = {
  card: { bg: '#FFF5D9', icon: 'tx-card.svg' },
  paypal: { bg: '#E7EDFF', icon: 'tx-paypal.svg' },
  person: { bg: '#DCFAF8', icon: 'tx-coin.svg' },
}

export default function Dashboard() {
  const { cards, transactions, charts } = useStore()
  const [week, setWeek] = useState('This week')
  const [range, setRange] = useState('Half year')

  return (
    <div className="grid dashboard">
      <Section title="My Cards" className="area-cards" action={<Link className="link" to="/credit-cards">See All</Link>}>
        <div className="cards-row">
          {cards.slice(0, 2).map((c) => (
            <BankCard key={c.id} card={c} />
          ))}
        </div>
      </Section>

      <Section title="Recent Transaction" className="area-recent">
        <ul className="panel recent-list">
          {transactions.slice(0, 3).map((t) => (
            <li key={t.id}>
              <span className="tx-icon" style={{ background: TX_ICON[t.method].bg }}>
                <img src={img(TX_ICON[t.method].icon)} alt="" width="28" height="28" />
              </span>
              <div className="recent-list__text">
                <strong>{t.desc}</strong>
                <span>{longDate(t.date)}</span>
              </div>
              <span className={t.amount < 0 ? 'neg' : 'pos'}>{signed(t.amount)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Weekly Activity"
        className="area-weekly"
        action={<PeriodToggle label="Weekly activity period" options={['This week', 'Last week']} value={week} onChange={setWeek} />}
      >
        <div className="panel chart-panel">
          <div className="legend">
            <span><i style={{ background: '#1814F3' }} />Deposit</span>
            <span><i style={{ background: '#16DBCC' }} />Withdraw</span>
          </div>
          <div className="chart chart--weekly">
            <WeeklyActivityChart data={charts.weekly[week]} />
          </div>
        </div>
      </Section>

      <Section title="Expense Statistics" className="area-expense">
        <div className="panel chart-panel">
          <div className="chart chart--pie">
            <ExpenseStatsChart data={charts.expenseStats} />
          </div>
        </div>
      </Section>

      <Section title="Quick Transfer" className="area-transfer">
        <QuickTransfer />
      </Section>

      <Section
        title="Balance History"
        className="area-balance"
        action={<PeriodToggle label="Balance history period" options={['Half year', 'Year']} value={range} onChange={setRange} />}
      >
        <div className="panel chart-panel">
          <div className="chart chart--balance">
            <BalanceChart data={charts.balance[range]} />
          </div>
        </div>
      </Section>
    </div>
  )
}

function QuickTransfer() {
  const { contacts, cards, transfer, toast } = useStore()
  const [start, setStart] = useState(0)
  const [selected, setSelected] = useState(contacts[0].id)
  const [amount, setAmount] = useState('525.50')
  const [error, setError] = useState('')
  const card = cards.find((c) => !c.blocked)
  const visible = [0, 1, 2].map((i) => contacts[(start + i) % contacts.length])

  const send = (e) => {
    e.preventDefault()
    const value = Number(amount)
    let err = ''
    if (!card) err = 'All cards are blocked'
    else if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) err = 'Enter an amount like 250 or 99.90'
    else if (value <= 0) err = 'Amount must be more than 0'
    else if (value > card.balance) err = `Not enough money: balance is ${money(card.balance)}`
    setError(err)
    if (err) return
    const contact = contacts.find((c) => c.id === selected)
    transfer({ contact, amount: value, cardId: card.id })
    toast(`Sent ${money(value)} to ${contact.name}`)
    setAmount('')
  }

  return (
    <form className="panel transfer" onSubmit={send} noValidate>
      <div className="transfer__people" role="radiogroup" aria-label="Recipient">
        {visible.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={selected === c.id}
            className={`person ${selected === c.id ? 'is-selected' : ''}`}
            onClick={() => setSelected(c.id)}
          >
            <Avatar photo={c.photo} size={70} alt="" />
            <strong>{c.name}</strong>
            <span>{c.role}</span>
          </button>
        ))}
        <button
          type="button"
          className="next-btn"
          aria-label="Show more contacts"
          onClick={() => setStart((s) => (s + 1) % contacts.length)}
        >
          <img src={img('next-btn.svg')} alt="" width="82" height="82" />
        </button>
      </div>
      <div className="transfer__row">
        <label htmlFor="amount">Write Amount</label>
        <div className={`amount ${error ? 'has-error' : ''}`}>
          <input
            id="amount"
            inputMode="decimal"
            value={amount}
            placeholder="0.00"
            aria-invalid={!!error}
            aria-describedby={error ? 'amount-err' : undefined}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit" className="btn btn--send">
            Send
            <img src={img('send.svg')} alt="" width="26" height="23" />
          </button>
        </div>
      </div>
      {error && (
        <p className="form-error" id="amount-err" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

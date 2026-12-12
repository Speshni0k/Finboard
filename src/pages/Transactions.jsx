import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { BankCard, img, PeriodToggle, Section } from '../components/ui'
import { MyExpenseChart } from '../components/charts'
import { downloadReceipt, shortDate, signed } from '../utils'

const TABS = ['All Transactions', 'Income', 'Expense']
const PER_PAGE = 5

export function filterTransactions(list, { tab, query, cardId }) {
  const q = query.trim().toLowerCase()
  return list.filter(
    (t) =>
      (tab === 'Income' ? t.amount > 0 : tab === 'Expense' ? t.amount < 0 : true) &&
      (cardId === 'all' || t.cardId === cardId) &&
      (!q || `${t.desc} ${t.type} ${t.txId}`.toLowerCase().includes(q)),
  )
}

export default function Transactions() {
  const { cards, transactions, charts, search, setSearch } = useStore()
  const [range, setRange] = useState('Half year')
  const [tab, setTab] = useState(TABS[0])
  const [cardId, setCardId] = useState('all')
  const [page, setPage] = useState(1)

  const rows = useMemo(
    () => filterTransactions(transactions, { tab, query: search, cardId }),
    [transactions, tab, search, cardId],
  )
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE)

  const cardOf = (id) => cards.find((c) => c.id === id)

  return (
    <div className="grid transactions">
      <Section title="My Cards" className="area-cards" action={<Link className="link" to="/credit-cards">+ Add Card</Link>}>
        <div className="cards-row">
          {cards.slice(0, 2).map((c) => (
            <BankCard key={c.id} card={c} chip={c.variant === 'light' ? 'chip-grey.png' : undefined} />
          ))}
        </div>
      </Section>

      <Section
        title="My Expense"
        className="area-expense"
        action={<PeriodToggle label="Expense period" options={['Half year', 'Year']} value={range} onChange={setRange} />}
      >
        <div className="panel chart-panel">
          <div className="chart chart--my-expense">
            <MyExpenseChart data={charts.myExpense[range]} />
          </div>
        </div>
      </Section>

      <Section title="Recent Transactions" className="area-table">
        <div className="tabs-row">
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => {
                setTab(t)
                setPage(1)
              }}>
                {t}
              </button>
            ))}
          </div>
          <div className="filters">
            {search && (
              <button type="button" className="chip" onClick={() => setSearch('')} aria-label={`Clear search ${search}`}>
                “{search}” ✕
              </button>
            )}
            <label className="sr-only" htmlFor="card-filter">Card</label>
            <select id="card-filter" className="select" value={cardId} onChange={(e) => {
                setCardId(e.target.value)
                setPage(1)
              }}>
              <option value="all">All cards</option>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.bank} {c.number.slice(-4)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="panel table-panel">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Transaction ID</th>
                <th>Type</th>
                <th>Card</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="tx-desc">
                      <img src={img(t.amount < 0 ? 'tx-up.svg' : 'tx-down.svg')} alt={t.amount < 0 ? 'Expense' : 'Income'} width="30" height="30" />
                      <div>
                        <strong>{t.desc}</strong>
                        <span className="only-mobile">{shortDate(t.date)}</span>
                      </div>
                    </div>
                  </td>
                  <td>{t.txId}</td>
                  <td>{t.type}</td>
                  <td>{cardOf(t.cardId) ? `${cardOf(t.cardId).number.slice(0, 4)} ****` : '—'}</td>
                  <td>{shortDate(t.date)}</td>
                  <td className={t.amount < 0 ? 'neg' : 'pos'}>{signed(t.amount)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => downloadReceipt(t, cardOf(t.cardId))}
                      aria-label={`Download receipt ${t.txId}`}
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))}
              {!visible.length && (
                <tr>
                  <td colSpan="7" className="empty">
                    No transactions match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <nav className="pager" aria-label="Pagination">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
            <img src={img('chevron-prev.svg')} alt="" className="flip" /> Previous
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className="pager__num"
              aria-current={n === current ? 'page' : undefined}
              onClick={() => setPage(n)}
            >
              {n}
            </button>
          ))}
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>
            Next <img src={img('chevron-next.svg')} alt="" />
          </button>
        </nav>
        <p className="sr-only" aria-live="polite">
          Showing {visible.length} of {rows.length} transactions
        </p>
      </Section>
    </div>
  )
}


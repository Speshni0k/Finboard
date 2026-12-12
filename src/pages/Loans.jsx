import { useStore } from '../store'
import { IconChip, Section } from '../components/ui'
import { money } from '../utils'

const STATS = [
  { label: 'Personal Loans', value: '$50,000', icon: 'nav-user.svg', tint: 'blue' },
  { label: 'Corporate Loans', value: '$100,000', icon: 'svc-briefcase.svg', tint: 'yellow' },
  { label: 'Business Loans', value: '$500,000', icon: 'svc-chart.svg', tint: 'pink' },
  { label: 'Custom Loans', value: 'Choose Money', icon: 'nav-services.svg', tint: 'teal' },
]

export default function Loans() {
  const { loans, cards, repayLoan, toast } = useStore()
  const sum = (key) => loans.reduce((s, l) => s + l[key], 0)
  const paidOff = (l) => l.left <= 0

  const onRepay = (loan) => {
    const amount = Math.min(loan.installment, loan.left)
    const card = cards.find((c) => !c.blocked && c.balance >= amount)
    if (!card) {
      toast(`Not enough money on your cards to pay ${money(amount)}`, 'error')
      return
    }
    repayLoan({ loanId: loan.id, amount, cardId: card.id })
    toast(`Paid ${money(amount)} from ${card.bank} **** ${card.number.slice(-4)}`)
  }

  return (
    <div className="grid loans">
      <div className="stats area-stats">
        {STATS.map((s) => (
          <div key={s.label} className="panel stat">
            <IconChip icon={s.icon} tint={s.tint} />
            <div>
              <span>{s.label}</span>
              <strong>{s.value}</strong>
            </div>
          </div>
        ))}
      </div>

      <Section title="Active Loans Overview" className="area-table">
        <div className="panel table-panel">
          <table className="data-table loan-table">
            <thead>
              <tr>
                <th className="hide-mobile">SL No</th>
                <th>Loan Money</th>
                <th>Left to repay</th>
                <th className="hide-mobile">Duration</th>
                <th className="hide-mobile">Interest rate</th>
                <th className="hide-mobile">Installment</th>
                <th>Repay</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((l, n) => (
                <tr key={l.id}>
                  <td className="hide-mobile">{String(n + 1).padStart(2, '0')}.</td>
                  <td>{money(l.amount)}</td>
                  <td>{money(Math.max(l.left, 0))}</td>
                  <td className="hide-mobile">{l.months} Months</td>
                  <td className="hide-mobile">{l.rate}%</td>
                  <td className="hide-mobile">{money(l.installment)} / month</td>
                  <td>
                    {paidOff(l) ? (
                      <span className="paid">Paid</span>
                    ) : (
                      <button
                        type="button"
                        className="btn-outline btn-outline--sm"
                        onClick={() => onRepay(l)}
                        aria-label={`Repay ${money(Math.min(l.installment, l.left))} of loan ${n + 1}`}
                      >
                        Repay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="hide-mobile">Total</td>
                <td>
                  <span className="only-mobile">Total<br /></span>
                  {money(sum('amount'))}
                </td>
                <td>{money(loans.reduce((s, l) => s + Math.max(l.left, 0), 0))}</td>
                <td className="hide-mobile" />
                <td className="hide-mobile" />
                <td className="hide-mobile">{money(sum('installment'))} / month</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Section>
    </div>
  )
}

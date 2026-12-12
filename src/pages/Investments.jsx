import { useStore } from '../store'
import { IconChip, MaskIcon, Section, TINT } from '../components/ui'
import { InvestLineChart } from '../components/charts'
import { money } from '../utils'

const COMPANY_ICON = {
  apple: { tint: 'pink', icon: <MaskIcon name="ic-apple.svg" size={25} /> },
  google: { tint: 'blue', icon: <span className="g-icon" style={{ color: 'inherit' }}>G</span> },
  tesla: { tint: 'yellow', icon: <MaskIcon name="svc-tesla.svg" size={26} /> },
}

const pct = (n) => `${n > 0 ? '+' : ''}${n}%`

export default function Investments() {
  const { investments, charts } = useStore()

  const stats = [
    { label: 'Total Invested Amount', value: '$150,000', icon: 'svc-moneybag.svg', tint: 'teal' },
    { label: 'Number of Investments', value: '1,250', icon: 'svc-pie.svg', tint: 'pink' },
    { label: 'Rate of Return', value: '+5.80%', icon: 'ic-renew.svg', tint: 'blue' },
  ]

  return (
    <div className="grid invest">
      <div className="stats stats--3 area-stats">
        {stats.map((s) => (
          <div key={s.label} className="panel stat">
            <IconChip icon={s.icon} tint={s.tint} />
            <div>
              <span>{s.label}</span>
              <strong>{s.value}</strong>
            </div>
          </div>
        ))}
      </div>

      <Section title="Yearly Total Investment" className="area-yearly">
        <div className="panel chart-panel">
          <div className="chart chart--invest">
            <InvestLineChart data={charts.yearlyInvestment} color="#FCAA0B" />
          </div>
        </div>
      </Section>

      <Section title="Monthly Revenue" className="area-revenue">
        <div className="panel chart-panel">
          <div className="chart chart--invest">
            <InvestLineChart data={charts.monthlyRevenue} color="#16DBCC" smooth />
          </div>
        </div>
      </Section>

      <Section title="My Investment" className="area-my">
        <ul className="my-invest">
          {investments.my.map((i) => (
            <li key={i.id} className="panel">
              <span className="tx-icon tx-icon--square tx-icon--60" style={TINT[COMPANY_ICON[i.icon].tint]}>
                {COMPANY_ICON[i.icon].icon}
              </span>
              <div className="my-invest__name">
                <strong>{i.name}</strong>
                <span>{i.category}</span>
              </div>
              <div className="hide-mobile">
                <strong>{money(i.value)}</strong>
                <span>Investment Value</span>
              </div>
              <div>
                <strong className={i.ret < 0 ? 'neg' : 'pos'}>{pct(i.ret)}</strong>
                <span>Return Value</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Trending Stock" className="area-trending">
        <div className="panel table-panel">
          <table className="data-table stock-table">
            <thead>
              <tr>
                <th>SL No</th>
                <th>Name</th>
                <th>Price</th>
                <th>Return</th>
              </tr>
            </thead>
            <tbody>
              {investments.trending.map((s, n) => (
                <tr key={s.name}>
                  <td>{String(n + 1).padStart(2, '0')}.</td>
                  <td>{s.name}</td>
                  <td>{money(s.price)}</td>
                  <td className={s.ret < 0 ? 'neg' : 'pos'}>{pct(s.ret)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}

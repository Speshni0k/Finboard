import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { money } from '../utils'

// Respect the OS "reduce motion" setting: draw charts without animation
const ANIM = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const AXIS = { axisLine: false, tickLine: false, tick: { fill: '#718EBF', fontSize: 13 } }
const TOOLTIP = {
  cursor: { fill: 'rgba(24, 20, 243, 0.04)' },
  contentStyle: { borderRadius: 12, border: '1px solid #E6EFF5', fontSize: 13 },
  formatter: (v, name) => [money(v), name],
}

export function WeeklyActivityChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={12} barCategoryGap="28%" margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#F3F3F5" />
        <XAxis dataKey="day" {...AXIS} dy={8} />
        <YAxis {...AXIS} ticks={[0, 100, 200, 300, 400, 500]} domain={[0, 500]} />
        <Tooltip {...TOOLTIP} />
        <Bar isAnimationActive={ANIM} dataKey="deposit" name="Deposit" fill="#1814F3" radius={30} maxBarSize={15} />
        <Bar isAnimationActive={ANIM} dataKey="withdraw" name="Withdraw" fill="#16DBCC" radius={30} maxBarSize={15} />
      </BarChart>
    </ResponsiveContainer>
  )
}

const RAD = Math.PI / 180

// Pushes every slice a little away from the centre, like the exploded pie in the design
const explodedSlice = (gap) => (props) => {
  const { cx, cy, midAngle } = props
  return (
    <Sector
      {...props}
      cx={cx + gap * Math.cos(-midAngle * RAD)}
      cy={cy + gap * Math.sin(-midAngle * RAD)}
      stroke="none"
    />
  )
}

const EXPLODED = explodedSlice(7)

const pieLabel = ({ cx, cy, midAngle, outerRadius, value, name }) => {
  const r = outerRadius * 0.6
  const x = cx + r * Math.cos(-midAngle * RAD)
  const y = cy + r * Math.sin(-midAngle * RAD)
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" fontWeight="700" pointerEvents="none">
      <tspan x={x} dy="-0.2em" fontSize="16">{`${value}%`}</tspan>
      <tspan x={x} dy="1.25em" fontSize="12">{name}</tspan>
    </text>
  )
}

export function ExpenseStatsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          isAnimationActive={ANIM}
          data={data}
          dataKey="value"
          nameKey="name"
          startAngle={144}
          endAngle={-216}
          outerRadius="92%"
          shape={EXPLODED}
          label={pieLabel}
          labelLine={false}
        />
        <Tooltip formatter={(v, n) => [`${v}%`, n]} contentStyle={TOOLTIP.contentStyle} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function BalanceChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2D60FF" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#2D60FF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#DFE5EE" strokeDasharray="4 4" />
        <XAxis dataKey="m" {...AXIS} dy={8} />
        <YAxis {...AXIS} ticks={[0, 200, 400, 600, 800]} domain={[0, 800]} />
        <Tooltip {...TOOLTIP} cursor={{ stroke: '#1814F3', strokeDasharray: '4 4' }} />
        <Area isAnimationActive={ANIM} type="monotone" dataKey="v" name="Balance" stroke="#1814F3" strokeWidth={3} fill="url(#balanceFill)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// Investments page: yellow broken line with dots (yearly) or a smooth teal line (monthly)
export function InvestLineChart({ data, color, smooth = false }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#DFE5EE" strokeDasharray="4 4" vertical={!smooth} />
        <XAxis dataKey="x" type="number" domain={[2016, 2021]} ticks={[2016, 2017, 2018, 2019, 2020, 2021]} {...AXIS} dy={8} />
        <YAxis {...AXIS} domain={[0, 40000]} ticks={[0, 10000, 20000, 30000, 40000]} tickFormatter={(v) => money(v)} width={64} />
        <Tooltip {...TOOLTIP} cursor={{ stroke: color, strokeDasharray: '4 4' }} labelFormatter={(x) => Math.floor(x)} />
        <Line
          isAnimationActive={ANIM}
          type={smooth ? 'monotone' : 'linear'}
          dataKey="v"
          name={smooth ? 'Revenue' : 'Invested'}
          stroke={color}
          strokeWidth={3}
          dot={smooth ? false : { r: 6, fill: '#fff', stroke: color, strokeWidth: 3 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function MyExpenseChart({ data }) {
  const maxIndex = data.reduce((best, d, i) => (d.v > data[best].v ? i : best), 0)
  const [hover, setHover] = useState(null)
  const active = hover ?? maxIndex
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 26, right: 0, left: 0, bottom: 0 }} onMouseLeave={() => setHover(null)}>
        <XAxis dataKey="m" {...AXIS} dy={6} />
        <Bar isAnimationActive={ANIM} dataKey="v" radius={10} maxBarSize={37} onMouseEnter={(_, i) => setHover(i)}>
          {data.map((d, i) => (
            <Cell key={d.m} fill={i === active ? '#16DBCC' : '#EDF0F7'} style={{ transition: 'fill .2s' }} />
          ))}
          <LabelList
            dataKey="v"
            content={({ x, y, width, value, index }) =>
              index === active && (
                <text x={x + width / 2} y={y - 10} textAnchor="middle" fill="#343C6A" fontSize="14" fontWeight="500">
                  {money(value)}
                </text>
              )
            }
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DebitCreditChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={10} barCategoryGap="22%" margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="day" {...AXIS} tick={{ ...AXIS.tick, fontSize: 14 }} dy={8} />
        <Tooltip {...TOOLTIP} />
        <Bar isAnimationActive={ANIM} dataKey="debit" name="Debit" fill="#1A16F3" radius={10} maxBarSize={30} />
        <Bar isAnimationActive={ANIM} dataKey="credit" name="Credit" fill="#FCAA0B" radius={10} maxBarSize={30} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// Donut where each slice's length shows its share of card spending
export function CardExpenseChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          isAnimationActive={ANIM}
          data={data}
          dataKey="value"
          nameKey="name"
          startAngle={90}
          endAngle={-270}
          innerRadius="38%"
          outerRadius={(d) => `${70 + (30 * d.value) / max}%`}
          stroke="none"
        />
        <Tooltip formatter={(v, n) => [money(v), n]} contentStyle={TOOLTIP.contentStyle} />
      </PieChart>
    </ResponsiveContainer>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// $5,756 / $12.50
export const money = (n) =>
  '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 })

// +$750 / -$2,500
export const signed = (n) => (n < 0 ? '-' : '+') + money(n)

export const maskNumber = (num) => `${num.slice(0, 4)} **** **** ${num.slice(-4)}`
export const lastFour = (num) => `**** **** ${num.slice(-4)}`

const parse = (iso) => {
  const [d, t = '00:00'] = iso.split('T')
  const [y, m, day] = d.split('-').map(Number)
  const [h, min] = t.split(':').map(Number)
  return { y, m, day, h, min }
}

// 28 Jan, 12.30 AM
export const shortDate = (iso) => {
  const { m, day, h, min } = parse(iso)
  const h12 = h % 12 || 12
  return `${day} ${MONTHS[m - 1]}, ${String(h12).padStart(2, '0')}.${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

// 28 January 2026
export const longDate = (iso) => {
  const { y, m, day } = parse(iso)
  return `${day} ${MONTHS_LONG[m - 1]} ${y}`
}

// 25 Jan 2026
export const mediumDate = (iso) => {
  const { y, m, day } = parse(iso)
  return `${day} ${MONTHS[m - 1]} ${y}`
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Luhn check for card numbers
export function luhn(num) {
  let sum = 0
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i])
    if (i % 2) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

export const formatCardInput = (v) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

export function downloadReceipt(tx, card) {
  const lines = [
    'FINBOARD: TRANSACTION RECEIPT (demo)',
    '-----------------------------------',
    `Transaction ID: ${tx.txId}`,
    `Description:    ${tx.desc}`,
    `Type:           ${tx.type}`,
    `Card:           ${card ? lastFour(card.number) : '-'}`,
    `Date:           ${shortDate(tx.date)}`,
    `Amount:         ${signed(tx.amount)}`,
    `Status:         ${tx.status}`,
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `receipt-${tx.txId.slice(1)}.txt` })
  a.click()
  URL.revokeObjectURL(url)
}

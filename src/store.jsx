import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import db from './data/db.json'

const KEY = 'finboard:v1'
const StoreContext = createContext(null)

const seed = () => structuredClone(db)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    // charts always come from the bundled JSON, only user data is persisted
    if (saved?.cards) return { ...seed(), ...saved, charts: db.charts }
  } catch {
    /* corrupted storage: fall back to demo data */
  }
  return seed()
}

let nextId = Date.now()
const uid = (prefix) => `${prefix}${nextId++}`

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toasts, setToasts] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    // eslint-disable-next-line no-unused-vars
    const { charts, ...userData } = state
    try {
      localStorage.setItem(KEY, JSON.stringify(userData))
    } catch {
      /* storage full (big avatar): keep working in memory */
    }
  }, [state])

  const toast = useCallback((text, kind = 'success') => {
    const id = uid('toast')
    setToasts((t) => [...t, { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const actions = useMemo(
    () => ({
      addCard: (card) =>
        setState((s) => ({
          ...s,
          cards: [...s.cards, { id: uid('c'), balance: 0, blocked: false, ...card }],
        })),

      // Sends money from a card: lowers its balance and logs an expense
      transfer: ({ contact, amount, cardId }) =>
        setState((s) => ({
          ...s,
          cards: s.cards.map((c) => (c.id === cardId ? { ...c, balance: round(c.balance - amount) } : c)),
          transactions: [
            {
              id: uid('t'),
              desc: contact.name,
              txId: `#${Math.floor(10000000 + Math.random() * 89999999)}`,
              type: 'Transfer',
              method: 'person',
              cardId,
              date: localIso(new Date()),
              amount: -amount,
              status: 'Completed',
            },
            ...s.transactions,
          ],
        })),

      // Pays one installment of a loan from a card: the debt and the card balance go down
      repayLoan: ({ loanId, amount, cardId }) =>
        setState((s) => ({
          ...s,
          loans: s.loans.map((l) => (l.id === loanId ? { ...l, left: round(l.left - amount) } : l)),
          cards: s.cards.map((c) => (c.id === cardId ? { ...c, balance: round(c.balance - amount) } : c)),
          transactions: [
            {
              id: uid('t'),
              desc: 'Loan repayment',
              txId: `#${Math.floor(10000000 + Math.random() * 89999999)}`,
              type: 'Bill',
              method: 'card',
              cardId,
              date: localIso(new Date()),
              amount: -amount,
              status: 'Completed',
            },
            ...s.transactions,
          ],
        })),

      toggleBlock: (cardId) =>
        setState((s) => ({
          ...s,
          cards: s.cards.map((c) => (c.id === cardId ? { ...c, blocked: !c.blocked } : c)),
        })),

      saveProfile: (profile) => setState((s) => ({ ...s, profile: { ...s.profile, ...profile } })),
      savePreferences: (preferences) => setState((s) => ({ ...s, preferences })),
      saveSecurity: (security, password) =>
        setState((s) => ({
          ...s,
          security,
          profile: password ? { ...s.profile, password } : s.profile,
        })),

      reset: () => {
        localStorage.removeItem(KEY)
        setState(seed())
      },
    }),
    [],
  )

  const value = useMemo(
    () => ({ ...state, ...actions, toast, toasts, search, setSearch }),
    [state, actions, toast, toasts, search],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

export const round = (n) => Math.round(n * 100) / 100

function localIso(d) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { Avatar, img, MaskIcon } from './ui'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'nav-home.svg', title: 'Overview' },
  { to: '/transactions', label: 'Transactions', icon: 'nav-transfer.svg' },
  { to: '/accounts', label: 'Accounts', icon: 'nav-user.svg' },
  { to: '/investments', label: 'Investments', icon: 'nav-invest.svg' },
  { to: '/credit-cards', label: 'Credit Cards', icon: 'nav-cards.svg' },
  { to: '/loans', label: 'Loans', icon: 'nav-loan.svg' },
  { to: '/services', label: 'Services', icon: 'nav-services.svg' },
  { label: 'My Privileges', icon: 'nav-privileges.svg' },
  { to: '/settings', label: 'Setting', icon: 'nav-settings.svg' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { profile, search, setSearch, reset, toast, toasts } = useStore()
  // menu is open only on the page where it was opened, so any navigation closes it
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname
  const setOpen = (v) => setOpenOn(v ? pathname : null)
  const page = NAV.find((n) => n.to === pathname)
  const title = page?.title || page?.label || 'Overview'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.title = `${title} · Finboard`
  }, [title])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const onSearch = (e) => {
    setSearch(e.target.value)
    if (pathname !== '/transactions') navigate('/transactions')
  }

  const onReset = () => {
    if (!window.confirm('Reset all demo data (cards, transfers, profile)?')) return
    reset()
    setSearch('')
    toast('Demo data has been reset')
  }

  const searchBox = (
    <label className="search">
      <img src={img('search.svg')} alt="" width="20" height="20" />
      <span className="sr-only">Search transactions</span>
      <input type="search" placeholder="Search for something" value={search} onChange={onSearch} />
    </label>
  )

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <a className="logo" href="#/">
          <img src={img('logo.png')} alt="" width="36" height="36" />
          <span>Finboard.</span>
        </a>
        <nav>
          <ul>
            {NAV.map((n) => (
              <li key={n.label}>
                {n.to ? (
                  <NavLink to={n.to} end className="nav-link" onClick={() => setOpen(false)}>
                    <MaskIcon name={n.icon} />
                    {n.label}
                  </NavLink>
                ) : (
                  <span className="nav-link is-disabled" aria-disabled="true" title="This page is not in the design">
                    <MaskIcon name={n.icon} />
                    {n.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="reset-btn" onClick={onReset}>
          Reset demo data
        </button>
      </aside>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="burger"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
          <h1>{title}</h1>
          <div className="topbar__desktop-search">{searchBox}</div>
          <button type="button" className="round-btn hide-mobile" aria-label="Settings" onClick={() => navigate('/settings')}>
            <img src={img('btn-settings.svg')} alt="" width="50" height="50" />
          </button>
          <button
            type="button"
            className="round-btn hide-mobile"
            aria-label="Notifications"
            onClick={() => toast('No new notifications', 'info')}
          >
            <img src={img('btn-bell.svg')} alt="" width="50" height="50" />
          </button>
          <button type="button" className="avatar-btn" aria-label="Profile settings" onClick={() => navigate('/settings')}>
            <Avatar src={profile.avatar} alt={profile.name} />
          </button>
          <div className="topbar__mobile-search">{searchBox}</div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.kind}`}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  )
}

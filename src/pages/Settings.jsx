import { useRef, useState } from 'react'
import { useStore } from '../store'
import { Avatar, Field, Switch, bind } from '../components/ui'
import { EMAIL_RE } from '../utils'

const TABS = ['Edit Profile', 'Preferences', 'Security']

export default function Settings() {
  const [tab, setTab] = useState(TABS[0])
  return (
    <div className="panel settings">
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Edit Profile' && <ProfileForm />}
      {tab === 'Preferences' && <PreferencesForm />}
      {tab === 'Security' && <SecurityForm />}
    </div>
  )
}

export function validateProfile(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Enter your name'
  if (!/^[a-z0-9_.]{3,20}$/i.test(f.username)) e.username = '3–20 letters, numbers, _ or .'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email'
  if (f.password.length < 8) e.password = 'At least 8 characters'
  if (!f.dob) e.dob = 'Choose your date of birth'
  else if (new Date(f.dob) > new Date()) e.dob = 'Date can’t be in the future'
  if (!f.presentAddress.trim()) e.presentAddress = 'Enter your address'
  if (!f.city.trim()) e.city = 'Enter your city'
  if (!/^[A-Za-z0-9 -]{3,10}$/.test(f.postalCode.trim())) e.postalCode = 'Enter a valid postal code'
  if (!f.country.trim()) e.country = 'Enter your country'
  return e
}

function ProfileForm() {
  const { profile, saveProfile, toast } = useStore()
  const [form, setForm] = useState(profile)
  const [errors, setErrors] = useState({})
  const fileRef = useRef(null)
  const field = (name) => bind(form, setForm, errors, name)

  const onPhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 1_000_000) {
      toast('Choose an image smaller than 1 MB', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((f) => ({ ...f, avatar: reader.result }))
    reader.readAsDataURL(file)
  }

  const submit = (ev) => {
    ev.preventDefault()
    const e = validateProfile(form)
    setErrors(e)
    if (Object.keys(e).length) return toast('Please fix the highlighted fields', 'error')
    saveProfile({ ...form, email: form.email.trim(), name: form.name.trim() })
    toast('Profile saved')
  }

  return (
    <form className="profile" onSubmit={submit} noValidate>
      <div className="profile__photo">
        <Avatar src={form.avatar} size={90} alt={form.name} />
        <button type="button" className="photo-edit" aria-label="Change profile photo" onClick={() => fileRef.current.click()}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
          </svg>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
      </div>
      <div className="form-grid">
        <Field label="Your Name" id="name" error={errors.name}><input className="input" {...field('name')} /></Field>
        <Field label="User Name" id="username" error={errors.username}><input className="input" {...field('username')} /></Field>
        <Field label="Email" id="email" error={errors.email}><input className="input" type="email" {...field('email')} /></Field>
        <Field label="Password" id="password" error={errors.password}><input className="input" type="password" {...field('password')} /></Field>
        <Field label="Date of Birth" id="dob" error={errors.dob}><input className="input" type="date" {...field('dob')} /></Field>
        <Field label="Present Address" id="presentAddress" error={errors.presentAddress}><input className="input" {...field('presentAddress')} /></Field>
        <Field label="Permanent Address" id="permanentAddress"><input className="input" {...field('permanentAddress')} /></Field>
        <Field label="City" id="city" error={errors.city}><input className="input" {...field('city')} /></Field>
        <Field label="Postal Code" id="postalCode" error={errors.postalCode}><input className="input" {...field('postalCode')} /></Field>
        <Field label="Country" id="country" error={errors.country}><input className="input" {...field('country')} /></Field>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn--wide">Save</button>
      </div>
    </form>
  )
}

const TIMEZONES = [
  '(GMT-12:00) International Date Line West',
  '(GMT-08:00) Pacific Time (US & Canada)',
  '(GMT-05:00) Eastern Time (US & Canada)',
  '(GMT+00:00) London',
  '(GMT+01:00) Berlin, Paris',
  '(GMT+02:00) Kyiv',
]

function PreferencesForm() {
  const { preferences, savePreferences, toast } = useStore()
  const [form, setForm] = useState(preferences)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    savePreferences(form)
    toast('Preferences saved')
  }

  return (
    <form onSubmit={submit}>
      <div className="form-grid">
        <Field label="Currency" id="currency">
          <select id="currency" className="input" value={form.currency} onChange={(e) => set('currency')(e.target.value)}>
            {['USD', 'EUR', 'GBP', 'UAH'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Time Zone" id="timezone">
          <select id="timezone" className="input" value={form.timezone} onChange={(e) => set('timezone')(e.target.value)}>
            {TIMEZONES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
      </div>
      <fieldset className="switches">
        <legend>Notification</legend>
        <Switch id="n1" checked={form.notifyCurrency} onChange={set('notifyCurrency')} label="I send or receive digital currency" />
        <Switch id="n2" checked={form.notifyMerchant} onChange={set('notifyMerchant')} label="I receive merchant order" />
        <Switch id="n3" checked={form.notifyRecommendations} onChange={set('notifyRecommendations')} label="There are recommendation for my account" />
      </fieldset>
      <div className="form-actions">
        <button type="submit" className="btn btn--wide">Save</button>
      </div>
    </form>
  )
}

function SecurityForm() {
  const { security, profile, saveSecurity, toast } = useStore()
  const [twoFactor, setTwoFactor] = useState(security.twoFactor)
  const [form, setForm] = useState({ current: '', next: '' })
  const [errors, setErrors] = useState({})
  const field = (name) => bind(form, setForm, errors, name)

  const submit = (ev) => {
    ev.preventDefault()
    const e = {}
    const changing = form.current || form.next
    if (changing) {
      if (form.current !== profile.password) e.current = 'Current password is wrong (demo: demo-password)'
      if (form.next.length < 8) e.next = 'At least 8 characters'
      else if (!/\d/.test(form.next) || !/[a-z]/i.test(form.next)) e.next = 'Use letters and at least one number'
      else if (form.next === form.current) e.next = 'New password must be different'
    }
    setErrors(e)
    if (Object.keys(e).length) return
    saveSecurity({ twoFactor }, changing ? form.next : null)
    setForm({ current: '', next: '' })
    toast(changing ? 'Password changed' : 'Security settings saved')
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset className="switches">
        <legend>Two-factor Authentication</legend>
        <Switch id="tfa" checked={twoFactor} onChange={setTwoFactor} label="Enable or disable two factor authentication" />
      </fieldset>
      <h3 className="form-subtitle">Change Password</h3>
      <div className="form-col">
        <Field label="Current Password" id="current" error={errors.current}>
          <input className="input" type="password" autoComplete="current-password" placeholder="**********" {...field('current')} />
        </Field>
        <Field label="New Password" id="next" error={errors.next}>
          <input className="input" type="password" autoComplete="new-password" placeholder="**********" {...field('next')} />
        </Field>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn--wide">Save</button>
      </div>
    </form>
  )
}

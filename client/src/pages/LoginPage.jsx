import { LogIn, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../lib/api.js'

const initialForm = { email: '', password: '' }

const loginSections = [
  {
    id: 'user',
    role: 'user',
    label: 'Driver',
    title: 'Driver Login',
    description: 'Access your bookings and reservations',
    buttonLabel: 'Sign in',
    mismatchMessage: 'Please use a driver account here.',
    placeholder: 'you@example.com',
    Icon: UserRound,
  },
  {
    id: 'admin',
    role: 'admin',
    label: 'Admin',
    title: 'Admin Login',
    description: 'Manage parking operations',
    buttonLabel: 'Sign in',
    mismatchMessage: 'Please use an admin account here.',
    placeholder: 'admin@example.com',
    Icon: ShieldCheck,
  },
]

const images = {
  user: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
  admin: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80',
}

const captions = {
  user: {
    tag: 'Driver Portal',
    headline: (
      <>
        Find your spot,
        <br />
        <em>effortlessly.</em>
      </>
    ),
  },
  admin: {
    tag: 'Operations',
    headline: (
      <>
        Full control,
        <br />
        <em>at a glance.</em>
      </>
    ),
  },
}

const loginStats = [
  { num: '2,400+', label: 'Parking bays' },
  { num: '98%', label: 'Uptime' },
  { num: '< 1s', label: 'Gate response' },
]

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');

  .lp *, .lp *::before, .lp *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .lp {
    display: flex;
    min-height: 100vh;
    background: #f4f7f6;
    font-family: 'DM Sans', sans-serif;
  }

  .lp-image-panel {
    display: none;
    position: relative;
    flex: 1;
    overflow: hidden;
  }

  @media (min-width: 900px) {
    .lp-image-panel {
      display: block;
    }
  }

  .lp-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 0.45s ease;
  }

  .lp-image-fade {
    opacity: 0;
  }

  .lp-image-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(8, 21, 17, 0.16) 0%,
      rgba(8, 21, 17, 0.08) 40%,
      rgba(8, 21, 17, 0.62) 100%
    );
  }

  .lp-image-content {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 2.5rem;
  }

  .lp-image-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #fff;
    font-size: 1rem;
    font-weight: 600;
  }

  .lp-image-logo-dot {
    display: flex;
    width: 32px;
    height: 32px;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #fff;
  }

  .lp-image-logo-dot svg {
    width: 16px;
    height: 16px;
  }

  .lp-image-caption {
    color: #fff;
  }

  .lp-image-caption-tag {
    display: inline-block;
    margin-bottom: 0.9rem;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 100px;
    background: rgba(255, 255, 255, 0.18);
    padding: 4px 14px;
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .lp-image-caption h2 {
    max-width: 340px;
    color: #fff;
    font-family: 'Instrument Serif', serif;
    font-size: clamp(1.9rem, 2.8vw, 2.6rem);
    font-weight: 400;
    line-height: 1.2;
  }

  .lp-image-caption h2 em {
    color: rgba(255, 255, 255, 0.78);
    font-style: italic;
  }

  .lp-form-panel {
    display: flex;
    width: 100%;
    min-height: 100vh;
    flex-direction: column;
    justify-content: center;
    background: #fafaf8;
    padding: 2.5rem 2rem;
  }

  @media (min-width: 900px) {
    .lp-form-panel {
      width: 420px;
      min-height: auto;
      flex-shrink: 0;
    }
  }

  .lp-form-inner {
    width: 100%;
    max-width: 340px;
    margin: 0 auto;
  }

  .lp-mobile-brand {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 2.5rem;
    color: #17211d;
    font-size: 0.95rem;
    font-weight: 600;
  }

  @media (min-width: 900px) {
    .lp-mobile-brand {
      display: none;
    }
  }

  .lp-mobile-brand-dot {
    display: flex;
    width: 30px;
    height: 30px;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #0f8a6a;
  }

  .lp-tabs {
    display: flex;
    gap: 0;
    margin-bottom: 2rem;
    border-radius: 10px;
    background: #e7efeb;
    padding: 3px;
  }

  .lp-tab {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 7px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: #66746e;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.85rem;
    font-weight: 500;
    padding: 9px 10px;
    transition: background 0.18s, color 0.18s, box-shadow 0.18s;
  }

  .lp-tab-active {
    background: #fff;
    color: #0c684f;
    box-shadow: 0 1px 6px rgba(35, 50, 43, 0.10);
  }

  .lp-tab:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .lp-header {
    margin-bottom: 1.75rem;
  }

  .lp-header-title {
    margin-bottom: 0.3rem;
    color: #17211d;
    font-family: 'Instrument Serif', serif;
    font-size: 1.9rem;
    font-weight: 400;
    line-height: 1.2;
  }

  .lp-header-sub {
    color: #5d6a65;
    font-size: 0.85rem;
    font-weight: 400;
  }

  .lp-fields {
    display: flex;
    flex-direction: column;
    gap: 15px;
    margin-bottom: 1.25rem;
  }

  .lp-label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #31413a;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .lp-input {
    border: 1px solid #cbd8d2;
    border-radius: 10px;
    background: #fff;
    color: #17211d;
    outline: none;
    padding: 11px 14px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    transition: border-color 0.15s, box-shadow 0.15s;
  }

  .lp-input::placeholder {
    color: #a7b0ab;
  }

  .lp-input:focus {
    border-color: #0f8a6a;
    box-shadow: 0 0 0 3px rgba(15, 138, 106, 0.12);
  }

  .lp-input:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .lp-error {
    margin-bottom: 1rem;
    border: 1px solid #fecdd3;
    border-radius: 9px;
    background: #fff1f2;
    color: #be123c;
    padding: 10px 14px;
    font-size: 0.8rem;
    font-weight: 500;
  }

  .lp-btn {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: none;
    border-radius: 10px;
    background: #0f8a6a;
    color: #fff;
    cursor: pointer;
    padding: 12px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 600;
    transition: background 0.15s, transform 0.1s;
  }

  .lp-btn:hover:not(:disabled) {
    background: #0b755a;
  }

  .lp-btn:active:not(:disabled) {
    transform: scale(0.99);
  }

  .lp-btn:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .lp-divider {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 1.5rem 0;
    color: #9ba6a1;
    font-size: 0.75rem;
  }

  .lp-divider::before,
  .lp-divider::after {
    content: '';
    height: 1px;
    flex: 1;
    background: #e1e8e4;
  }

  .lp-footer {
    color: #66746e;
    font-size: 0.82rem;
    text-align: center;
  }

  .lp-footer a {
    color: #0c684f;
    font-weight: 600;
    text-decoration: none;
  }

  .lp-footer a:hover {
    text-decoration: underline;
  }

  .lp-stats {
    display: flex;
    gap: 1.5rem;
    margin-top: 2.5rem;
    border-top: 1px solid #e1e8e4;
    padding-top: 1.5rem;
  }

  .lp-stat-item {
    flex: 1;
  }

  .lp-stat-num {
    display: block;
    margin-bottom: 3px;
    color: #17211d;
    font-family: 'Instrument Serif', serif;
    font-size: 1.4rem;
    line-height: 1;
  }

  .lp-stat-label {
    color: #7a8580;
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.02em;
  }

  .lp-spinner {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`

const createForms = () => ({ user: { ...initialForm }, admin: { ...initialForm } })

function LoginPage() {
  const [activeSectionId, setActiveSectionId] = useState('user')
  const [forms, setForms] = useState(createForms)
  const [errors, setErrors] = useState({ user: '', admin: '' })
  const [submitting, setSubmitting] = useState({ user: false, admin: false })
  const [imgLoaded, setImgLoaded] = useState(false)
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  const fromPath = from?.pathname ? `${from.pathname}${from.search || ''}` : '/dashboard'
  const activeSection = loginSections.find((section) => section.id === activeSectionId) || loginSections[0]
  const caption = captions[activeSectionId]
  const isBusy = submitting[activeSection.id]
  const isAnySubmitting = Object.values(submitting).some(Boolean)

  const updateForm = (sectionId, field, value) => {
    setForms((current) => ({
      ...current,
      [sectionId]: { ...current[sectionId], [field]: value },
    }))
    setErrors((current) => ({ ...current, [sectionId]: '' }))
  }

  const getDestination = (role) => {
    if (role === 'admin') return '/admin'
    return fromPath.startsWith('/admin') ? '/dashboard' : fromPath
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const section = activeSection

    setSubmitting((current) => ({ ...current, [section.id]: true }))
    setErrors((current) => ({ ...current, [section.id]: '' }))

    try {
      const user = await login(forms[section.id])

      if (user.role !== section.role) {
        logout()
        setErrors((current) => ({ ...current, [section.id]: section.mismatchMessage }))
        return
      }

      navigate(getDestination(user.role), { replace: true })
    } catch (err) {
      setErrors((current) => ({ ...current, [section.id]: getErrorMessage(err) }))
    } finally {
      setSubmitting((current) => ({ ...current, [section.id]: false }))
    }
  }

  const handleTabChange = (id) => {
    if (id === activeSectionId) return

    setImgLoaded(false)
    setActiveSectionId(id)
  }

  return (
    <>
      <style>{style}</style>
      <div className="lp">
        <div className="lp-image-panel">
          <img
            key={activeSectionId}
            aria-hidden="true"
            className={`lp-image${imgLoaded ? '' : ' lp-image-fade'}`}
            src={images[activeSectionId]}
            alt=""
            onLoad={() => setImgLoaded(true)}
          />
          <div className="lp-image-overlay" />
          <div className="lp-image-content">
            <div className="lp-image-logo">
              <div className="lp-image-logo-dot">
                <svg viewBox="0 0 16 16" fill="none">
                  <circle cx="5" cy="5" r="2.5" fill="#111" />
                  <circle cx="11" cy="5" r="2.5" fill="#111" />
                  <circle cx="5" cy="11" r="2.5" fill="#111" />
                  <circle cx="11" cy="11" r="2.5" fill="#111" />
                </svg>
              </div>
              SmartPark
            </div>

            <div className="lp-image-caption">
              <span className="lp-image-caption-tag">{caption.tag}</span>
              <h2>{caption.headline}</h2>
            </div>
          </div>
        </div>

        <div className="lp-form-panel">
          <div className="lp-form-inner">
            <div className="lp-mobile-brand">
              <div className="lp-mobile-brand-dot">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="5" cy="5" r="2.5" fill="#fff" />
                  <circle cx="11" cy="5" r="2.5" fill="#fff" />
                  <circle cx="5" cy="11" r="2.5" fill="#fff" />
                  <circle cx="11" cy="11" r="2.5" fill="#fff" />
                </svg>
              </div>
              SmartPark
            </div>

            <div className="lp-tabs" role="tablist" aria-label="Login type">
              {loginSections.map((section) => {
                const TabIcon = section.Icon
                const isActive = activeSectionId === section.id

                return (
                  <button
                    key={section.id}
                    aria-pressed={isActive}
                    className={`lp-tab${isActive ? ' lp-tab-active' : ''}`}
                    disabled={isAnySubmitting}
                    onClick={() => handleTabChange(section.id)}
                    type="button"
                  >
                    <TabIcon size={15} />
                    {section.label}
                  </button>
                )
              })}
            </div>

            <div className="lp-header">
              <h1 className="lp-header-title">{activeSection.title}</h1>
              <p className="lp-header-sub">{activeSection.description}</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="lp-fields">
                <label className="lp-label">
                  Email address
                  <input
                    className="lp-input"
                    disabled={isBusy}
                    onChange={(event) => updateForm(activeSection.id, 'email', event.target.value)}
                    placeholder={activeSection.placeholder}
                    required
                    type="email"
                    value={forms[activeSection.id].email}
                  />
                </label>

                <label className="lp-label">
                  Password
                  <input
                    className="lp-input"
                    disabled={isBusy}
                    minLength={6}
                    onChange={(event) => updateForm(activeSection.id, 'password', event.target.value)}
                    placeholder="********"
                    required
                    type="password"
                    value={forms[activeSection.id].password}
                  />
                </label>
              </div>

              {errors[activeSection.id] && (
                <div className="lp-error">{errors[activeSection.id]}</div>
              )}

              <button className="lp-btn" disabled={isBusy} type="submit">
                {isBusy ? (
                  <>
                    <div className="lp-spinner" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    {activeSection.buttonLabel}
                  </>
                )}
              </button>
            </form>

            <div className="lp-divider">or</div>

            <p className="lp-footer">
              No account?{' '}
              <Link state={from ? { from } : undefined} to="/register">
                Create one
              </Link>
            </p>

            <div className="lp-stats">
              {loginStats.map((stat) => (
                <div className="lp-stat-item" key={stat.label}>
                  <span className="lp-stat-num">{stat.num}</span>
                  <span className="lp-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoginPage

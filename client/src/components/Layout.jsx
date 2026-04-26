import { LogOut, ParkingCircle, ShieldCheck, UserRound } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const navClass = ({ isActive }) =>
  `nav-pill ${isActive ? 'nav-pill-active' : 'nav-pill-idle'}`

function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="glass-header">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <NavLink to="/" className="flex min-w-0 items-center gap-2 font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f8a6a] text-white shadow-[0_10px_20px_rgba(15,138,106,0.25)]">
              <ParkingCircle size={24} />
            </span>
            <span className="break-words text-lg font-black">Smart Parking</span>
          </NavLink>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink to="/" className={navClass}>
              Find Slots
            </NavLink>
            {user && (
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            {user ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-lg border border-[#dbe3df] bg-[#f8fbfa] px-3 py-2 font-semibold text-[#31413a]">
                  {user.role === 'admin' ? <ShieldCheck size={16} /> : <UserRound size={16} />}
                  <span className="max-w-40 truncate">{user.name}</span>
                </span>
                <button
                  className="button-secondary"
                  onClick={logout}
                  type="button"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="button-secondary"
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className="button-accent px-3 py-2"
                >
                  Sign Up
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout

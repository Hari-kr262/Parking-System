import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../lib/api.js'

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'user',
}

function RegisterPage() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  const fromPath = from?.pathname ? `${from.pathname}${from.search || ''}` : '/dashboard'

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const user = await register(form)
      navigate(user.role === 'admin' ? '/admin' : fromPath, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_420px] lg:items-start">
      <section className="min-w-0">
        <p className="eyebrow mb-3 bg-[#dceff6] text-[#087c9b]">
          Create account
        </p>
        <h1 className="max-w-2xl break-words text-4xl font-black leading-tight text-[#17211d] sm:text-5xl">
          Start booking parking slots.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-[#4d5b55]">
          Use Rahul for a driver demo or the admin account after running the seed script.
        </p>
        <div className="mt-6 overflow-hidden rounded-lg border border-[#dbe3df] shadow-[0_18px_42px_rgba(35,50,43,0.10)]">
          <img
            className="h-72 w-full object-cover"
            src="https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=1200&q=80"
            alt="Parking entry"
          />
        </div>
      </section>

      <form
        className="surface p-5"
        onSubmit={handleSubmit}
      >
        <div className="mb-5 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f8a6a] text-white shadow-[0_10px_20px_rgba(15,138,106,0.25)]">
            <UserPlus size={20} />
          </span>
          <div>
            <h2 className="text-2xl font-black text-[#17211d]">Sign Up</h2>
            <p className="text-sm text-[#5d6a65]">Create a driver or admin profile.</p>
          </div>
        </div>

        <div className="grid gap-4">
          <label className="grid gap-1 text-sm font-bold text-[#31413a]">
            Name
            <input
              className="field"
              onChange={(event) => updateForm('name', event.target.value)}
              required
              type="text"
              value={form.name}
            />
          </label>

          <label className="grid gap-1 text-sm font-bold text-[#31413a]">
            Email
            <input
              className="field"
              onChange={(event) => updateForm('email', event.target.value)}
              required
              type="email"
              value={form.email}
            />
          </label>

          <label className="grid gap-1 text-sm font-bold text-[#31413a]">
            Password
            <input
              className="field"
              minLength={6}
              onChange={(event) => updateForm('password', event.target.value)}
              required
              type="password"
              value={form.password}
            />
          </label>

          <label className="grid gap-1 text-sm font-bold text-[#31413a]">
            Account Type
            <select
              className="field"
              onChange={(event) => updateForm('role', event.target.value)}
              value={form.role}
            >
              <option value="user">Driver</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-[#f3b9c8] bg-[#fde8ee] p-3 text-sm font-semibold text-[#9f2945]">
            {error}
          </div>
        )}

        <button
          className="button-primary mt-5 w-full"
          disabled={submitting}
          type="submit"
        >
          {submitting ? 'Please wait...' : 'Create Account'}
        </button>

        <p className="mt-4 text-center text-sm text-[#5d6a65]">
          Already registered?{' '}
          <Link
            className="font-bold text-[#087c9b] hover:text-[#055f78]"
            state={from ? { from } : undefined}
            to="/login"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  )
}

export default RegisterPage

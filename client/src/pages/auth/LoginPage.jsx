
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Package,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  LoaderCircle,
  AlertCircle
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

const CURRENT_YEAR = new Date().getFullYear()

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const [showPassword, setShowPassword] =
    useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      await login({
        email: form.email.trim(),
        password: form.password
      })

      navigate('/dashboard', {
        replace: true
      })
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to connect. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const features = [
    'Real-time inventory tracking',
    'Multi-warehouse management',
    'Secure access control'
  ]

  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      {/* Brand section */}
      <section className="hidden lg:flex flex-col justify-between bg-slate-900 p-12 text-white">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-3">
            <Package size={28} />
          </div>

          <span className="text-2xl font-bold">
            StockFlow
          </span>
        </div>

        <div className="max-w-lg">
          <h1 className="text-5xl font-bold leading-tight">
            Take control of your inventory.
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-slate-400">
            Manage products, track stock movements
            and make better business decisions.
          </p>

          <div className="mt-10 space-y-4">
            {features.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3"
              >
                <CheckCircle2
                  size={20}
                  className="text-emerald-400"
                />

                <span className="text-slate-300">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-slate-500">
          © {CURRENT_YEAR} StockFlow.
        </p>

      </section>

      {/* Login section */}
      <main className="flex items-center justify-center bg-white px-6 py-12">

        <div className="w-full max-w-md">

          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-emerald-600 p-3 text-white">
              <Package size={24} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              StockFlow
            </span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h2>

          <p className="mt-2 text-slate-500">
            Sign in to your account to continue.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6"
          >

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="username"
                  maxLength={150}
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-12 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>

          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <ShieldCheck size={16} />
            Secure authentication
          </div>

        </div>
      </main>
    </div>
  )
}

export default LoginPage

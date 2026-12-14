import { LoaderCircle } from 'lucide-react'

const Button = ({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) => {
  const variants = {
    primary:
      'bg-emerald-600 text-white hover:bg-emerald-700',

    secondary:
      'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',

    danger:
      'bg-red-600 text-white hover:bg-red-700',

    ghost:
      'text-slate-600 hover:bg-slate-100'
  }

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-lg px-4 py-2.5 text-sm font-semibold
        transition-colors
        disabled:cursor-not-allowed disabled:opacity-50
        ${variants[variant] || variants.primary}
        ${className}
      `}
    >
      {loading && (
        <LoaderCircle
          size={18}
          className="animate-spin"
        />
      )}

      {children}
    </button>
  )
}

export default Button
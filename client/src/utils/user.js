
export const ROLE_CONFIG = {
  admin: {
    label: 'Administrator',
    description: 'Full access to system management.',
    badgeClass:
      'bg-violet-50 text-violet-700 ring-violet-600/20',
    iconClass: 'bg-violet-100 text-violet-600',
    permissions: [
      'Manage users and roles',
      'Manage products and categories',
      'Manage suppliers and warehouses',
      'Manage inventory and movements',
      'Access reports'
    ]
  },

  manager: {
    label: 'Manager',
    description: 'Manage inventory and business operations.',
    badgeClass:
      'bg-blue-50 text-blue-700 ring-blue-600/20',
    iconClass: 'bg-blue-100 text-blue-600',
    permissions: [
      'Manage products and categories',
      'Manage suppliers and warehouses',
      'Manage inventory',
      'Register stock movements and adjustments',
      'Access reports'
    ]
  },

  operator: {
    label: 'Operator',
    description: 'Perform daily inventory operations.',
    badgeClass:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    iconClass: 'bg-emerald-100 text-emerald-600',
    permissions: [
      'View inventory',
      'View movement history',
      'Register stock entries',
      'Register stock exits'
    ]
  }
}

export const getRoleConfig = role => {
  return ROLE_CONFIG[role] || {
    label: role || 'Unknown',
    description: 'Unknown role.',
    badgeClass:
      'bg-slate-100 text-slate-600 ring-slate-500/20',
    iconClass: 'bg-slate-100 text-slate-600',
    permissions: []
  }
}

export const getInitials = fullName => {
  if (typeof fullName !== 'string') {
    return '?'
  }

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')

  return initials || '?'
}

export const getPasswordByteLength = password => {
  return new TextEncoder().encode(password).length
}

export const validatePassword = password => {
  if (typeof password !== 'string' || !password.trim()) {
    return 'Password is required.'
  }

  if (Array.from(password).length < 12) {
    return 'Password must contain at least 12 characters.'
  }

  if (getPasswordByteLength(password) > 72) {
    return 'Password must not exceed 72 bytes.'
  }

  return ''
}

export const validateUserForm = (
  form,
  isEditing = false
) => {
  const errors = {}

  const fullName = form.fullName.trim()
  const email = form.email.trim()

  if (!fullName) {
    errors.fullName = 'Full name is required.'
  } else if (fullName.length > 150) {
    errors.fullName = 'Full name must not exceed 150 characters.'
  }

  if (!email) {
    errors.email = 'Email is required.'
  } else if (
    email.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = 'Enter a valid email address.'
  }

  if (!Object.hasOwn(ROLE_CONFIG, form.role)) {
    errors.role = 'Select a valid role.'
  }

  if (!isEditing) {
    const passwordError = validatePassword(form.password)

    if (passwordError) {
      errors.password = passwordError
    }

    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }
  }

  return errors
}

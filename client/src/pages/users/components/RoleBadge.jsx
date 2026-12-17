
import {
  ShieldCheck,
  BriefcaseBusiness,
  Package,
  Shield
} from 'lucide-react'

import { getRoleConfig } from '../../../utils/user'

const ROLE_ICONS = {
  admin: ShieldCheck,
  manager: BriefcaseBusiness,
  operator: Package
}

const RoleBadge = ({ role }) => {
  const config = getRoleConfig(role)

  const Icon = ROLE_ICONS[role] || Shield

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full
        px-2.5 py-1 text-xs font-medium
        ring-1 ring-inset
        ${config.badgeClass}
      `}
    >
      <Icon size={13} />

      {config.label}
    </span>
  )
}

export default RoleBadge

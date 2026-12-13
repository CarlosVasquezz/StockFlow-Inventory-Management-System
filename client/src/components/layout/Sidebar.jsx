
import { NavLink } from 'react-router-dom'
import { Package, X } from 'lucide-react'

import { navigation } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'

const Sidebar = ({
  collapsed,
  mobileOpen,
  onClose
}) => {
  const { user } = useAuth()

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          bg-slate-900 text-white
          transition-all duration-300
          lg:sticky lg:top-0 lg:h-screen
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
          ${mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-800 px-5">

          <div className="shrink-0 rounded-xl bg-emerald-600 p-2.5">
            <Package size={24} />
          </div>

          <span
            className={`text-xl font-bold ${
              collapsed ? 'lg:hidden' : ''
            }`}
          >
            StockFlow
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="ml-auto text-slate-400 lg:hidden"
          >
            <X size={22} />
          </button>

        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-6"
        >
          {navigation.map((group) => {
            const allowedItems = group.items.filter(
              (item) => item.roles.includes(user?.role)
            )

            if (!allowedItems.length) return null

            return (
              <div key={group.label}>

                <p
                  className={`
                    mb-3 px-3 text-[10px] font-semibold
                    uppercase tracking-wider text-slate-500
                    ${collapsed ? 'lg:hidden' : ''}
                  `}
                >
                  {group.label}
                </p>

                <div className="space-y-1">
                  {allowedItems.map((item) => {
                    const Icon = item.icon

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        title={item.name}
                        aria-label={item.name}
                        onClick={onClose}
                        className={({ isActive }) => `
                          flex items-center gap-3
                          rounded-lg px-3 py-3 text-sm
                          font-medium transition-colors
                          ${collapsed
                            ? 'lg:justify-center'
                            : ''}
                          ${isActive
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                        `}
                      >
                        <Icon
                          size={20}
                          className="shrink-0"
                        />

                        <span
                          className={
                            collapsed ? 'lg:hidden' : ''
                          }
                        >
                          {item.name}
                        </span>

                      </NavLink>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-800 p-4">

          <div className="flex items-center gap-3">
            <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />

            <span
              className={`text-xs text-slate-400 ${
                collapsed ? 'lg:hidden' : ''
              }`}
            >
              StockFlow v1.0
            </span>
          </div>

        </div>
      </aside>
    </>
  )
}

export default Sidebar

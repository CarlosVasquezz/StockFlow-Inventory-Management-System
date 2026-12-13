
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  LogOut,
  ShieldCheck
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { navigationItems } from '../../config/navigation'

const Header = ({
  collapsed,
  onToggleSidebar,
  onOpenMobile
}) => {
  const { user, logout } = useAuth()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const currentPage = navigationItems.find(
    (item) => location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`)
  )

  const initials = user?.fullName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase() || 'U'

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-4">

        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={
            collapsed
              ? 'Expand sidebar'
              : 'Collapse sidebar'
          }
          className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block"
        >
          {collapsed
            ? <PanelLeftOpen size={22} />
            : <PanelLeftClose size={22} />}
        </button>

        <div className="hidden h-6 w-px bg-slate-200 sm:block" />

        <h2 className="truncate text-sm font-semibold text-slate-700 sm:text-base">
          {currentPage?.name || 'Workspace'}
        </h2>

      </div>

      {/* User menu */}
      <div className="relative" ref={menuRef}>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-expanded={menuOpen}
          aria-controls="user-dropdown"
          className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
        >

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
            {initials}
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
              {user?.fullName}
            </p>

            <p className="text-xs capitalize text-slate-500">
              {user?.role}
            </p>
          </div>

          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />

        </button>

        {menuOpen && (
          <div
            id="user-dropdown"
            className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-lg"
          >

            <div className="border-b border-slate-100 p-4">

              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.fullName}
              </p>

              <p className="mt-1 truncate text-xs text-slate-500">
                {user?.email}
              </p>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium capitalize text-emerald-700">
                <ShieldCheck size={14} />
                {user?.role}
              </div>

            </div>

            <div className="p-2">

              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Sign out
              </button>

            </div>

          </div>
        )}

      </div>
    </header>
  )
}

export default Header

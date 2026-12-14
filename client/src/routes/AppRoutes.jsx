
import { createElement } from 'react'
import {
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import LoginPage from '../pages/auth/LoginPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import CategoriesPage from '../pages/categories/CategoriesPage'
import ProductsPage from '../pages/products/ProductsPage'

import ModulePage from '../pages/common/ModulePage'
import ForbiddenPage from '../pages/common/ForbiddenPage'
import NotFoundPage from '../pages/common/NotFoundPage'

import DashboardLayout from '../layouts/DashboardLayout'

import ProtectedRoute from './ProtectedRoute'
import PublicRoute from './PublicRoute'
import RoleRoute from './RoleRoute'
import { navigationItems } from '../config/navigation'
import SuppliersPage from '../pages/suppliers/SuppliersPage'
import WarehousesPage from '../pages/warehouses/WarehousesPage'
import InventoryPage from '../pages/inventory/InventoryPage'
import MovementsPage from '../pages/movements/MovementsPage'

const modulePages = {
  '/categories': CategoriesPage,
  '/products': ProductsPage,
  '/suppliers': SuppliersPage,
  '/warehouses': WarehousesPage,
  '/inventory': InventoryPage,
  '/movements': MovementsPage
}

const AppRoutes = () => {
  return (
    <Routes>

      {/* Root redirect */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public routes */}
      <Route element={<PublicRoute />}>

        <Route
          path="/login"
          element={<LoginPage />}
        />

      </Route>

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>

        <Route element={<DashboardLayout />}>

          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          {/* Module routes */}
          {navigationItems
            .filter((item) => item.path !== '/dashboard')
            .map((item) => (
              <Route
                key={item.path}
                element={
                  <RoleRoute
                    allowedRoles={item.roles}
                  />
                }
              >

                <Route
                  path={item.path}
                  element={
                    modulePages[item.path]
                      ? createElement(modulePages[item.path])
                      : <ModulePage title={item.name} />
                  }
                />

              </Route>
            ))}

          <Route
            path="/403"
            element={<ForbiddenPage />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Route>

      </Route>

    </Routes>
  )
}

export default AppRoutes

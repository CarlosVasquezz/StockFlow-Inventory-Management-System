
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  ArrowLeftRight,
  Truck,
  Warehouse,
  ChartNoAxesCombined,
  Users
} from 'lucide-react'

const ALL_ROLES = ['admin', 'manager', 'operator']
const MANAGEMENT_ROLES = ['admin', 'manager']

export const navigation = [
  {
    label: 'Overview',
    items: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: ALL_ROLES
      }
    ]
  },
  {
    label: 'Inventory management',
    items: [
      {
        name: 'Products',
        path: '/products',
        icon: Package,
        roles: ALL_ROLES
      },
      {
        name: 'Categories',
        path: '/categories',
        icon: Layers,
        roles: MANAGEMENT_ROLES
      },
      {
        name: 'Inventory',
        path: '/inventory',
        icon: Boxes,
        roles: ALL_ROLES
      },
      {
        name: 'Movements',
        path: '/movements',
        icon: ArrowLeftRight,
        roles: ALL_ROLES
      }
    ]
  },
  {
    label: 'Operations',
    items: [
      {
        name: 'Suppliers',
        path: '/suppliers',
        icon: Truck,
        roles: MANAGEMENT_ROLES
      },
      {
        name: 'Warehouses',
        path: '/warehouses',
        icon: Warehouse,
        roles: MANAGEMENT_ROLES
      },
      {
        name: 'Reports',
        path: '/reports',
        icon: ChartNoAxesCombined,
        roles: MANAGEMENT_ROLES
      }
    ]
  },
  {
    label: 'Administration',
    items: [
      {
        name: 'Users',
        path: '/users',
        icon: Users,
        roles: ['admin']
      }
    ]
  }
]

export const navigationItems = navigation.flatMap(
  (group) => group.items
)

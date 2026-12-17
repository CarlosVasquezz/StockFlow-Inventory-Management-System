
// ======================================================
// DASHBOARD CONFIGURATION
// ======================================================

export const DASHBOARD_PERIODS = [
  { value: 7, label: 'Last 7 days' },
  { value: 14, label: 'Last 14 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' }
]

export const DASHBOARD_COLORS = [
  '#059669',
  '#3B82F6',
  '#8B5CF6',
  '#F59E0B',
  '#EC4899',
  '#06B6D4',
  '#6366F1',
  '#64748B'
]

export const MOVEMENT_COLORS = {
  stockIn: '#059669',
  stockOut: '#94A3B8',
  positiveAdjustments: '#3B82F6',
  negativeAdjustments: '#F59E0B'
}

// ======================================================
// NUMBER FORMATTING
// ======================================================

export const toNumber = value => {
  const number = Number(value)

  return Number.isFinite(number)
    ? number
    : 0
}

export const formatNumber = value => {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0
  }).format(toNumber(value))
}

export const formatCompactNumber = value => {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(toNumber(value))
}

export const formatDashboardCurrency = value => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(toNumber(value))
}

export const formatCompactCurrency = value => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(toNumber(value))
}

export const formatSignedNumber = value => {
  const number = toNumber(value)

  return number > 0
    ? `+${formatNumber(number)}`
    : formatNumber(number)
}

// ======================================================
// DATE FORMATTING
// ======================================================

export const formatChartDate = value => {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return '—'
  }

  const date = new Date(
    `${value}T00:00:00Z`
  )

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export const formatDashboardDateTime = value => {
  if (!value) {
    return '—'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/El_Salvador'
  }).format(date)
}

// ======================================================
// CATEGORY CHART DATA
// ======================================================

export const prepareCategoryData = (
  categories = [],
  maxCategories = 7
) => {
  const normalized = categories
    .map(category => ({
      id: category.categoryId,
      name: category.categoryName,
      value: toNumber(category.inventoryValue),
      totalUnits: toNumber(category.totalUnits),
      productCount: toNumber(category.productCount)
    }))
    .filter(category => category.value > 0)
    .sort((a, b) => b.value - a.value)

  const visible = normalized.slice(
    0,
    maxCategories
  )

  const remaining = normalized.slice(
    maxCategories
  )

  if (remaining.length > 0) {
    visible.push({
      id: 'other-categories',
      name: 'Other categories',
      value: remaining.reduce(
        (sum, category) => sum + category.value,
        0
      ),
      totalUnits: remaining.reduce(
        (sum, category) => sum + category.totalUnits,
        0
      ),
      productCount: remaining.reduce(
        (sum, category) => sum + category.productCount,
        0
      )
    })
  }

  const total = visible.reduce(
    (sum, category) => sum + category.value,
    0
  )

  return visible.map((category, index) => ({
    ...category,

    percentage: total > 0
      ? category.value / total * 100
      : 0,

    color: DASHBOARD_COLORS[
      index % DASHBOARD_COLORS.length
    ]
  }))
}

// ======================================================
// WAREHOUSE CHART DATA
// ======================================================

export const prepareWarehouseData = (
  warehouses = []
) => {
  return warehouses.map(warehouse => ({
    id: warehouse.warehouseId,

    name: warehouse.warehouseName,

    value: toNumber(
      warehouse.inventoryValue
    ),

    totalUnits: toNumber(
      warehouse.totalUnits
    ),

    productCount: toNumber(
      warehouse.productCount
    ),

    stockAlerts: toNumber(
      warehouse.stockAlerts
    ),

    isActive: Boolean(
      warehouse.isActive
    )
  }))
}

// ======================================================
// MOVEMENT CHART DATA
// ======================================================

export const prepareMovementData = (
  trends = []
) => {
  return trends.map(item => ({
    date: item.date,

    label: formatChartDate(item.date),

    stockIn: toNumber(item.stockIn),

    stockOut: toNumber(item.stockOut),

    positiveAdjustments: toNumber(
      item.positiveAdjustments
    ),

    negativeAdjustments: toNumber(
      item.negativeAdjustments
    ),

    movementCount: toNumber(
      item.movementCount
    )
  }))
}

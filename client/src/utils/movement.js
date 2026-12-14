export const MAX_STOCK = 2147483647

export const MOVEMENT_TYPES = [
  {
    value: 'IN',
    label: 'Stock in'
  },
  {
    value: 'OUT',
    label: 'Stock out'
  },
  {
    value: 'ADJUSTMENT',
    label: 'Adjustment'
  }
]

export const canAdjustStock = role =>
  ['admin', 'manager'].includes(role)

export const formatQuantity = value =>
  Number(value).toLocaleString('en-US')

export const formatSignedQuantity = value => {
  const quantity = Number(value)

  return `${quantity > 0 ? '+' : ''}${formatQuantity(quantity)}`
}

export const formatMovementDate = value => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}

export const calculateStockPreview = (
  currentStock,
  movementType,
  inputQuantity
) => {
  const invalid = message => ({
    valid: false,
    previousStock: currentStock,
    variation: null,
    newStock: null,
    message
  })

  if (
    !Number.isSafeInteger(currentStock) ||
    currentStock < 0 ||
    currentStock > MAX_STOCK
  ) {
    return invalid('Invalid current stock')
  }

  if (!/^\d+$/.test(String(inputQuantity))) {
    return invalid('Enter a valid integer quantity')
  }

  const quantity = Number(inputQuantity)

  if (
    !Number.isSafeInteger(quantity) ||
    quantity > MAX_STOCK
  ) {
    return invalid('Quantity exceeds the allowed range')
  }

  let newStock

  switch (movementType) {
    case 'IN':
      newStock = currentStock + quantity
      break

    case 'OUT':
      newStock = currentStock - quantity
      break

    case 'ADJUSTMENT':
      newStock = quantity
      break

    default:
      return invalid('Invalid movement type')
  }

  if (newStock < 0) {
    return invalid('Insufficient stock')
  }

  if (newStock > MAX_STOCK) {
    return invalid('Maximum stock exceeded')
  }

  const variation = newStock - currentStock

  if (variation === 0) {
    return invalid('Movement does not change stock')
  }

  return {
    valid: true,
    previousStock: currentStock,
    variation,
    newStock,
    message: ''
  }
}
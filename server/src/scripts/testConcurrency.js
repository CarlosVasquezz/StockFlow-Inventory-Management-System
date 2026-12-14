
import '../config/database.js'

const baseUrl =
  process.env.TEST_API_URL ||
  'http://localhost:3000/api'

const token = process.env.TEST_TOKEN

const inventoryId = Number(
  process.env.TEST_INVENTORY_ID
)

const quantity = Number(
  process.env.TEST_QUANTITY
)

const run = async () => {
  if (
    !token ||
    !Number.isSafeInteger(inventoryId) ||
    inventoryId <= 0 ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      'Configure TEST_TOKEN, TEST_INVENTORY_ID and TEST_QUANTITY'
    )
  }

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const inventoryUrl =
    `${baseUrl}/inventory/${inventoryId}`

  const getStock = async () => {
    const response = await fetch(
      inventoryUrl,
      { headers }
    )

    if (!response.ok) {
      throw new Error(
        `Unable to read inventory: ${response.status}`
      )
    }

    const body = await response.json()

    return Number(body.data.quantity)
  }

  const previousStock = await getStock()

  if (
    !Number.isSafeInteger(previousStock) ||
    previousStock < quantity ||
    previousStock >= quantity * 2
  ) {
    throw new Error(
      'Stock must allow one withdrawal, but not both'
    )
  }

  const reference = `CONCURRENCY-${Date.now()}`

  const registerMovement = async suffix => {
    const response = await fetch(
      `${baseUrl}/movements`,
      {
        method: 'POST',

        headers,

        body: JSON.stringify({
          inventoryId,
          movementType: 'OUT',
          quantity,
          reference: `${reference}-${suffix}`,
          notes: 'Concurrency integration test'
        })
      }
    )

    return {
      request: suffix,
      status: response.status,
      body: await response.json()
    }
  }

  console.log('Previous stock:', previousStock)

  const results = await Promise.all([
    registerMovement('A'),
    registerMovement('B')
  ])

  console.table(
    results.map(result => ({
      request: result.request,
      status: result.status,
      message: result.body.message
    }))
  )

  const finalStock = await getStock()

  const successful = results.filter(
    result => result.status === 201
  )

  const rejected = results.filter(
    result => result.status === 409
  )

  const expectedStock =
    previousStock - quantity

  const passed =
    successful.length === 1 &&
    rejected.length === 1 &&
    finalStock === expectedStock

  console.log('Final stock:', finalStock)
  console.log('Expected stock:', expectedStock)
  console.log('Reference:', reference)

  if (!passed) {
    throw new Error(
      'Concurrency test failed'
    )
  }

  console.log('Concurrency test passed')
}

run().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})

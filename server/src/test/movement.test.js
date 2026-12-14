
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  calculateMovement
} from '../services/movement.service.js'

test('IN increases stock', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'IN',
    quantity: 5
  })

  assert.deepEqual(result, {
    previousStock: 10,
    newStock: 15,
    quantity: 5
  })
})

test('OUT decreases stock', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'OUT',
    quantity: 4
  })

  assert.deepEqual(result, {
    previousStock: 10,
    newStock: 6,
    quantity: -4
  })
})

test('OUT allows exact available stock', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'OUT',
    quantity: 10
  })

  assert.equal(result.newStock, 0)
})

test('OUT rejects insufficient stock', () => {
  assert.throws(
    () => calculateMovement({
      previousStock: 10,
      movementType: 'OUT',
      quantity: 11
    }),
    error => error.statusCode === 409
  )
})

test('ADJUSTMENT supports positive variation', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'ADJUSTMENT',
    quantity: 15
  })

  assert.equal(result.quantity, 5)
  assert.equal(result.newStock, 15)
})

test('ADJUSTMENT supports negative variation', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'ADJUSTMENT',
    quantity: 7
  })

  assert.equal(result.quantity, -3)
  assert.equal(result.newStock, 7)
})

test('ADJUSTMENT allows zero stock', () => {
  const result = calculateMovement({
    previousStock: 10,
    movementType: 'ADJUSTMENT',
    quantity: 0
  })

  assert.equal(result.quantity, -10)
  assert.equal(result.newStock, 0)
})

test('Movement without variation is rejected', () => {
  assert.throws(
    () => calculateMovement({
      previousStock: 10,
      movementType: 'ADJUSTMENT',
      quantity: 10
    }),
    error => error.statusCode === 400
  )
})

test('Stock cannot exceed signed INT maximum', () => {
  assert.throws(
    () => calculateMovement({
      previousStock: 2147483647,
      movementType: 'IN',
      quantity: 1
    }),
    error => error.statusCode === 409
  )
})

test('Invalid movement type is rejected', () => {
  assert.throws(
    () => calculateMovement({
      previousStock: 10,
      movementType: 'INVALID',
      quantity: 5
    }),
    error => error.statusCode === 400
  )
})

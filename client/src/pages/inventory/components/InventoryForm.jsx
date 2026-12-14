
import { useEffect, useState } from 'react'

import {
  Package,
  Search,
  Info,
  LoaderCircle
} from 'lucide-react'

import Button from '../../../components/common/Button'

import { useDebounce } from '../../../hooks/useDebounce'

import {
  searchInventoryProducts,
  getInventoryWarehouseOptions
} from '../../../services/inventory.service'

import {
  formatCurrency
} from '../../../utils/formatters'

import {
  getErrorMessage
} from '../../../utils/getErrorMessage'

const inputClass = `
  w-full rounded-lg border border-slate-200
  bg-white px-3 py-2.5 text-sm
  outline-none focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-100
  disabled:bg-slate-50
`

const InventoryForm = ({
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 350)

  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])

  const [selectedProduct, setSelectedProduct] =
    useState(null)

  const [warehouseId, setWarehouseId] = useState('')
  const [minimumStock, setMinimumStock] = useState('5')

  const [productsLoading, setProductsLoading] =
    useState(true)

  const [warehousesLoading, setWarehousesLoading] =
    useState(true)

  const [productError, setProductError] = useState('')
  const [warehouseError, setWarehouseError] = useState('')
  const [errors, setErrors] = useState({})

  const [productRefresh, setProductRefresh] = useState(0)
  const [warehouseRefresh, setWarehouseRefresh] = useState(0)

  // Search products

  useEffect(() => {
    const controller = new AbortController()

    const loadProducts = async () => {
      setProductsLoading(true)
      setProductError('')

      try {
        const data = await searchInventoryProducts(
          debouncedSearch.trim(),
          controller.signal
        )

        if (!controller.signal.aborted) {
          setProducts(data)
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) return

        setProductError(
          getErrorMessage(error, 'Unable to load products')
        )
      } finally {
        if (!controller.signal.aborted) {
          setProductsLoading(false)
        }
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [debouncedSearch, productRefresh])

  // Load warehouses

  useEffect(() => {
    const controller = new AbortController()

    const loadWarehouses = async () => {
      setWarehousesLoading(true)
      setWarehouseError('')

      try {
        const data =
          await getInventoryWarehouseOptions(
            controller.signal
          )

        if (!controller.signal.aborted) {
          setWarehouses(data)
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) return

        setWarehouseError(
          getErrorMessage(error, 'Unable to load warehouses')
        )
      } finally {
        if (!controller.signal.aborted) {
          setWarehousesLoading(false)
        }
      }
    }

    loadWarehouses()

    return () => controller.abort()
  }, [warehouseRefresh])

  // Validate form

  const validate = () => {
    const nextErrors = {}

    if (!selectedProduct) {
      nextErrors.product = 'Select a product'
    }

    if (
      !warehouseId ||
      !warehouses.some(
        warehouse =>
          String(warehouse.id) === warehouseId
      )
    ) {
      nextErrors.warehouse = 'Select a warehouse'
    }

    if (
      !/^\d+$/.test(minimumStock) ||
      Number(minimumStock) > 2147483647
    ) {
      nextErrors.minimumStock =
        'Enter a valid non-negative integer'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async event => {
    event.preventDefault()

    if (loading || !validate()) return

    await onSubmit({
      productId: selectedProduct.id,
      warehouseId: Number(warehouseId),
      minimumStock: Number(minimumStock)
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {serverError && (
        <div className="
          rounded-lg border border-red-200
          bg-red-50 p-3 text-sm text-red-700
        ">
          {serverError}
        </div>
      )}

      {/* Product search */}

      <div className="space-y-2">
        <label
          htmlFor="inventory-product-search"
          className="text-sm font-medium text-slate-700"
        >
          Product *
        </label>

        <div className="relative">
          <Search
            size={17}
            className="
              absolute left-3 top-3
              text-slate-400
            "
          />

          <input
            id="inventory-product-search"
            type="search"
            value={search}
            maxLength={100}
            disabled={loading}
            onChange={event =>
              setSearch(event.target.value)
            }
            placeholder="Search name, SKU or barcode..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <div className="
          max-h-48 overflow-y-auto rounded-lg
          border border-slate-200
        ">
          {productsLoading ||
          search !== debouncedSearch ? (
            <div className="
              flex items-center justify-center
              gap-2 p-4 text-sm text-slate-500
            ">
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Loading products...
            </div>
          ) : productError ? (
            <div className="space-y-2 p-3">
              <p className="text-sm text-red-600">
                {productError}
              </p>

              <Button
                variant="secondary"
                disabled={loading}
                onClick={() =>
                  setProductRefresh(value => value + 1)
                }
              >
                Try again
              </Button>
            </div>
          ) : products.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">
              No active products found.
            </p>
          ) : (
            products.map(product => (
              <button
                key={product.id}
                type="button"
                disabled={loading}
                aria-pressed={
                  selectedProduct?.id === product.id
                }
                onClick={() => {
                  setSelectedProduct(product)

                  setErrors(previous => ({
                    ...previous,
                    product: ''
                  }))
                }}
                className={`
                  flex w-full items-center gap-3
                  border-b border-slate-100
                  p-3 text-left last:border-0
                  hover:bg-slate-50
                  ${
                    selectedProduct?.id === product.id
                      ? 'bg-emerald-50'
                      : ''
                  }
                `}
              >
                <Package
                  size={20}
                  className="shrink-0 text-slate-400"
                />

                <div className="min-w-0 flex-1">
                  <p className="
                    truncate text-sm font-medium
                    text-slate-800
                  ">
                    {product.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {product.sku}
                  </p>
                </div>

                <span className="text-xs text-slate-600">
                  {formatCurrency(product.costPrice)}
                </span>
              </button>
            ))
          )}
        </div>

        {errors.product && (
          <p className="text-xs text-red-600">
            {errors.product}
          </p>
        )}
      </div>

      {/* Selected product */}

      {selectedProduct && (
        <div className="
          rounded-lg border border-emerald-200
          bg-emerald-50 p-3
        ">
          <p className="text-xs text-emerald-700">
            Selected product
          </p>

          <p className="font-medium text-slate-800">
            {selectedProduct.name}
          </p>

          <p className="text-xs text-slate-500">
            {selectedProduct.sku}
            {' · '}
            {selectedProduct.categoryName}
          </p>

          <p className="mt-2 text-sm text-slate-700">
            Cost price:{' '}
            {formatCurrency(selectedProduct.costPrice)}
          </p>
        </div>
      )}

      {/* Warehouse */}

      <div className="space-y-2">
        <label
          htmlFor="inventory-warehouse"
          className="text-sm font-medium text-slate-700"
        >
          Warehouse *
        </label>

        <select
          id="inventory-warehouse"
          value={warehouseId}
          disabled={
            loading ||
            warehousesLoading ||
            Boolean(warehouseError)
          }
          onChange={event => {
            setWarehouseId(event.target.value)

            setErrors(previous => ({
              ...previous,
              warehouse: ''
            }))
          }}
          className={inputClass}
        >
          <option value="">
            {warehousesLoading
              ? 'Loading warehouses...'
              : 'Select a warehouse'}
          </option>

          {warehouses.map(warehouse => (
            <option
              key={warehouse.id}
              value={warehouse.id}
            >
              {warehouse.name}
            </option>
          ))}
        </select>

        {warehouseError && (
          <div className="space-y-2">
            <p className="text-xs text-red-600">
              {warehouseError}
            </p>

            <Button
              variant="secondary"
              disabled={loading}
              onClick={() =>
                setWarehouseRefresh(value => value + 1)
              }
            >
              Try again
            </Button>
          </div>
        )}

        {!warehousesLoading &&
          !warehouseError &&
          warehouses.length === 0 && (
            <p className="text-xs text-amber-700">
              No active warehouses available.
            </p>
          )}

        {errors.warehouse && (
          <p className="text-xs text-red-600">
            {errors.warehouse}
          </p>
        )}
      </div>

      {/* Minimum stock */}

      <div className="space-y-2">
        <label
          htmlFor="inventory-minimum"
          className="text-sm font-medium text-slate-700"
        >
          Minimum stock *
        </label>

        <input
          id="inventory-minimum"
          type="number"
          min="0"
          max="2147483647"
          step="1"
          value={minimumStock}
          disabled={loading}
          onChange={event => {
            setMinimumStock(event.target.value)

            setErrors(previous => ({
              ...previous,
              minimumStock: ''
            }))
          }}
          className={inputClass}
        />

        <p className="text-xs text-slate-500">
          Stock at or below this level will trigger
          a low stock indicator.
        </p>

        {errors.minimumStock && (
          <p className="text-xs text-red-600">
            {errors.minimumStock}
          </p>
        )}
      </div>

      {/* Initial stock notice */}

      <div className="
        flex items-start gap-3 rounded-lg
        bg-blue-50 p-3
      ">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <div>
          <p className="text-sm font-medium text-blue-800">
            Initial stock: 0 units
          </p>

          <p className="mt-1 text-xs text-blue-700">
            Stock quantities can only be modified
            through stock movements.
          </p>
        </div>
      </div>

      {/* Actions */}

      <div className="
        flex justify-end gap-3
        border-t border-slate-100 pt-4
      ">
        <Button
          variant="secondary"
          disabled={loading}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={loading}
          disabled={
            warehousesLoading ||
            Boolean(warehouseError) ||
            warehouses.length === 0
          }
        >
          Register inventory
        </Button>
      </div>
    </form>
  )
}

export default InventoryForm

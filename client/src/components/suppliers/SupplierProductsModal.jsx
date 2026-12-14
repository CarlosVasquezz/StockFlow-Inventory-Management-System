import { useState, useCallback } from "react";

import {
  Link2,
  Unlink,
  Pencil,
  Search,
  Package,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import Modal from "../common/Modal";
import api from "../../services/api";
import useApiQuery from "../../hooks/useApiQuery";

import * as SupplierService from "../../services/supplier.service";

import { useDebounce } from "../../hooks/useDebounce";

const currency = (value) => {
  if (value == null) return "Not set";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value));
};

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  "An unexpected error occurred";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100";

const SupplierProductsModal = ({ supplier, onClose, onChanged }) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [price, setPrice] = useState("");
  const [unknownPrice, setUnknownPrice] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);
  const debouncedProductSearch = useDebounce(productSearch, 350);

  const loadAssociations = useCallback(
    (signal) =>
      SupplierService.getSupplierProducts(
        supplier.id,
        {
          page,
          limit: 5,
          search: debouncedSearch,
        },
        signal,
      ),
    [supplier.id, page, debouncedSearch],
  );

  const loadProducts = useCallback(
    async (signal) => {
      const response = await api.get("/products", {
        params: {
          page: productPage,
          limit: 10,
          status: "active",
          search: debouncedProductSearch,
        },
        signal,
      });

      return response.data.data;
    },
    [debouncedProductSearch, productPage],
  );

  const associations = useApiQuery(loadAssociations);

  const productQuery = useApiQuery(loadProducts, supplier.isActive && !editing);

  const currentSupplier = associations.data?.supplier || supplier;

  const products = associations.data?.products ?? [];

  const pagination = associations.data?.pagination;

  const availableProducts = productQuery.data?.products ?? [];

  const productPagination = productQuery.data?.pagination;

  const resetForm = () => {
    setEditing(null);
    setSelectedProduct(null);
    setPrice("");
    setUnknownPrice(false);
  };

  const refresh = () => {
    associations.refetch();
    onChanged?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || !currentSupplier.isActive) {
      return;
    }

    if (!selectedProduct) {
      toast.error("Select a product");
      return;
    }

    if (!unknownPrice && !/^\d{1,10}(\.\d{1,2})?$/.test(price.trim())) {
      toast.error("Enter a valid supplier price");
      return;
    }

    const supplierPrice = unknownPrice ? null : price.trim();

    setSubmitting(true);

    try {
      if (editing) {
        await SupplierService.updateSupplierProductPrice(
          supplier.id,
          editing.productId,
          supplierPrice,
        );

        toast.success("Supplier price updated");
      } else {
        await SupplierService.associateProduct(supplier.id, {
          productId: selectedProduct.id,
          supplierPrice,
        });

        toast.success("Product associated successfully");
        setPage(1);
      }

      resetForm();
      refresh();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditing(product);

    setSelectedProduct({
      id: product.productId,
      name: product.productName,
      costPrice: product.costPrice,
    });

    setUnknownPrice(product.supplierPrice === null);

    setPrice(
      product.supplierPrice === null ? "" : String(product.supplierPrice),
    );
  };

  const handleRemove = async () => {
    if (!removing || submitting) return;

    setSubmitting(true);

    try {
      await SupplierService.removeSupplierProduct(
        supplier.id,
        removing.productId,
      );

      if (editing?.productId === removing.productId) {
        resetForm();
      }

      if (products.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      setRemoving(null);

      toast.success("Product association removed");

      refresh();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const referenceCost = Number(selectedProduct?.costPrice);

  const difference =
    selectedProduct &&
    !unknownPrice &&
    /^\d{1,10}(\.\d{1,2})?$/.test(price) &&
    referenceCost > 0
      ? ((Number(price) - referenceCost) / referenceCost) * 100
      : null;

  return (
    <Modal
      open
      busy={submitting}
      title="Associated products"
      onClose={() => {
        if (!submitting) onClose();
      }}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">
              {currentSupplier.name}
            </h3>

            <p className="text-sm text-slate-500">
              Manage products and purchasing prices.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
            {currentSupplier.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        {!currentSupplier.isActive ? (
          <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle size={18} className="shrink-0" />
            This supplier is inactive. New associations and price changes are
            disabled.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <h4 className="flex items-center gap-2 font-semibold text-slate-700">
              <Link2 size={18} />

              {editing ? "Update supplier price" : "Associate product"}
            </h4>

            {!editing && (
              <div className="space-y-2">
                <label
                  htmlFor="product-search"
                  className="block text-sm font-medium"
                >
                  Search available products
                </label>

                <input
                  id="product-search"
                  value={productSearch}
                  onChange={(event) => {
                    setProductSearch(event.target.value);
                    setProductPage(1);
                  }}
                  disabled={submitting}
                  placeholder="Search by name, SKU or barcode"
                  className={inputClass}
                />

                {productQuery.error && (
                  <div className="text-sm text-red-600">
                    Unable to load products.
                    <button
                      type="button"
                      onClick={productQuery.refetch}
                      className="ml-2 underline"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <select
                  aria-label="Select product"
                  value={selectedProduct?.id ? String(selectedProduct.id) : ""}
                  disabled={
                    submitting ||
                    productQuery.loading ||
                    Boolean(productQuery.error)
                  }
                  onChange={(event) => {
                    const product = availableProducts.find(
                      (item) => String(item.id) === event.target.value,
                    );

                    setSelectedProduct(product || null);
                  }}
                  className={inputClass}
                >
                  <option value="">
                    {productQuery.loading
                      ? "Loading products..."
                      : "Select a product"}
                  </option>

                  {selectedProduct &&
                    !availableProducts.some(
                      (item) => item.id === selectedProduct.id,
                    ) && (
                      <option value={selectedProduct.id}>
                        {selectedProduct.name}
                      </option>
                    )}

                  {availableProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.sku} — {product.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
                  <button
                    type="button"
                    disabled={
                      productPage <= 1 || productQuery.loading || submitting
                    }
                    onClick={() => setProductPage((previous) => previous - 1)}
                    className="rounded border p-1 disabled:opacity-30"
                    aria-label="Previous product page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  Page {productPage} of{" "}
                  {Math.max(1, productPagination?.totalPages ?? 1)}
                  <button
                    type="button"
                    disabled={
                      productQuery.loading ||
                      submitting ||
                      productPage >= (productPagination?.totalPages ?? 1)
                    }
                    onClick={() => setProductPage((previous) => previous + 1)}
                    className="rounded border p-1 disabled:opacity-30"
                    aria-label="Next product page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {editing && (
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium">
                {editing.sku} — {editing.productName}
              </div>
            )}

            <div>
              <label
                htmlFor="supplier-price"
                className="mb-2 block text-sm font-medium"
              >
                Supplier price ($)
              </label>

              <input
                id="supplier-price"
                type="text"
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                disabled={unknownPrice || submitting}
                placeholder="0.00"
                className={inputClass}
              />

              <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={unknownPrice}
                  disabled={submitting}
                  onChange={(event) => setUnknownPrice(event.target.checked)}
                  className="accent-emerald-600"
                />
                Price not defined
              </label>
            </div>

            {selectedProduct && (
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  Reference cost: {currency(selectedProduct.costPrice)}
                </span>

                {difference !== null && (
                  <span
                    className={
                      difference > 0
                        ? "font-medium text-amber-600"
                        : "font-medium text-emerald-600"
                    }
                  >
                    {difference > 0 ? "+" : ""}
                    {difference.toFixed(2)}% vs. reference
                  </span>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2">
              {editing && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={resetForm}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={submitting || !selectedProduct}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Link2 size={16} />
                )}

                {editing ? "Update price" : "Associate product"}
              </button>
            </div>
          </form>
        )}

        <div className="relative">
          <Search size={17} className="absolute left-3 top-3 text-slate-400" />

          <input
            aria-label="Search associated products"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search associated products..."
            className={`${inputClass} pl-10`}
          />
        </div>

        {associations.loading ? (
          <div className="flex justify-center py-10">
            <LoaderCircle className="animate-spin text-emerald-600" />
          </div>
        ) : associations.error ? (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {getError(associations.error)}

            <button
              type="button"
              onClick={associations.refetch}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="py-10 text-center">
            <Package size={32} className="mx-auto mb-3 text-slate-300" />

            <p className="text-sm text-slate-500">
              No associated products found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Reference cost</th>
                  <th className="p-3">Supplier price</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.productId}>
                    <td className="min-w-36 p-3">
                      <p className="font-medium text-slate-800">
                        {product.productName}
                      </p>

                      <p className="text-xs text-slate-500">{product.sku}</p>

                      {!product.productIsActive && (
                        <span className="text-xs text-amber-600">
                          Inactive product
                        </span>
                      )}
                    </td>

                    <td className="p-3">{currency(product.costPrice)}</td>

                    <td className="p-3 font-medium text-emerald-700">
                      {currency(product.supplierPrice)}
                    </td>

                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Edit price"
                          aria-label={`Edit price for ${product.productName}`}
                          disabled={
                            submitting ||
                            !currentSupplier.isActive ||
                            !product.productIsActive
                          }
                          onClick={() => handleEdit(product)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 disabled:opacity-30"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Remove association"
                          aria-label={`Remove ${product.productName}`}
                          disabled={submitting}
                          onClick={() => setRemoving(product)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Unlink size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && (
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{pagination.total} associated products</span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || associations.loading}
                onClick={() => setPage((previous) => previous - 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              {page} / {Math.max(1, pagination.totalPages)}
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pagination.totalPages || associations.loading}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {removing && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <h4 className="font-semibold text-red-800">
              Remove product association?
            </h4>

            <p className="text-sm text-red-700">
              Remove {removing.productName} from {currentSupplier.name}? The
              product itself will not be deleted.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setRemoving(null)}
                className="rounded-lg border bg-white px-3 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleRemove}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {submitting ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default SupplierProductsModal;

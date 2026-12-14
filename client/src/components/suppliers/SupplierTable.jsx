
import {
  Building2,
  Package,
  Pencil,
  Archive,
  RotateCcw,
  Mail,
  Phone
} from 'lucide-react'

const SupplierTable = ({
  suppliers = [],
  onEdit,
  onStatusChange,
  onManageProducts
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y border-slate-200 bg-slate-50">
          <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-5 py-4">Supplier</th>
            <th className="px-5 py-4">Contact</th>
            <th className="px-5 py-4">Products</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {suppliers.map((supplier) => (
            <tr
              key={supplier.id}
              className="transition-colors hover:bg-slate-50"
            >
              <td className="px-5 py-4">
                <div className="flex min-w-48 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Building2 size={21} />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      {supplier.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {supplier.contactName || 'No contact person'}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="min-w-40 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    {supplier.email || 'Not provided'}
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone size={14} />
                    {supplier.phone || 'Not provided'}
                  </div>
                </div>
              </td>

              <td className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => onManageProducts(supplier)}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Package size={15} />

                  {supplier.productCount ?? 0}

                  products
                </button>
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                    supplier.isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />

                  {supplier.isActive
                    ? 'Active'
                    : 'Inactive'}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    title="Manage products"
                    aria-label={`Manage products for ${supplier.name}`}
                    onClick={() => onManageProducts(supplier)}
                    className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                  >
                    <Package size={17} />
                  </button>

                  <button
                    type="button"
                    title="Edit supplier"
                    aria-label={`Edit ${supplier.name}`}
                    onClick={() => onEdit(supplier)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title={
                      supplier.isActive
                        ? 'Deactivate supplier'
                        : 'Reactivate supplier'
                    }
                    aria-label={
                      supplier.isActive
                        ? `Deactivate ${supplier.name}`
                        : `Reactivate ${supplier.name}`
                    }
                    onClick={() => onStatusChange(supplier)}
                    className={`rounded-lg p-2 ${
                      supplier.isActive
                        ? 'text-slate-500 hover:bg-red-50 hover:text-red-600'
                        : 'text-emerald-600 hover:bg-emerald-50'
                    }`}
                  >
                    {supplier.isActive
                      ? <Archive size={17} />
                      : <RotateCcw size={17} />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default SupplierTable

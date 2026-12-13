import { Construction } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'

const ModulePage = ({ title }) => {
  return (
    <div>

      <PageHeader
        title={title}
        description={`Manage your ${title.toLowerCase()} in StockFlow.`}
      />

      <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">

        <div className="rounded-2xl bg-emerald-50 p-5">
          <Construction
            size={36}
            className="text-emerald-600"
          />
        </div>

        <h2 className="mt-6 text-xl font-semibold text-slate-900">
          Module under development
        </h2>

        <p className="mt-2 max-w-sm text-sm text-slate-500">
          The {title.toLowerCase()} module will be
          available in a future development stage.
        </p>

      </div>

    </div>
  )
}

export default ModulePage
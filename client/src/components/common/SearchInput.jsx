import { Search, X } from 'lucide-react'

const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search...'
}) => {
  return (
    <div className="relative w-full sm:max-w-sm">

      <Search
        size={18}
        className="
          pointer-events-none absolute left-3
          top-1/2 -translate-y-1/2 text-slate-400
        "
      />

      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        maxLength={100}
        className="
          w-full rounded-lg border border-slate-300
          bg-white py-2.5 pl-10 pr-10 text-sm
          outline-none focus:border-emerald-500
          focus:ring-2 focus:ring-emerald-100
          [&::-webkit-search-cancel-button]:hidden
        "
      />

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="
            absolute right-3 top-1/2
            -translate-y-1/2 text-slate-400
            hover:text-slate-600
          "
        >
          <X size={16} />
        </button>
      )}

    </div>
  )
}

export default SearchInput
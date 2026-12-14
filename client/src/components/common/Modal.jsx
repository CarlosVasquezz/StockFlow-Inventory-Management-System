
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

const Modal = ({
  open,
  onClose,
  title,
  description,
  children,
  busy = false
}) => {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()

        if (!busy) onClose()
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !busy
        ) {
          onClose()
        }
      }}
      className="
        fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)]
        max-w-lg overflow-y-auto
        rounded-2xl border border-slate-200
        bg-white p-0 shadow-xl
        backdrop:bg-slate-950/50
      "
    >
      <div className="p-6">

        <div className="mb-6 flex items-start justify-between gap-4">

          <div>
            <h2
              id={titleId}
              className="text-xl font-bold text-slate-900"
            >
              {title}
            </h2>

            {description && (
              <p className="mt-2 text-sm text-slate-500">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className="
              rounded-lg p-2 text-slate-400
              hover:bg-slate-100
              disabled:opacity-50
            "
          >
            <X size={20} />
          </button>

        </div>

        {children}

      </div>
    </dialog>
  )
}

export default Modal

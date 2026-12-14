import { TriangleAlert } from 'lucide-react'

import Modal from './Modal'
import Button from './Button'

const ConfirmDialog = ({
  open,
  title,
  description,
  confirmText = 'Confirm',
  variant = 'danger',
  loading = false,
  onClose,
  onConfirm
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      busy={loading}
    >
      <div className="flex items-start gap-4">

        <div className="rounded-full bg-amber-50 p-3">
          <TriangleAlert
            size={24}
            className="text-amber-600"
          />
        </div>

        <p className="pt-2 text-sm leading-relaxed text-slate-600">
          {description}
        </p>

      </div>

      <div className="mt-8 flex justify-end gap-3">

        <Button
          variant="secondary"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant={variant}
          loading={loading}
          onClick={onConfirm}
        >
          {confirmText}
        </Button>

      </div>
    </Modal>
  )
}

export default ConfirmDialog
import { useEffect, useState } from 'react'
import { Modal, Button, Input } from '@/components/ui'

interface EditCollegeModalProps {
  isOpen: boolean
  onClose: () => void
  initialName: string
  initialStatus: 'Active' | 'Inactive'
  onSubmit?: (collegeName: string, status: 'Active' | 'Inactive') => void
}

export function EditCollegeModal({
  isOpen,
  onClose,
  initialName,
  initialStatus,
  onSubmit,
}: EditCollegeModalProps) {
  const [collegeName, setCollegeName] = useState(initialName)
  const [status, setStatus] = useState<'Active' | 'Inactive'>(initialStatus)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setCollegeName(initialName)
      setStatus(initialStatus)
      setError(null)
    }
  }, [isOpen, initialName, initialStatus])

  const handleClose = () => {
    setError(null)
    onClose()
  }

  const handleSubmit = () => {
    const trimmed = collegeName.trim()
    if (!trimmed) {
      setError('College name is required.')
      return
    }
    onSubmit?.(trimmed, status)
    handleClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit College"
      titleCenter
      size="md"
      hideHeaderBorder
      hideFooterBorder
      headerClassName="px-4 py-3 sm:px-5 sm:py-4"
      footerClassName="px-4 py-3 sm:px-5 sm:py-4"
      footer={
        <div className="flex w-full justify-center">
          <Button
            className="min-w-[140px] rounded-[12px] border-0 px-6 py-3 text-base font-semibold shadow-none"
            onClick={handleSubmit}
          >
            Save Changes
          </Button>
        </div>
      }
    >
      <form
        className="-mx-4 space-y-4 bg-rectangle px-4 pb-4 pt-4 sm:-mx-5 sm:space-y-5 sm:px-5 sm:pb-5 sm:pt-5"
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-primary">
            College Name
          </label>
          <Input
            placeholder="Enter college name"
            value={collegeName}
            onChange={(e) => {
              setCollegeName(e.target.value)
              setError(null)
            }}
            className="w-full rounded-xl border-border py-3"
          />
          {error && (
            <p className="text-xs text-red-500">
              {error}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-primary">
            Status
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStatus('Active')}
              className={`flex-1 rounded-full border px-3 py-2 text-sm font-medium ${
                status === 'Active'
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-border bg-white text-text-secondary hover:bg-rectangle'
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setStatus('Inactive')}
              className={`flex-1 rounded-full border px-3 py-2 text-sm font-medium ${
                status === 'Inactive'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-border bg-white text-text-secondary hover:bg-rectangle'
              }`}
            >
              Inactive
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}


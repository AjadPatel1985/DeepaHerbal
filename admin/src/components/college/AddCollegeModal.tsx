import { useState } from 'react'
import { Modal, Button, Input } from '@/components/ui'

interface AddCollegeModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit?: (collegeName: string) => void
}

export function AddCollegeModal({ isOpen, onClose, onSubmit }: AddCollegeModalProps) {
  const [collegeName, setCollegeName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    setCollegeName('')
    setError(null)
    onClose()
  }

  const handleSubmit = () => {
    const trimmed = collegeName.trim()
    if (!trimmed) {
      setError('College name is required.')
      return
    }
    onSubmit?.(trimmed)
    handleClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add College"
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
            Add College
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
      </form>
    </Modal>
  )
}


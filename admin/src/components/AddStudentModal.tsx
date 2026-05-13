import { useState } from 'react'
import { Modal, Button, Input, Textarea } from '@/components/ui'

export interface AddStudentFormValues {
  name: string
  email: string
  mobile: string
  address: string
  password: string
  confirmPassword: string
  /** Optional registration fee amount. */
  registrationFees: string
}

const initialFormState: AddStudentFormValues = {
  name: '',
  email: '',
  mobile: '',
  address: '',
  password: '',
  confirmPassword: '',
  registrationFees: '',
}

interface AddStudentModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit?: (values: AddStudentFormValues) => void
}

export function AddStudentModal({ isOpen, onClose, onSubmit }: AddStudentModalProps) {
  const [form, setForm] = useState<AddStudentFormValues>(initialFormState)

  const handleClose = () => {
    setForm(initialFormState)
    onClose()
  }

  const handleSubmit = () => {
    onSubmit?.(form)
    handleClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Student"
      titleCenter
      size="lg"
      hideHeaderBorder
      hideFooterBorder
      headerClassName="px-3 py-3 sm:px-4 sm:py-4"
      footerClassName="px-3 py-3 sm:px-4 sm:py-4"
      footer={
        <div className="flex w-full justify-center">
          <Button
            className="min-w-[140px] rounded-[12px] border-0 px-6 py-3 text-base font-semibold shadow-none"
            onClick={handleSubmit}
          >
            Add Student
          </Button>
        </div>
      }
    >
      <form
        className="-mx-4 space-y-4 bg-rectangle px-4 pb-4 pt-4 sm:-mx-5 sm:space-y-5 sm:px-5 sm:pb-5 sm:pt-5 lg:-mx-6 lg:px-6 lg:pb-6 lg:pt-5"
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-primary">Name</label>
            <Input
              placeholder="Enter name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border-border py-3"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-primary">Mobile</label>
            <Input
              placeholder="+91 99999 99999"
              value={form.mobile}
              onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
              className="w-full rounded-xl border-border py-3"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-primary">Email</label>
          <Input
            type="email"
            placeholder="student@theupthrust.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full rounded-xl border-border py-3"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-primary">Password</label>
            <Input
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full rounded-xl border-border py-3"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-primary">Confirm Password</label>
            <Input
              type="password"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              className="w-full rounded-xl border-border py-3"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-primary">Address</label>
          <Textarea
            placeholder="Enter address"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="min-h-[72px]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-primary">
            Registration fees <span className="font-normal text-text-secondary">(optional)</span>
          </label>
          <Input
            type="number"
            min={0}
            step="0.01"
            placeholder="e.g. 5000"
            value={form.registrationFees}
            onChange={(e) => setForm((f) => ({ ...f, registrationFees: e.target.value }))}
            className="w-full rounded-xl border-border py-3"
          />
        </div>
      </form>
    </Modal>
  )
}


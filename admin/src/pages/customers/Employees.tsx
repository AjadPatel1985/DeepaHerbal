import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ArrowUpRight, PencilLine, Trash2 } from 'lucide-react'
import profileImg from '@/assets/employee-profile.png'
import filterIcon from '@/assets/filter-icon.png'
import addIcon from '@/assets/add-icon.png'
import { toast } from 'react-toastify'
import { BASE_URL_IMAGE } from '@/constants/api'
import { getUsersListExceptStudents, hasPermission, type UserExceptStudents } from '@/services/authService'
import { Modal } from '@/components/ui'
import { deleteEmployee } from '@/services/courseService'

export interface Employee {
  id: string
  name: string
  phone: string
  email: string
  profileImageUrl: string | null
  role: string
  activeRoleName: string
  shiftTime: string
  totalDays: number
  presentDays: number
  batchId?: string
}


type EmployeeFilter = 'all' | 'student' | 'course' | 'calling' | 'fees' | 'role' | 'data'
type EmployeeViewMode = 'grid' | 'compact'



const EMPLOYEE_FILTER_OPTIONS: { value: EmployeeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'student', label: 'Student Management' },
  { value: 'course', label: 'Course Management' },
  { value: 'calling', label: 'Calling Management' },
  { value: 'fees', label: 'Fees Management' },
  { value: 'role', label: 'Role & Permission' },
  { value: 'data', label: 'Data Management' },
]

function mapRoleLabel(activeRoleName: string | undefined) {
  const value = String(activeRoleName ?? '').trim()
  if (!value) return '—'
  if (value === 'student') return 'Student'
  if (value === 'trainer') return 'Trainer'
  if (value === 'employee') return 'Employee'
  if (value === 'admin') return 'Admin'
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

function getProfileImageUrl(profileImage: string | undefined | null): string | null {
  if (!profileImage?.trim()) return null
  if (profileImage.startsWith('http')) return profileImage
  return `${BASE_URL_IMAGE}${profileImage.replace(/^\//, '')}`
}



function EmployeeCard({
  employee,
  onOpen,
  onEdit,
  onDelete,
  canUpdate,
  canDelete,
}: {
  employee: Employee
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
  canUpdate: boolean
  canDelete: boolean
}) {
  const totalDays = employee.totalDays
  const presentDays = employee.presentDays
  const presentPercent = totalDays > 0 ? (presentDays / totalDays) * 100 : 0
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - presentPercent / 100)

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-rectangle p-4 sm:p-6 shadow-card">
      {/* Top Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Profile */}
        <div className="flex items-center gap-3">
          <img
            src={employee.profileImageUrl ?? profileImg}
            alt={employee.name}
            className="h-12 w-12 rounded-full object-cover"
          />

          <div className="min-w-0">
            <p className="truncate text-[17px] font-semibold text-primary">{employee.name}</p>
            <p className="text-[13px] text-text-gray">{employee.phone}</p>
            <p className="truncate text-[13px] text-text-gray">{employee.email}</p>
          </div>
        </div>

        {/* Attendance Badge */}
        <div className="flex flex-col items-center gap-1 sm:items-end sm:gap-2">
          <div className="relative h-[60px] w-[60px] sm:h-[70px] sm:w-[70px]">
            <svg viewBox="0 0 60 60" className="h-full w-full">
              {/* track */}
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="none"
                stroke="#E4E2F7"
                strokeWidth="6"
              />
              {/* progress */}
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="none"
                stroke="#5D5A88"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                style={{
                  transform: 'rotate(-90deg)',
                  transformOrigin: '50% 50%',
                }}
              />
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
              <span className="text-[9px] font-medium text-primary sm:text-[10px]">Total</span>
              <span className="text-[15px] font-semibold text-primary sm:text-[16px]">{totalDays}</span>
            </div>
          </div>

          <div className="mt-1 text-center text-[11px] text-text-secondary sm:text-right">
            <p>
              Absent:{' '}
              <span className="font-medium text-primary">{totalDays - presentDays}</span>
            </p>
            <p>
              Present:{' '}
              <span className="font-medium text-primary">{presentDays}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-text-secondary">Role</p>
            <p className="text-[14px] font-medium text-primary break-words">
              {employee.role}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-text-secondary">Shift Time</p>
            <p className="text-[14px] font-medium text-primary">{employee.shiftTime}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4D2E3] text-primary hover:bg-rectangle"
            onClick={onOpen}
            aria-label={`Open ${employee.name}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </button> */}

          {canUpdate && (
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4D2E3] text-primary hover:bg-rectangle"
              onClick={onEdit}
              aria-label={`Edit ${employee.name}`}
            >
              <PencilLine className="h-4 w-4" />
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-500 hover:bg-red-50"
              onClick={onDelete}
              aria-label={`Delete ${employee.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function EmployeeCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-rectangle p-4 sm:p-6 shadow-card animate-pulse">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-border" />
          <div className="min-w-0 space-y-2">
            <div className="h-4 w-36 rounded bg-border" />
            <div className="h-3 w-24 rounded bg-border" />
            <div className="h-3 w-44 rounded bg-border" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-end">
          <div className="h-[60px] w-[60px] rounded-full bg-border sm:h-[70px] sm:w-[70px]" />
          <div className="space-y-1">
            <div className="h-3 w-20 rounded bg-border" />
            <div className="h-3 w-20 rounded bg-border" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-3 w-10 rounded bg-border" />
          <div className="h-4 w-28 rounded bg-border" />
          <div className="h-3 w-16 rounded bg-border" />
          <div className="h-4 w-32 rounded bg-border" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-border" />
          <div className="h-9 w-9 rounded-full bg-border" />
        </div>
      </div>
    </div>
  )
}

export function Employees() {
  const navigate = useNavigate()
  const canCreateEmployee = hasPermission('EMPLOYEE_CREATE')
  const canUpdateEmployee = hasPermission('EMPLOYEE_UPDATE')
  const canDeleteEmployee = hasPermission('EMPLOYEE_DELETE')

  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<EmployeeFilter>('all')
  const [filterOpen, setFilterOpen] = useState(false)
  const [viewMode, setViewMode] = useState<EmployeeViewMode>('grid')
  const filterRef = useRef<HTMLDivElement>(null)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deleteTargetName, setDeleteTargetName] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoading(true)
        const data = await getUsersListExceptStudents()
        const apiUsers: UserExceptStudents[] = data?.data?.users ?? data?.users ?? []

        const mapped: Employee[] = apiUsers.map((u) => {
          const presentDays =
            Number((u as any)?.presentDays ?? (u as any)?.present_days ?? 0) || 0

          const absentDays =
            Number((u as any)?.absentDays ?? (u as any)?.absent_days ?? 0) || 0

          const totalDays =
            Number((u as any)?.totalDays ?? presentDays + absentDays) || 0

          return {
            id: String(u._id),
            name: String(u.name ?? ''),
            phone: String(u.mobileNo ?? ''),
            email: String(u.email ?? ''),
            profileImageUrl: getProfileImageUrl(u.profileImage),
            role: mapRoleLabel(u.activeRoleName),
            activeRoleName: String(u.activeRoleName ?? ''),
            shiftTime: u.batch ? `${u.batch.startTime} to ${u.batch.endTime}` : '—',
            totalDays,
            presentDays,
            batchId: u.batch?._id,
          }
        })

        setEmployees(mapped)
      } catch {
        toast.error('Failed to load employees')
      } finally {
        setLoading(false)
      }
    }

    loadEmployees()
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim())
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const handleDeleteEmployee = (employee: Employee) => {
    setDeleteTargetId(employee.id)
    setDeleteTargetName(employee.name)
    setDeleteConfirmOpen(true)
  }

  const filteredEmployees = useMemo(() => {
    let list = employees

    if (filter !== 'all') {
      list = list.filter((e) => {
        if (filter === 'student') return e.role === 'Student Management'
        if (filter === 'course') return e.role === 'Course Management'
        if (filter === 'calling') return e.role === 'Calling Management'
        if (filter === 'fees') return e.role === 'Fees Management'
        if (filter === 'role') return e.role === 'Role & Permission'
        if (filter === 'data') return e.role === 'Data Management'
        return true
      })
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (e) => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.phone.toLowerCase().includes(q)
      )
    }

    return list
  }, [searchQuery, filter, employees])

  const gridCols =
    viewMode === 'compact' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'

  return (
    <div className="w-full max-w-full space-y-6">
      {/* Header – copied/adapted from DataManagement to match Figma */}
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[24px] font-semibold text-primary sm:text-[26px]">Employee</h1>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          {/* Filter icon + dropdown */}
          <div className="relative flex shrink-0" ref={filterRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              className="shrink-0 p-0 transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-1"
              aria-label="Filter employees"
              aria-expanded={filterOpen}
              aria-haspopup="true"
            >
              <img src={filterIcon} alt="" className="h-11 w-11 object-contain" aria-hidden />
            </button>
            {filterOpen && (
              <div
                className="absolute left-0 top-full z-50 mt-2 min-w-[160px] rounded-lg border border-border bg-white py-1 shadow-lg"
                role="menu"
              >
                {EMPLOYEE_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="menuitem"
                    className={`w-full px-4 py-2 text-left text-sm transition-colors hover:bg-rectangle ${
                      filter === opt.value ? 'bg-rectangle font-medium text-primary' : 'text-text-secondary'
                    }`}
                    onClick={() => {
                      setFilter(opt.value)
                      setFilterOpen(false)
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:min-w-[200px] sm:max-w-xs">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              aria-hidden
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <Input
              type="search"
              placeholder="Search employee..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-11 w-full pl-10"
            />
          </div>

          {/* Add Employee button */}
          {canCreateEmployee && (
            <Button
              className="h-[46px] min-h-[46px] w-full shrink-0 gap-2 rounded-[999px] px-5 py-0 text-[14px] font-semibold leading-none shadow-[0_2px_8px_rgba(33,31,84,0.12)] sm:w-auto"
              onClick={() => navigate('/employees/add')}
            >
              <img src={addIcon} alt="" className="h-5 w-5 shrink-0 object-contain" aria-hidden />
              Add Employee
            </Button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className={`grid gap-4 ${gridCols}`}>
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <EmployeeCardSkeleton key={`employee-skeleton-${idx}`} />
          ))
        ) : filteredEmployees.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-border bg-rectangle p-6 text-center text-sm text-text-secondary shadow-card">
            No employees found.
          </div>
        ) : filteredEmployees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            onOpen={() =>
              canUpdateEmployee &&
              navigate(`/employees/edit/${employee.id}`, {
                state: { employee },
              })
            }
            onEdit={() =>
              canUpdateEmployee &&
              navigate(`/employees/edit/${employee.id}`, {
                state: { employee },
              })
            }
            onDelete={() => canDeleteEmployee && handleDeleteEmployee(employee)}
            canUpdate={canUpdateEmployee}
            canDelete={canDeleteEmployee}
          />
        ))}
      </div>

      <Modal
        isOpen={deleteConfirmOpen && !!deleteTargetId}
        onClose={() => {
          if (deleting) return
          setDeleteConfirmOpen(false)
          setDeleteTargetId(null)
          setDeleteTargetName(null)
        }}
        title="Delete Employee"
        titleCenter
        size="sm"
        hideHeaderBorder
        hideFooterBorder
        headerClassName="px-4 py-3 sm:px-5 sm:py-4"
        footerClassName="px-4 py-3 sm:px-5 sm:py-4"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              className="min-w-[100px] rounded-[10px] border border-border bg-white text-primary"
              onClick={() => {
                if (deleting) return
                setDeleteConfirmOpen(false)
                setDeleteTargetId(null)
                setDeleteTargetName(null)
              }}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="min-w-[120px] rounded-[10px] bg-red-600 hover:bg-red-700"
              disabled={deleting}
              onClick={async () => {
                if (!deleteTargetId) return
                try {
                  setDeleting(true)
                  await deleteEmployee(deleteTargetId)
                  toast.success('Employee deleted successfully')
                  setEmployees((prev) => prev.filter((e) => e.id !== deleteTargetId))
                } catch {
                  toast.error('Failed to delete employee')
                } finally {
                  setDeleting(false)
                  setDeleteConfirmOpen(false)
                  setDeleteTargetId(null)
                  setDeleteTargetName(null)
                }
              }}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-primary">{deleteTargetName ?? 'this employee'}</span>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}


import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/cn'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  titleCenter?: boolean
  children: React.ReactNode
  footer?: React.ReactNode
  hideHeaderBorder?: boolean
  hideFooterBorder?: boolean
  headerClassName?: string
  bodyClassName?: string
  footerClassName?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  /** Tailwind z-index classes for stacking above other portaled UI (e.g. `z-[200]`). */
  zIndexClass?: string
}

export function Modal({ isOpen, onClose, title, titleCenter, children, footer, hideHeaderBorder, hideFooterBorder, headerClassName, bodyClassName, footerClassName, size = 'md', zIndexClass }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return createPortal(
    <div
      className={cn('fixed inset-0 flex items-center justify-center p-4', zIndexClass ?? 'z-50')}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      <div
        className={cn(
          'relative bg-white rounded-[22px] shadow-xl border border-border max-h-[90vh] flex flex-col',
          {
            sm: 'w-full max-w-sm',
            md: 'w-full max-w-md',
            lg: 'w-full max-w-lg',
            xl: 'w-full max-w-xl',
            '2xl': 'w-full max-w-2xl',
          }[size ?? 'md']
        )}
      >
        {title && (
          <div className={cn('flex items-center gap-2 px-4 py-3 sm:px-5 sm:py-3', !hideHeaderBorder && 'border-b border-border', titleCenter ? 'justify-center relative' : 'justify-between', headerClassName)}>
            <h2 id="modal-title" className={cn('text-lg font-semibold text-primary', titleCenter && 'text-center')}>
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className={cn('p-1.5 rounded-lg text-text-secondary hover:bg-rectangle hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shrink-0', titleCenter && 'absolute right-3 top-1/2 -translate-y-1/2')}
              aria-label="Close modal"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
        <div className={cn('flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-4', bodyClassName)}>{children}</div>
        {footer && (
          <div className={cn('flex justify-end gap-2 px-4 py-3 sm:px-5 sm:py-3', !hideFooterBorder && 'border-t border-border', footerClassName)}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

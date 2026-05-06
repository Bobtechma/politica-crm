import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

function Dialog({ open, onOpenChange, children }: DialogProps) {
  if (!open) return null
  return (
    <>
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 transition-opacity"
        onClick={() => onOpenChange(false)}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        {React.Children.map(children, (child) => 
          React.cloneElement(child as React.ReactElement<{ onClose?: () => void }>, { 
            onClose: () => onOpenChange(false) 
          })
        )}
      </div>
    </>
  )
}

interface DialogContentProps {
  children: React.ReactNode
  className?: string
  onClose?: () => void
}

const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ children, className, onClose }, ref) => (
    <div 
      ref={ref}
      className={cn(
        "relative w-full max-w-lg bg-white border border-gray-100 rounded-2xl shadow-xl pointer-events-auto animate-in fade-in-0 zoom-in-95 duration-200",
        className
      )}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[hsl(var(--sovereign-navy))] hover:bg-gray-50 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      {children}
    </div>
  )
)
DialogContent.displayName = "DialogContent"

interface DialogHeaderProps {
  children: React.ReactNode
  className?: string
}

function DialogHeader({ children, className }: DialogHeaderProps) {
  return (
    <div className={cn("p-6 pb-0", className)}>
      {children}
    </div>
  )
}

interface DialogTitleProps {
  children: React.ReactNode
  className?: string
}

function DialogTitle({ children, className }: DialogTitleProps) {
  return (
    <h2 className={cn("text-xl font-bold text-[hsl(var(--sovereign-navy))]", className)}>
      {children}
    </h2>
  )
}

interface DialogDescriptionProps {
  children: React.ReactNode
  className?: string
}

function DialogDescription({ children, className }: DialogDescriptionProps) {
  return (
    <p className={cn("text-sm font-medium text-[hsl(var(--sovereign-navy))/0.6] mt-1", className)}>
      {children}
    </p>
  )
}

interface DialogFooterProps {
  children: React.ReactNode
  className?: string
}

function DialogFooter({ children, className }: DialogFooterProps) {
  return (
    <div className={cn("p-6 pt-4 flex justify-end gap-3", className)}>
      {children}
    </div>
  )
}

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter }
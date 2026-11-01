import * as React from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertTriangle,
}

const roles: Record<AlertVariant, 'alert' | 'status'> = {
  info: 'status',
  success: 'status',
  warning: 'alert',
  danger: 'alert',
}

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant
  title?: React.ReactNode
  action?: React.ReactNode
  icon?: React.ReactNode | false
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = 'info', title, action, icon, className, children, role, ...props }, ref) => {
    const Icon = icons[variant]
    return (
      <div
        ref={ref}
        role={role ?? roles[variant]}
        aria-atomic="true"
        className={cn('alert', `alert-${variant}`, className)}
        {...props}
      >
        {icon !== false && (
          <span className="alert-icon" aria-hidden="true">
            {icon ?? <Icon size={18} />}
          </span>
        )}
        <div className="alert-body">
          {title && <strong className="alert-title">{title}</strong>}
          {children && <div className="alert-description">{children}</div>}
        </div>
        {action && <div className="alert-action">{action}</div>}
      </div>
    )
  },
)
Alert.displayName = 'Alert'

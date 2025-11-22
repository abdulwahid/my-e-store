import { ReactNode, FormHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode;
}

export function Form({ className, children, ...props }: FormProps) {
  return (
    <form className={clsx('space-y-4', className)} {...props}>
      {children}
    </form>
  );
}

interface FormGroupProps {
  children: ReactNode;
  className?: string;
}

export function FormGroup({ children, className }: FormGroupProps) {
  return (
    <div className={clsx('space-y-1', className)}>
      {children}
    </div>
  );
}

interface FormActionsProps {
  children: ReactNode;
  className?: string;
}

export function FormActions({ children, className }: FormActionsProps) {
  return (
    <div className={clsx('flex justify-end space-x-3 pt-4', className)}>
      {children}
    </div>
  );
}

import type { ComponentPropsWithRef } from 'react'
import { getButtonClasses, type ButtonVariant } from './buttonStyles.ts'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
}

const Button = ({
  type = 'button',
  variant = 'primary',
  className,
  children,
  ref,
  ...props
}: ButtonProps) => {
  return (
    <button ref={ref} type={type} className={getButtonClasses(variant, className)} {...props}>
      {children}
    </button>
  )
}

export default Button

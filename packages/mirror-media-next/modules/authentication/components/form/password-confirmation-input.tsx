import type { ChangeEventHandler } from 'react'

import { getPasswordConfirmationInputState } from '../../validation/password-policy'

import GenericPasswordInput from './password-input'

type PasswordConfirmationInputProps = {
  id?: string
  password: string
  value: string
  onChange: ChangeEventHandler<HTMLInputElement>
  placeholder?: string
}

export default function PasswordConfirmationInput({
  id,
  password,
  value,
  onChange,
  placeholder = '確認密碼',
}: PasswordConfirmationInputProps) {
  return (
    <GenericPasswordInput
      id={id}
      value={value}
      state={getPasswordConfirmationInputState(password, value)}
      placeholder={placeholder}
      invalidMessage="兩次密碼須相符"
      validMessage="兩次密碼相符"
      onChange={onChange}
    />
  )
}

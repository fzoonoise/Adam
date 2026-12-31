import { useRef, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { createUserWithEmailAndPassword } from 'firebase/auth'

import { useReferrer } from '@/context/referrer'
import { auth } from '@/firebase'
import { FirebaseAuthError } from '@/modules/authentication/constants/firebase-errors'
import {
  isCompanyEmail,
  isValidEmail,
} from '@/modules/authentication/validation/email'
import { getAccessToken } from '@/modules/membership/membership-token'
import { useAppDispatch, useAppSelector } from '@/store/redux-hooks'
import { normalizeError } from '@/utils/normalize-error'

import { InputState } from '../../authentication-form'
import {
  errorHandler,
  loginPageOnAuthStateChangeAction,
} from '../../state/authentication-actions'
import {
  FormState,
  loginActions,
  loginEmail,
  loginIsFederatedRedirectResultLoading,
  loginPassword,
} from '../../state/authentication-state'
import {
  getPasswordConfirmationInputState,
  isValidNewPassword,
} from '../../validation/password-policy'
import FormTitle from '../form/form-title'
import Hint from '../form/input-hint'
import PasswordConfirmationInput from '../form/password-confirmation-input'
import PrimaryButton from '../form/primary-button'

import RegistrationEmailInput from './registration-email-input'
import RegistrationPasswordInput from './registration-password-input'

type MainFormRegistrationProps = {
  onSubmittingChange?: (pending: boolean) => void
}

export default function MainFormRegistration({
  onSubmittingChange,
}: MainFormRegistrationProps) {
  const dispatch = useAppDispatch()
  const getReferrer = useReferrer()
  const [isLoading, setIsLoading] = useState(false)
  const isSubmitting = useRef(false)
  const email = useAppSelector(loginEmail)
  const password = useAppSelector(loginPassword)
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const isFederatedRedirectResultLoading = useAppSelector(
    loginIsFederatedRedirectResultLoading
  )
  const allowToSubmit =
    isValidEmail(email) &&
    isValidNewPassword(password) &&
    getPasswordConfirmationInputState(password, passwordConfirmation) ===
      InputState.Valid &&
    !isCompanyEmail(email) &&
    !isFederatedRedirectResultLoading

  const handleSubmit = async () => {
    if (!allowToSubmit || isSubmitting.current) return
    isSubmitting.current = true
    setIsLoading(true)
    onSubmittingChange?.(true)

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )
      const idToken = await user.getIdToken()
      if (!idToken)
        throw new Error('Unexpected Error when getting firebase Id token.')
      const accessToken = await getAccessToken(idToken)
      const result = await loginPageOnAuthStateChangeAction(
        user,
        true,
        accessToken
      )
      dispatch(loginActions.changeState(result))
    } catch (error) {
      if (
        !(
          error instanceof FirebaseError &&
          error.code === FirebaseAuthError.EMAIL_ALREADY_IN_USE
        )
      ) {
        void errorHandler(normalizeError(error), {
          userEmail: email,
          referrer: getReferrer(),
        })
      }
      dispatch(loginActions.changeState(FormState.RegisterFail))
    } finally {
      isSubmitting.current = false
      setIsLoading(false)
      onSubmittingChange?.(false)
    }
  }

  return (
    <>
      <FormTitle>Email 註冊</FormTitle>
      <Hint className="mb-4" state={InputState.Start}>
        若要使用 Facebook、Google 或 Apple
        帳號註冊，請切換至上方「登入」，選擇對應的第三方登入方式即可。
      </Hint>
      {/* Push the fields and button to the panel bottom so the last two fields
          line up with the login fields when switching modes. */}
      <div className="mt-auto flex flex-col">
        <RegistrationEmailInput />
        <RegistrationPasswordInput />
        <PasswordConfirmationInput
          password={password}
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
        />
      </div>
      <div className="mb-4 flex flex-col gap-3">
        <PrimaryButton
          isLoading={isLoading}
          disabled={!allowToSubmit}
          onClick={handleSubmit}
        >
          註冊會員
        </PrimaryButton>
      </div>
    </>
  )
}

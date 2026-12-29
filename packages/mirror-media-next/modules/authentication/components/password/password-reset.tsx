import { type ChangeEventHandler, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth'

import FormWrapper from '@/components/common/form-wrapper'
import { Label } from '@/components/ui/label'
import { Typography } from '@/components/ui/typography'
import { useReferrer } from '@/context/referrer'
import { auth } from '@/firebase'
import { getSearchParamFromApiKeyUrl } from '@/modules/authentication/email-action-params'
import { generateErrorReportInfo } from '@/utils/log/error-log'
import { sendErrorLog } from '@/utils/log/send-log'
import { normalizeError } from '@/utils/normalize-error'

import { InputState } from '../../authentication-form'
import {
  getNewPasswordHint,
  getNewPasswordInputState,
  getPasswordConfirmationInputState,
  isValidNewPassword,
} from '../../validation/password-policy'
import PasswordConfirmationInput from '../form/password-confirmation-input'
import GenericPasswordInput from '../form/password-input'
import PrimaryButton from '../form/primary-button'

export default function BodyPasswordReset() {
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const isSubmitting = useRef(false)
  const router = useRouter()
  const getReferrer = useReferrer()
  const actionCode = getSearchParamFromApiKeyUrl(router.query, 'oobCode')
  const email = useRef('')
  const validity = getNewPasswordInputState(password)
  const allowToSubmit =
    isInitialized &&
    isValidNewPassword(password) &&
    getPasswordConfirmationInputState(password, passwordConfirmation) ===
      InputState.Valid

  const handleOnInputChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    setPassword(event.target.value)
  }

  const handleOnPrimaryButtonClicked = async () => {
    if (!allowToSubmit || isSubmitting.current) return
    isSubmitting.current = true
    setIsProcessing(true)

    try {
      try {
        if (typeof actionCode !== 'string')
          throw new Error('Invalid action code')
        await confirmPasswordReset(auth, actionCode, password)
      } catch (error) {
        const errorReport = generateErrorReportInfo(normalizeError(error), {
          userEmail: email.current,
          referrer: getReferrer(),
        })
        sendErrorLog(errorReport)
        await router.replace({
          pathname: '/password-change-fail',
          query: { from: router.pathname },
        })
        return
      }
      await router.replace('/password-change-success')
    } finally {
      isSubmitting.current = false
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (isInitialized) return

    const checkUrlInfo = async () => {
      try {
        if (typeof actionCode !== 'string') {
          throw new Error('Invalid action code')
        }

        email.current = await verifyPasswordResetCode(auth, actionCode)
        setIsInitialized(true)
      } catch (error) {
        const errorReport = generateErrorReportInfo(normalizeError(error), {
          userEmail: email.current,
          referrer: getReferrer(),
        })
        sendErrorLog(errorReport)

        void router.replace({
          pathname: '/password-change-fail',
          query: { from: router.pathname },
        })
      }
    }

    void checkUrlInfo()
  }, [getReferrer, actionCode, isInitialized, router])

  return (
    <main className="flex flex-col items-center">
      <FormWrapper>
        {isInitialized ? (
          <>
            <div className="flex flex-col gap-4">
              <Typography
                as="p"
                className="leading-normal font-medium text-mm-neutral-800"
                variant="h3"
              >
                請輸入新的密碼
              </Typography>
              <div className="flex flex-col">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="new-password"
                    className="font-mm-sans text-lg leading-normal text-mm-neutral-800"
                  >
                    新密碼
                  </Label>
                  <GenericPasswordInput
                    id="new-password"
                    placeholder="密碼至少需 8 個字元"
                    invalidMessage={getNewPasswordHint(password)}
                    reservedHintMessage={getNewPasswordHint('')}
                    state={validity}
                    value={password}
                    onChange={handleOnInputChange}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="new-password-check"
                    className="font-mm-sans text-lg leading-normal text-mm-neutral-800"
                  >
                    確認新密碼
                  </Label>
                  <PasswordConfirmationInput
                    id="new-password-check"
                    placeholder="再次輸入新密碼"
                    password={password}
                    value={passwordConfirmation}
                    onChange={(event) =>
                      setPasswordConfirmation(event.target.value)
                    }
                  />
                </div>
              </div>
            </div>
            <PrimaryButton
              onClick={handleOnPrimaryButtonClicked}
              isLoading={isProcessing}
              disabled={!allowToSubmit}
            >
              送出
            </PrimaryButton>
          </>
        ) : null}
        {/* TODO: add loading effect (should discuss with designer and PM) */}
      </FormWrapper>
    </main>
  )
}

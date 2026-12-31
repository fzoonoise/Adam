import { useEffect, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { getAdditionalUserInfo, getRedirectResult } from 'firebase/auth'

import { useReferrer } from '@/context/referrer'
import { auth } from '@/firebase'
import { FirebaseAuthError } from '@/modules/authentication/constants/firebase-errors'
import { useMembership } from '@/modules/membership/membership-context'
import { useAppDispatch, useAppSelector } from '@/store/redux-hooks'
import { normalizeError } from '@/utils/normalize-error'

import useRedirect from '../../hooks/use-authentication-redirect'
import {
  errorHandler,
  loginPageOnAuthStateChangeAction,
} from '../../state/authentication-actions'
import {
  FormState,
  loginActions,
  loginState,
} from '../../state/authentication-state'
import RegistrationFailed from '../registration/registration-failed'
import RegistrationSuccess from '../registration/registration-success'

import LoginFailed from './login-failed'
import MainForm from './main-form'
import WebviewHint from './webview-hint'

type LoginPageContentProps = {
  isWebview: boolean
}

export default function LoginPageContent({ isWebview }: LoginPageContentProps) {
  const getReferrer = useReferrer()
  const dispatch = useAppDispatch()
  const { accessToken, isLogInProcessFinished, userEmail } = useMembership()
  const loginFormState = useAppSelector(loginState)
  const { redirect } = useRedirect()
  const [hasNoServiceWorker, setHasNoServiceWorker] = useState(false)

  useEffect(() => {
    setHasNoServiceWorker(!('serviceWorker' in navigator))
  }, [])

  useEffect(() => {
    // Read navigator directly: hasNoServiceWorker is still false on the first render.
    if (
      !isLogInProcessFinished ||
      isWebview ||
      !('serviceWorker' in navigator)
    ) {
      return
    }

    const handleFederatedRedirectResult = async () => {
      try {
        const redirectResult = await getRedirectResult(auth)
        if (redirectResult?.user) {
          const additionalUserInfo = getAdditionalUserInfo(redirectResult)
          if (!additionalUserInfo) {
            throw new Error('Unable to get Firebase additional user info')
          }
          await loginPageOnAuthStateChangeAction(
            redirectResult.user,
            additionalUserInfo.isNewUser,
            accessToken
          )
          redirect()
        }
      } catch (error) {
        if (
          error instanceof FirebaseError &&
          error.code ===
            FirebaseAuthError.ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL
        ) {
          dispatch(loginActions.goToStart())
          dispatch(
            loginActions.changeShouldShowHintOfExistenceOfDifferentAuthMethod(
              true
            )
          )
        } else {
          void errorHandler(normalizeError(error), {
            userEmail,
            referrer: getReferrer(),
          })
          dispatch(loginActions.changeState(FormState.LoginFail))
        }
      } finally {
        dispatch(loginActions.changeIsFederatedRedirectResultLoading(false))
      }
    }

    void handleFederatedRedirectResult()
  }, [
    isLogInProcessFinished,
    accessToken,
    redirect,
    dispatch,
    getReferrer,
    userEmail,
    isWebview,
  ])

  if (isWebview || hasNoServiceWorker) {
    return <WebviewHint />
  }

  switch (loginFormState) {
    case FormState.Form:
      return <MainForm />
    case FormState.RegisterSuccess:
      return <RegistrationSuccess />
    case FormState.LoginSuccess:
      return <>登入成功</>
    case FormState.RegisterFail:
      return <RegistrationFailed />
    case FormState.LoginFail:
      return <LoginFailed />
    default: {
      // Every login state must be handled above.
      const unhandledState: never = loginFormState
      throw new Error(`Unexpected login form state: ${String(unhandledState)}`)
    }
  }
}

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'

import { useReferrer } from '../../context/referrer'
import { useMembership } from '../../modules/membership/membership-context'
import { sendUserBehaviorLog } from '../../utils/log/send-log'
import { generateUserBehaviorLogInfo } from '../../utils/log/user-behavior-log'

export default function UserBehaviorLogger({
  isMemberArticle = false,
  writers,
}: {
  isMemberArticle?: boolean
  writers?: string
}) {
  const router = useRouter()
  // Query and hash changes (utm params, in-page anchors) aren't a new pageview.
  // Only updated by non-shallow navigations to a different path; the pageview
  // effect below depends on it, so a change here sends the next pageview.
  // Shallow pushes (search keyword changes) stay on the same pageview.
  const [pagePath, setPagePath] = useState(() => router.asPath.split(/[?#]/)[0])
  const getReferrer = useReferrer()

  const {
    isLogInProcessFinished,
    memberInfo: { memberType },
    userEmail,
    firebaseId,
  } = useMembership()

  const userBehaviorLogInfoPayload = useMemo(() => {
    return {
      memberType,
      userEmail,
      firebaseId,
      isMemberArticle,
      writers,
    }
  }, [memberType, userEmail, firebaseId, isMemberArticle, writers])

  //pageview event
  useEffect(() => {
    const handleRouteChangeComplete = (
      url: string,
      { shallow }: { shallow: boolean }
    ) => {
      if (shallow) return
      setPagePath(url.split(/[?#]/)[0])
    }
    router.events.on('routeChangeComplete', handleRouteChangeComplete)
    return () => {
      router.events.off('routeChangeComplete', handleRouteChangeComplete)
    }
  }, [router.events])

  useEffect(() => {
    if (!isLogInProcessFinished) {
      return
    }

    const info = generateUserBehaviorLogInfo('pageview', {
      ...userBehaviorLogInfoPayload,
      referrer: getReferrer(),
    })
    sendUserBehaviorLog(info)
  }, [
    isLogInProcessFinished,
    userBehaviorLogInfoPayload,
    pagePath,
    getReferrer,
  ])

  //exit event
  useEffect(() => {
    let ignore = false
    let hasBeforeUnloadEventTriggered = false

    if (!isLogInProcessFinished) {
      return
    }
    const info = generateUserBehaviorLogInfo('exit', {
      ...userBehaviorLogInfoPayload,
      referrer: getReferrer(),
    })

    const beforeUnloadEvent = () => {
      if (ignore) {
        return
      }
      hasBeforeUnloadEventTriggered = true
      sendUserBehaviorLog(info)
    }

    const beforeHistoryChangeEvent = (
      _url: string,
      { shallow }: { shallow: boolean }
    ) => {
      if (ignore || hasBeforeUnloadEventTriggered || shallow) {
        return
      }
      sendUserBehaviorLog(info)
    }
    window.addEventListener('beforeunload', beforeUnloadEvent)
    router.events.on('beforeHistoryChange', beforeHistoryChangeEvent)
    return () => {
      ignore = true
      window.removeEventListener('beforeunload', beforeUnloadEvent)
      router.events.off('beforeHistoryChange', beforeHistoryChangeEvent)
    }
  }, [router, isLogInProcessFinished, userBehaviorLogInfoPayload, getReferrer])

  //click event
  useEffect(() => {
    let ignore = false
    if (!isLogInProcessFinished) {
      return
    }
    const clickEvent = () => {
      if (ignore) {
        return
      }
      const info = generateUserBehaviorLogInfo('click', {
        ...userBehaviorLogInfoPayload,
        referrer: getReferrer(),
      })
      sendUserBehaviorLog(info)
    }
    window.addEventListener('click', clickEvent)
    return () => {
      ignore = true
      window.removeEventListener('click', clickEvent)
    }
  }, [isLogInProcessFinished, userBehaviorLogInfoPayload, getReferrer])

  return null
}

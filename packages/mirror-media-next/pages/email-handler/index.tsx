/**
 * Custom Firebase Email handler
 * @see https://firebase.google.com/docs/auth/custom-email-handler
 */

import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { getSearchParamFromApiKeyUrl } from '@/modules/authentication/email-action-params'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import BodyEmailVerification from '../../modules/authentication/components/email-verification'
import BodyPasswordReset from '../../modules/authentication/components/password/password-reset'
import { setPageCache } from '../../utils/cache-setting'

const RESET_PASSWORD = 'resetPassword'
const VERIFY_EMAIL = 'verifyEmail'

type EmailHandlerMode = typeof RESET_PASSWORD | typeof VERIFY_EMAIL

type EmailHandlerPageProps = {
  mode: EmailHandlerMode
  headerData: ShellHeaderData
}

export default function EmailHandler({
  mode,
  headerData,
}: EmailHandlerPageProps) {
  const body =
    mode === RESET_PASSWORD ? <BodyPasswordReset /> : <BodyEmailVerification />

  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">{body}</div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<
  EmailHandlerPageProps
> = async ({ req, res, query }) => {
  setPageCache(res, { cachePolicy: 'no-store' }, req.url)

  const mode = getSearchParamFromApiKeyUrl(query, 'mode')

  if (mode !== RESET_PASSWORD && mode !== VERIFY_EMAIL) {
    return { notFound: true }
  }

  const headerData = await fetchShellHeaderData({
    logFields: getLogTraceObject(req),
  })

  return {
    props: {
      mode,
      headerData,
    },
  }
}

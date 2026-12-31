import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import redirectToDestinationWhileAuthed from '@/modules/authentication/server-side-only/redirect-to-destination-while-authed'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import { isInAppBrowser } from '../../modules/authentication/browser-detection'
import LoginPageContent from '../../modules/authentication/components/login/login-page-content'
import { setPageCache } from '../../utils/cache-setting'

type LoginPageProps = Record<string, unknown> & {
  isWebview: boolean
  headerData: ShellHeaderData
}

export default function Login({ headerData, isWebview }: LoginPageProps) {
  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow', skipCanonical: true }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">
        <LoginPageContent isWebview={isWebview} />
      </div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<LoginPageProps> =
  redirectToDestinationWhileAuthed()<LoginPageProps>(async ({ req, res }) => {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)

    const headerData = await fetchShellHeaderData({
      logFields: getLogTraceObject(req),
    })

    return {
      props: {
        isWebview: isInAppBrowser(req.headers['user-agent'] ?? ''),
        headerData,
      },
    }
  })

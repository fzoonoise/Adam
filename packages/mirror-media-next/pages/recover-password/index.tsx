import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import RecoverPasswordForm from '../../modules/authentication/components/password/recover-password-form'
import { setPageCache } from '../../utils/cache-setting'
import redirectToDestinationWhileAuthed from '../../utils/server-side-only/redirect-to-destination-while-authed'

type RecoverPasswordPageProps = Record<string, unknown> & {
  emailData: string
  headerData: ShellHeaderData
}

export default function RecoverPassword({
  emailData,
  headerData,
}: RecoverPasswordPageProps) {
  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">
        <main className="flex flex-col items-center">
          <RecoverPasswordForm initialEmail={emailData} />
        </main>
      </div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<RecoverPasswordPageProps> =
  redirectToDestinationWhileAuthed()<RecoverPasswordPageProps>(async ({
    req,
    res,
    query,
  }) => {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)

    const { email } = query
    const emailData = Array.isArray(email) ? email.join(',') : (email ?? '')
    const headerData = await fetchShellHeaderData({
      logFields: getLogTraceObject(req),
    })

    return {
      props: {
        emailData,
        headerData,
      },
    }
  })

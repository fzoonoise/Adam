import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import { ENV } from '../../config/index.mjs'
import PasswordChangeSuccessContent from '../../modules/authentication/components/password/password-change-success'
import { setPageCache } from '../../utils/cache-setting'

type PasswordChangeSuccessPageProps = {
  headerData: ShellHeaderData
}

export default function PasswordChangeSuccess({
  headerData,
}: PasswordChangeSuccessPageProps) {
  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">
        <main className="flex flex-col items-center">
          <PasswordChangeSuccessContent />
        </main>
      </div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<
  PasswordChangeSuccessPageProps
> = async ({ req, res }) => {
  if (ENV === 'prod') {
    setPageCache(res, { cachePolicy: 'max-age', cacheTime: 900 }, req.url)
  } else {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)
  }

  const headerData = await fetchShellHeaderData({
    logFields: getLogTraceObject(req),
  })

  return {
    props: {
      headerData,
    },
  }
}

import type { MouseEventHandler } from 'react'
import type { GetServerSideProps } from 'next'
import { useRouter } from 'next/router'

import { PageShell } from '@/components/shell/page-shell'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import { ENV } from '../../config/index.mjs'
import GenericFailed from '../../modules/authentication/components/generic-failed'
import { setPageCache } from '../../utils/cache-setting'

const FROM_TYPE = {
  RECOVER_PASSWORD: '/recover-password',
  UPDATE_PASSWORD: '/update-password',
} as const

type PasswordChangeFailPageProps = {
  headerData: ShellHeaderData
}

export default function PasswordChangeFail({
  headerData,
}: PasswordChangeFailPageProps) {
  const router = useRouter()
  const fromData = router.query.from
  const from = Array.isArray(fromData) ? fromData.join('') : fromData

  const onBack: MouseEventHandler<HTMLButtonElement> = () => {
    switch (from) {
      case FROM_TYPE.RECOVER_PASSWORD:
        void router.replace({ pathname: FROM_TYPE.RECOVER_PASSWORD })
        break
      case FROM_TYPE.UPDATE_PASSWORD:
        void router.push({ pathname: FROM_TYPE.UPDATE_PASSWORD })
        break
      default:
        // Preserve the existing no-op for a missing or unrecognized source.
        break
    }
  }

  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">
        <GenericFailed primaryText="請回上一頁重試" onBack={onBack} />
      </div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<
  PasswordChangeFailPageProps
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

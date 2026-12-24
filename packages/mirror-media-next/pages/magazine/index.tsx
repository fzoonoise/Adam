import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import MagazinePageContent from '@/modules/magazine/components/magazine-page-content'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { setPageCache } from '@/utils/cache-setting'
import { getLogTraceObject } from '@/utils/log/trace'
import redirectToLoginWhileUnauthed from '@/utils/server-side-only/redirect-to-login-while-unauthed'

type MagazinePageProps = Record<string, unknown> & {
  headerData: ShellHeaderData
}

export default function Magazine({ headerData }: MagazinePageProps) {
  return (
    <PageShell head={{ title: '動態雜誌' }} headerData={headerData}>
      <MagazinePageContent />
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<MagazinePageProps> =
  redirectToLoginWhileUnauthed()<MagazinePageProps>(async ({ req, res }) => {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)

    const headerData = await fetchShellHeaderData({
      logFields: getLogTraceObject(req),
    })

    return {
      props: {
        headerData,
      },
    }
  })

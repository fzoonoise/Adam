import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import CheckoutSteps from '@/modules/commerce/checkout-steps'
import PaperMagazineForm from '@/modules/paper-magazine/components/paper-magazine-form'
import { PLAN } from '@/modules/paper-magazine/paper-magazine-data'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { setPageCache } from '@/utils/cache-setting'
import { getLogTraceObject } from '@/utils/log/trace'

type PageProps = Record<string, unknown> & {
  headerData: ShellHeaderData
}

export default function OneYearSubscription({ headerData }: PageProps) {
  return (
    <PageShell
      head={{ title: '訂閱一年方案', robotsMetaContent: 'noindex' }}
      headerData={headerData}
    >
      <main className="min-h-[65vh]">
        <CheckoutSteps activeStep={2} />
        <hr className="mb-2 border-mm-neutral-200 md:mb-12" />
        <PaperMagazineForm plan={PLAN.ONE_YEAR} />
      </main>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<PageProps> = async ({
  req,
  res,
}) => {
  setPageCache(res, { cachePolicy: 'no-store' }, req.url)
  const headerData = await fetchShellHeaderData({
    logFields: getLogTraceObject(req),
  })
  return { props: { headerData } }
}

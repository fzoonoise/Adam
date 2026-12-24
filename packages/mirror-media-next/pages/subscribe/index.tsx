// TODO: add handle-go-to-marketing middleware

import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { ACCESS_SUBSCRIBE_FEATURE_TOGGLE } from '@/config/index.mjs'
import SubscriptionPageContent from '@/modules/subscription/components/subscription-page-content'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { setPageCache } from '@/utils/cache-setting'
import { getLogTraceObject } from '@/utils/log/trace'

type SubscribePageProps = Record<string, unknown> & {
  headerData: ShellHeaderData
}

export default function Subscribe({ headerData }: SubscribePageProps) {
  return (
    <PageShell head={{ title: '會員方案選擇' }} headerData={headerData}>
      <SubscriptionPageContent />
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<
  SubscribePageProps
> = async ({ req, res }) => {
  setPageCache(res, { cachePolicy: 'no-store' }, req.url)

  if (ACCESS_SUBSCRIBE_FEATURE_TOGGLE !== 'on') {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  const headerData = await fetchShellHeaderData({
    logFields: getLogTraceObject(req),
  })

  return {
    props: { headerData },
  }
}

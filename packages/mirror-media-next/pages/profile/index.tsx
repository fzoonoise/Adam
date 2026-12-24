import { useState } from 'react'
import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import { Typography } from '../../components/ui/typography'
import type { SaveResult } from '../../modules/account/account-types'
import SaveFailed from '../../modules/account/components/save-failed'
import SaveSuccess from '../../modules/account/components/save-success'
import UserDeletionForm from '../../modules/account/components/user-deletion-form'
import UserProfileForm from '../../modules/account/components/user-profile-form'
import useMembershipRequired from '../../modules/membership/use-membership-required'
import { setPageCache } from '../../utils/cache-setting'
import redirectToLoginWhileUnauthed from '../../utils/server-side-only/redirect-to-login-while-unauthed'

const MODE = {
  FORM: 'form',
  SUCCESS: 'success',
  FAIL: 'fail',
} as const

type ProfileProps = Record<string, unknown> & {
  headerData: ShellHeaderData
  signInProvider?: string
}

type SavedStatus = (typeof MODE)[keyof typeof MODE]

export default function Profile({ headerData, signInProvider }: ProfileProps) {
  useMembershipRequired()
  const [savedStatus, setSavedStatus] = useState<SavedStatus>(MODE.FORM)

  const handleSaved = (status: SaveResult) => {
    setSavedStatus(status)
  }

  const resetStatus = () => {
    setSavedStatus(MODE.FORM)
  }

  return (
    <PageShell
      head={{ title: '個人資料', robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      {savedStatus === MODE.FORM && (
        <main className="mx-auto w-full max-w-149 overflow-x-hidden px-5 py-10 md:w-150 md:max-w-none md:overflow-x-visible md:px-0 md:py-15 xl:w-170">
          <Typography
            as="h1"
            className="mb-6 leading-9 font-medium md:mb-3"
            variant="h3"
          >
            個人資料
          </Typography>
          <UserProfileForm
            onSaved={handleSaved}
            signInProvider={signInProvider}
          />
          <UserDeletionForm />
        </main>
      )}

      {savedStatus === MODE.SUCCESS && (
        <div className="grow bg-white md:bg-mm-neutral-100">
          <SaveSuccess onReset={resetStatus} />
        </div>
      )}
      {savedStatus === MODE.FAIL && (
        <div className="grow bg-white md:bg-mm-neutral-100">
          <SaveFailed onReset={resetStatus} />
        </div>
      )}
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<ProfileProps> =
  redirectToLoginWhileUnauthed()<ProfileProps>(async ({ req, res, user }) => {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)

    const signInProvider = user?.firebase?.sign_in_provider

    const headerData = await fetchShellHeaderData({
      logFields: getLogTraceObject(req),
    })

    return {
      props: {
        signInProvider: signInProvider,
        headerData,
      },
    }
  })

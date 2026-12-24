import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { getLogTraceObject } from '@/utils/log/trace'

import FormWrapper from '../../components/common/form-wrapper'
import { Typography } from '../../components/ui/typography'
import MainForm from '../../modules/authentication/components/password/update-password-form'
import useMembershipRequired from '../../modules/membership/use-membership-required'
import { setPageCache } from '../../utils/cache-setting'
import redirectToLoginWhileUnauthed from '../../utils/server-side-only/redirect-to-login-while-unauthed'

type UpdatePasswordPageProps = Record<string, unknown> & {
  headerData: ShellHeaderData
}

export default function UpdatePassword({
  headerData,
}: UpdatePasswordPageProps) {
  useMembershipRequired()

  return (
    <PageShell
      head={{ robotsMetaContent: 'noindex, nofollow' }}
      headerData={headerData}
      withIdleTimeout={false}
    >
      <div className="grow bg-white md:bg-mm-neutral-100">
        <main className="flex flex-col items-center">
          <FormWrapper>
            <Typography
              as="p"
              className="leading-normal font-medium text-mm-neutral-800"
              variant="h3"
            >
              變更密碼
            </Typography>
            <MainForm />
          </FormWrapper>
        </main>
      </div>
    </PageShell>
  )
}

export const getServerSideProps: GetServerSideProps<UpdatePasswordPageProps> =
  redirectToLoginWhileUnauthed()<UpdatePasswordPageProps>(async ({
    req,
    res,
    user,
  }) => {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)

    const signInProvider = user?.firebase?.sign_in_provider

    if (signInProvider !== 'password') {
      return {
        redirect: { statusCode: 307, destination: '/profile' },
      }
    }

    const headerData = await fetchShellHeaderData({
      logFields: getLogTraceObject(req),
    })

    return {
      props: {
        headerData,
      },
    }
  })

import type { NextRouter } from 'next/router'

export const getLoginHref = (
  router: Pick<NextRouter, 'pathname' | 'query' | 'asPath'>
) => {
  const pathname = router.pathname

  // 404 是 auto-export 頁，SSR 的 asPath 被 Next 固定成 /404，client 端則是使用者真正打的網址，
  // asPath 會造成 hydration mismatch。登入後導回一個不存在的網址，本來就沒意義，所以固定回首頁。
  if (pathname === '/404') {
    return {
      pathname: '/login',
      query: {
        destination: '/',
      },
    }
  }

  if (pathname === '/login') {
    const queryParam = router.query
    let destination = queryParam.destination

    if (Array.isArray(destination)) {
      destination = destination.join(',')
    }

    if (destination) {
      return {
        pathname: '/login',
        query: {
          ...queryParam,
        },
      }
    } else {
      return {
        pathname: '/login',
        query: {
          destination: '/',
          ...queryParam,
        },
      }
    }
  } else {
    const urlObject = new URL(
      router.asPath,
      'https://www.google.com' /** sample base */
    )
    const searchParams = Object.fromEntries(urlObject.searchParams.entries())

    return {
      pathname: '/login',
      query: {
        destination: urlObject.pathname, // avoid dynamic route repreentaion, e.g., /story/[slug]
        ...searchParams,
      },
    }
  }
}

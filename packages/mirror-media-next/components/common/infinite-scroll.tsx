import type { ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

type InfiniteScrollProps<T> = {
  initialList?: T[]
  renderAmount: number
  fetchListInPage: (page: number) => Promise<T[] | undefined | null>
  children: (items: T[]) => ReactNode
  fetchCount: number
  loader: ReactNode
}

export default function InfiniteScrollList<T>({
  initialList = [],
  renderAmount,
  fetchListInPage,
  children,
  fetchCount,
  loader,
}: InfiniteScrollProps<T>) {
  const [dataList, setDataList] = useState([...initialList])
  // A non-empty server response already counts as page one.
  const initialPage = initialList.length ? 1 : 0

  const [fetchPage, setFetchPage] = useState(initialPage)

  const [renderCount, setRenderCount] = useState(renderAmount)

  const renderList = dataList.slice(0, renderCount)
  const [isLoading, setIsLoading] = useState(false)

  const hasUnfetchedData =
    renderCount < dataList.length || fetchPage < fetchCount
  // Prefetch when at most one batch remains in the local buffer.
  const isNotEnoughToRender =
    fetchPage < fetchCount && dataList.length - renderCount <= renderAmount

  const handleLoadMore = useCallback(() => {
    if (isLoading) {
      return
    }

    if (isNotEnoughToRender) {
      const newPage = fetchPage + 1
      setIsLoading(true)
      fetchListInPage(newPage).then((newList) => {
        if (newList && Array.isArray(newList)) {
          setDataList((oldList) => [...oldList, ...newList])
        }
        setFetchPage(newPage)
        setIsLoading(false)
      })
    }
    setRenderCount((pre) => pre + renderAmount)
  }, [fetchListInPage, fetchPage, renderAmount, isLoading, isNotEnoughToRender])
  const loaderRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const callback: IntersectionObserverCallback = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (hasUnfetchedData) {
            handleLoadMore()
          } else {
            observer.unobserve(entry.target)
          }
        }
      })
    }
    const observer = new IntersectionObserver(callback, {
      root: null,
      rootMargin: '0px',
      threshold: 0,
    })
    if (loaderRef.current) observer.observe(loaderRef.current)

    return () => observer.disconnect()
  }, [hasUnfetchedData, handleLoadMore])

  return (
    <div>
      {children(renderList)}

      <div ref={loaderRef}>{hasUnfetchedData && loader}</div>
    </div>
  )
}

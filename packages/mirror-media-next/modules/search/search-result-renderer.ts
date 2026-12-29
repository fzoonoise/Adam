import { z } from 'zod'

import { DEFAULT_OG_IMAGE_URL } from '@/constants'
import { pickDisplaySection } from '@/modules/list-article/list-article-data'
import type { ArticleListItemData } from '@/modules/list-article/list-article-types'
import { misoUrlSchema } from '@/utils/miso'
import { transformTimeDataIntoDotFormat } from '@/utils/time'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

import type { MisoLayout } from './search-types'

const searchProductSchema = z.object({
  product_id: z.string().min(1),
  title: z.string().refine((value) => value.trim().length > 0),
  url: misoUrlSchema,
  cover_image: misoUrlSchema.nullish().catch(null),
  published_at: z.union([z.string(), z.number()]).nullish().catch(null),
  snippet: z.string().nullish().catch(null),
  /** [sectionName, sectionSlug] */
  tags: z.array(z.string()).nullish().catch(null),
})
const productsSchema = z.array(z.unknown())

// The SDK inserts these strings as HTML. Keep text and attribute values inert.
function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function renderSnippet(text: string) {
  // Keep simple highlights without passing through attributes or other markup.
  return escapeHtml(text).replace(/&lt;(\/?(?:mark|em|b|strong))&gt;/gi, '<$1>')
}

/**
 * Miso `tags` 是重複的 `[name, slug]`。一組就只有一個 section；
 * 多組時交給 `pickDisplaySection` 跳過 marketing。
 */
function sectionsFromSearchTags(
  tags: string[] | undefined
): ArticleListItemData['sections'] {
  const sections: ArticleListItemData['sections'] = []
  const values = tags ?? []

  for (let index = 0; index < values.length; index += 2) {
    const name = values[index] ?? ''
    const slug = values[index + 1]
    sections.push({ name, slug: slug ?? null })
    if (slug === undefined) {
      break
    }
  }

  return sections
}

/**
 * 一列的 markup 要跟 `modules/list-article/components/article-list-item.tsx` 對齊。
 * 兩邊沒辦法共用：那支是 React 元件，這裡 Miso 只收 HTML 字串，所以改版面時兩邊都要動。
 */
export function renderProduct(
  _layout: MisoLayout,
  _state: unknown,
  input: unknown
) {
  const { data: product } = monitorZodSafeParse(searchProductSchema, input, {
    boundary: 'miso:search:product',
    schemaName: 'searchProductSchema',
  })
  if (!product) return ''
  const title = escapeHtml(product.title)
  const sectionName =
    pickDisplaySection(sectionsFromSearchTags(product.tags ?? undefined))
      ?.name ?? ''
  const publishedDate = transformTimeDataIntoDotFormat(
    String(product.published_at ?? '')
  )
  const href = escapeHtml(product.url)

  return `
    <a
      class="relative block hover:no-underline sm:flex sm:items-center sm:gap-mm-xl"
      data-role="item"
      data-miso-product-id="${escapeHtml(product.product_id)}"
      data-story-list="search_list"
      href="${href}"
    >
      <div class="relative mb-mm-l aspect-[330/220] w-full overflow-hidden sm:mb-0 sm:aspect-auto sm:h-[127px] sm:w-[179px] sm:shrink-0">
        <img
          class="h-full w-full object-cover"
          src="${escapeHtml(product.cover_image ?? DEFAULT_OG_IMAGE_URL)}"
          alt="${title}"
          loading="lazy"
        />
      </div>
      ${
        sectionName
          ? `<span class="m-0 font-mm-sans text-mm-subtitle absolute top-0 left-0 flex h-6 items-center bg-mm-base-600 px-2.5 text-mm-second-100 sm:hidden">${escapeHtml(sectionName)}</span>`
          : ''
      }
      <div>
        <h2 class="m-0 font-mm-sans text-mm-h5 mb-mm-l line-clamp-2 text-mm-neutral-800 sm:mb-1">${
          title
        }</h2>
        <span class="m-0 font-mm-sans text-mm-caption-l block text-[#a1a1a1] sm:text-mm-caption-s sm:text-mm-neutral-700">${
          publishedDate ?? ''
        }</span>
        <p class="m-0 font-mm-body text-mm-body-s hidden text-mm-neutral-500 sm:line-clamp-2">${renderSnippet(
          product.snippet ?? ''
        )}</p>
      </div>
    </a>`
}

export function renderList(
  layout: MisoLayout,
  state: unknown,
  products: unknown
) {
  return `<div class="flex flex-col gap-mm-2xl" data-role="list">${layout.templates.items(
    layout,
    state,
    products
  )}</div>`
}

export function renderItems(
  layout: MisoLayout,
  state: unknown,
  products: unknown
) {
  const { data } = monitorZodSafeParse(productsSchema, products, {
    boundary: 'miso:search:items',
    schemaName: 'productsSchema',
  })
  if (!data) return ''
  return data
    .map((item) => {
      const html = layout.templates.product(layout, state, item)
      return html ? `<div>${html}</div>` : ''
    })
    .join('')
}

export function insertSortElement(html: string) {
  return html.replace(
    '<miso-facets></miso-facets>',
    `<div class="miso-hybrid-search-combo__search-results-filters__right"><div class="miso-hybrid-search-combo__search-results-filters__sort-header">Sort</div><miso-sort></miso-sort></div>`
  )
}

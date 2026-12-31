import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  articleDateSchema,
  articleImageSchema,
  articleLinkSchema,
} from './static-article.schema.ts'

test('article links require readable text and preserve the original title', () => {
  const title = '  A title  '
  const valid = { slug: 'news', title }
  assert.deepEqual(articleLinkSchema.parse({ slug: ' news ', title }), valid)
  for (const field of ['slug', 'title']) {
    for (const value of [null, undefined, '', '  ', '\t', 42]) {
      assert.equal(
        articleLinkSchema.safeParse({ ...valid, [field]: value }).success,
        false
      )
    }
  }
})

test('invalid optional dates and image sizes do not discard the article', () => {
  const schema = articleLinkSchema.extend({
    publishedDate: articleDateSchema,
    heroImage: articleImageSchema,
  })
  const post = { slug: 'news', title: 'News' }
  const article = schema.parse({
    ...post,
    publishedDate: 'invalid',
    heroImage: {
      resized: { w480: null, w800: ' /news.jpg ', original: ' ', w1200: false },
      resizedWebp: null,
    },
  })
  assert.equal(article.publishedDate, null)
  assert.deepEqual(article.heroImage?.resized, { w800: '/news.jpg' })
  assert.equal(article.heroImage?.resizedWebp, null)
  assert.equal(schema.parse({ ...post, heroImage: false }).heroImage, null)
  assert.equal(schema.parse(post).slug, post.slug)
  const date = '2026-12-31T00:00:00Z'
  assert.equal(articleDateSchema.parse(date), date)
})

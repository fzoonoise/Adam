import assert from 'node:assert/strict'
import { test } from 'node:test'

import { toDraftContentState } from './story-content.ts'

test('legacy blocks keep their text and get stable, non-conflicting keys', () => {
  const input = {
    blocks: [{ text: 'First' }, { key: 'legacy-0', text: 'Second' }],
    entityMap: {},
  }
  const { blocks } = toDraftContentState(input, 'brief')
  assert.deepEqual(
    blocks.map(({ text }) => text),
    ['First', 'Second']
  )
  assert.equal(blocks[0].type, 'unstyled')
  assert.ok(blocks[0].key)
  assert.notEqual(blocks[0].key, blocks[1].key)
  assert.equal(blocks[1].key, 'legacy-0')
  assert.deepEqual(toDraftContentState(input, 'brief').blocks, blocks)
})

test('legacy entities retain links and embeds without accepting invalid references', () => {
  const entityRanges = ['0', 1, '', null, '2', '0.5'].map((key, offset) => ({
    offset,
    length: 1,
    key,
  }))
  const { entityMap, blocks } = toDraftContentState(
    {
      blocks: [{ text: 'sample', entityRanges }],
      entityMap: [
        {
          type: 'LINK',
          mutability: 'mutable',
          data: { url: '/story/example' },
        },
        { type: 'EMBED', mutability: 'IMMUTABLE' },
      ],
    },
    'content'
  )
  assert.deepEqual(
    blocks[0].entityRanges.map(({ key }) => key),
    [0, 1]
  )
  assert.equal(entityMap[0].mutability, 'MUTABLE')
  assert.deepEqual(entityMap[0].data, { url: '/story/example' })
  assert.deepEqual(entityMap[1].data, {})
})

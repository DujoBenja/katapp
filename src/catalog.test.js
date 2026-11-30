import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildCategoryTree, categoryLabel, featuredFields } from './catalog.js'

const drinks = { id: 'c1', name: 'Pića', parent_id: null }
const cleaning = { id: 'c2', name: 'Sredstva za čišćenje', parent_id: null }
const beer = { id: 's1', name: 'Pivo', parent_id: 'c1' }
const wine = { id: 's2', name: 'Vino', parent_id: 'c1' }

test('buildCategoryTree nests subcategories under their parent', () => {
  const tree = buildCategoryTree([drinks, beer, cleaning, wine])

  assert.deepEqual(
    tree.map((c) => c.name),
    ['Pića', 'Sredstva za čišćenje']
  )
  assert.deepEqual(
    tree[0].children.map((s) => s.name),
    ['Pivo', 'Vino']
  )
  assert.deepEqual(tree[1].children, [])
})

test('buildCategoryTree keeps category fields and does not mutate its input', () => {
  const withImage = { ...drinks, image_url: 'https://example.test/pica.jpg' }
  const [node] = buildCategoryTree([withImage, beer])

  assert.equal(node.image_url, 'https://example.test/pica.jpg')
  assert.equal('children' in withImage, false)
})

test('buildCategoryTree returns an empty list when there are no categories', () => {
  assert.deepEqual(buildCategoryTree([]), [])
})

test('categoryLabel shows the parent before a subcategory', () => {
  assert.equal(categoryLabel({ name: 'Pivo', parent: { name: 'Pića' } }), 'Pića › Pivo')
})

test('categoryLabel shows only the name for a top-level category', () => {
  assert.equal(categoryLabel({ name: 'Pića', parent: null }), 'Pića')
  assert.equal(categoryLabel({ name: 'Pića' }), 'Pića')
})

test('categoryLabel is empty for a product without a category', () => {
  assert.equal(categoryLabel(null), '')
  assert.equal(categoryLabel(undefined), '')
})

test('featuredFields stamps the current time when a product is first starred', () => {
  const before = Date.now()
  const fields = featuredFields(true, null)
  const after = Date.now()

  assert.equal(fields.is_featured, true)
  const stamped = Date.parse(fields.featured_at)
  assert.ok(stamped >= before && stamped <= after, `unexpected featured_at: ${fields.featured_at}`)
})

test('featuredFields keeps the original star time when a featured product is saved again', () => {
  const starredEarlier = '2026-10-07T18:58:18.000Z'

  assert.deepEqual(featuredFields(true, starredEarlier), {
    is_featured: true,
    featured_at: starredEarlier,
  })
})

test('featuredFields clears the star time when a product is unstarred', () => {
  assert.deepEqual(featuredFields(false, '2026-10-07T18:58:18.000Z'), {
    is_featured: false,
    featured_at: null,
  })
})

test('featuredFields treats a missing flag as not featured', () => {
  assert.deepEqual(featuredFields(undefined, null), { is_featured: false, featured_at: null })
})

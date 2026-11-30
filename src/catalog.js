// Pure catalogue rules. No Supabase or React imports, so this module can be
// unit-tested on its own (see catalog.test.js).

// Top-level categories, each with its `children` (subcategories). Input order is
// kept, and listCategories() returns rows sorted by name, so both levels are too.
export function buildCategoryTree(categories) {
  const top = categories.filter((c) => !c.parent_id)
  return top.map((c) => ({
    ...c,
    children: categories.filter((s) => s.parent_id === c.id),
  }))
}

// "Kategorija › Potkategorija" label for a product's embedded category.
export function categoryLabel(category) {
  if (!category) return ''
  return category.parent?.name ? `${category.parent.name} › ${category.name}` : category.name
}

// is_featured + featured_at for a write; keeps the original star time when an
// already-featured product is saved again, so it doesn't jump back to first place.
export function featuredFields(isFeatured, previousFeaturedAt) {
  return {
    is_featured: !!isFeatured,
    featured_at: isFeatured ? previousFeaturedAt || new Date().toISOString() : null,
  }
}

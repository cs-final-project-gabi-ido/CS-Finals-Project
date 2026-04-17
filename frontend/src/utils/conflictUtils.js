export function isConflictForAdminReview(tag = {}) {
  const firstTag = tag.label_first_tagger
  const secondTag = tag.label_second_tagger

  const hasLabelConflict = Boolean(firstTag && secondTag && firstTag !== secondTag)
  const hasUnsure = firstTag === 'UNSURE' || secondTag === 'UNSURE'

  return hasLabelConflict || hasUnsure
}

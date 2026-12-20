import assert from 'node:assert/strict'
import test from 'node:test'
import { getPremiumTitle, isPremiumTitleRestricted, PREMIUM_TITLE_ALLOWLIST } from '../src/lib/premium-titles.ts'
test('the protected catalog contains exactly the nine approved movie TMDB IDs', () => {
  assert.deepEqual(
    PREMIUM_TITLE_ALLOWLIST.map(({ tmdbId }) => tmdbId),
    [1003596, 969681, 1153576, 1170608, 155, 129, 603, 157336, 27205],
  )
  assert.ok(PREMIUM_TITLE_ALLOWLIST.every(({ mediaType }) => mediaType === 'movie'))
})

test('each allowlisted title is restricted for free and passes for Premium', () => {
  for (const title of PREMIUM_TITLE_ALLOWLIST) {
    assert.equal(isPremiumTitleRestricted(title.mediaType, title.tmdbId, 'free'), true)
    assert.equal(isPremiumTitleRestricted(title.mediaType, title.tmdbId, 'premium'), false)
  }
})

test('matching is exact by media type and TMDB ID', () => {
  assert.equal(getPremiumTitle('movie', 155)?.title, 'The Dark Knight')
  assert.equal(getPremiumTitle('tv', 155), undefined)
  assert.equal(getPremiumTitle('movie', 156), undefined)
  assert.equal(isPremiumTitleRestricted('tv', 155, 'free'), false)
  assert.equal(isPremiumTitleRestricted('movie', 156, 'free'), false)
})

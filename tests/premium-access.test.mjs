import assert from 'node:assert/strict'
import test from 'node:test'
import { getPremiumTitleDenial } from '../src/lib/premium-titles.ts'

test('conta autenticada e verificada sem o cargo é negada nos títulos protegidos', () => {
  const denial = getPremiumTitleDenial('movie', 1003596, {
    plan: 'free',
    premiumEnabled: true,
    authenticated: true,
    verified: true,
  })

  assert.deepEqual(denial, {
    error: '“Avengers: Doomsday” exige o plano Premium para reprodução.',
    code: 'PREMIUM_TITLE_REQUIRED',
    verificationState: 'role_missing',
    requiredPlan: 'premium',
    mediaType: 'movie',
    tmdbId: 1003596,
    title: 'Avengers: Doomsday',
  })
})

test('conta grátis mantém acesso aos títulos que não estão na lista Premium', () => {
  assert.equal(getPremiumTitleDenial('movie', 238, {
    plan: 'free',
    premiumEnabled: true,
    authenticated: false,
    verified: false,
  }), null)
})

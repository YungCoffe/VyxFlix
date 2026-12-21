import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ANILIST_ENDPOINT,
  ANILIST_RESULT_LIMIT,
  fetchAniListCatalog,
  normalizeSearchQuery,
  parseAniListResponse,
} from '../src/lib/anilist-core.mjs'

const anime = (id, overrides = {}) => ({
  id,
  isAdult: false,
  title: { english: `Anime ${id}`, romaji: `Romaji ${id}`, native: null },
  description: 'Uma <b>descrição</b> de teste',
  coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large.jpg' },
  seasonYear: 2024,
  format: 'TV',
  status: 'FINISHED',
  genres: ['Ação', 'Fantasia'],
  averageScore: 84,
  siteUrl: 'javascript:alert(1)',
  ...overrides,
})

test('normaliza metadados e constrói link oficial sem confiar no siteUrl', () => {
  const [entry] = parseAniListResponse({ data: { Page: { media: [anime(42)] } } })
  assert.equal(entry.title, 'Anime 42')
  assert.equal(entry.description, 'Uma descrição de teste')
  assert.equal(entry.infoUrl, 'https://anilist.co/anime/42')
  assert.equal(entry.score, 84)
  assert.equal(entry.image, 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large.jpg')
})

test('descarta IDs inválidos e imagens de hosts arbitrários', () => {
  const entries = parseAniListResponse({ data: { Page: { media: [
    anime(-2), anime(3, { coverImage: { large: 'https://attacker.example/img.jpg' } }),
  ] } } })
  assert.equal(entries.length, 1)
  assert.equal(entries[0].image, null)
})

test('valida envelope upstream e limita resultados ao teto configurado', () => {
  assert.throws(() => parseAniListResponse({ errors: [{ message: 'bad query' }], data: { Page: { media: [anime(1)] } } }))
  assert.throws(() => parseAniListResponse({ data: { Page: { media: 'not-an-array' } } }))
  const media = Array.from({ length: 30 }, (_, index) => anime(index + 1))
  assert.equal(parseAniListResponse({ data: { Page: { media } } }).length, ANILIST_RESULT_LIMIT)
})

test('limpa, limita e trata busca vazia sem criar destino externo', () => {
  assert.equal(normalizeSearchQuery('  Naruto  '), 'Naruto')
  assert.equal(normalizeSearchQuery('  '), null)
  assert.equal(normalizeSearchQuery('a'.repeat(100)).length, 80)
  assert.equal(normalizeSearchQuery(null), null)
})

test('consulta apenas endpoint fixo, via POST, e aplica timeout/cache no-store', async () => {
  let requestedUrl
  let options
  const items = await fetchAniListCatalog('Naruto', async (url, init) => {
    requestedUrl = url
    options = init
    return { ok: true, json: async () => ({ data: { Page: { media: [anime(7)] } } }) }
  })
  assert.equal(requestedUrl, ANILIST_ENDPOINT)
  assert.equal(options.method, 'POST')
  assert.equal(options.cache, 'no-store')
  assert.equal(options.body.includes('Naruto'), true)
  assert.equal(items[0].id, 7)
})

test('não exibe conteúdo adulto ou sem classificação', () => {
  const items = parseAniListResponse({ data: { Page: { media: [anime(1), anime(2, { isAdult: true }), anime(3, { isAdult: null })] } } })
  assert.deepEqual(items.map(item => item.id), [1])
})

test('falhas HTTP, timeout e JSON inválido são propagados', async () => {
  await assert.rejects(fetchAniListCatalog(null, async () => ({ ok: false, status: 503 })))
  await assert.rejects(fetchAniListCatalog(null, async () => { throw new Error('timeout') }))
  await assert.rejects(fetchAniListCatalog(null, async () => ({ ok: true, json: async () => { throw new Error('bad json') } })))
})

test('campos opcionais ausentes não quebram a renderização', () => {
  const [item] = parseAniListResponse({ data: { Page: { media: [anime(5, { title: { romaji: 'Teste' }, description: null, coverImage: null, seasonYear: null, averageScore: null, genres: null })] } } })
  assert.equal(item.title, 'Teste')
  assert.equal(item.description, '')
  assert.equal(item.image, null)
  assert.deepEqual(item.genres, [])
})

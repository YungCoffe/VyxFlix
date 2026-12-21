const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

function loadTypescript(filename, mocks = {}) {
  const full = path.resolve(__dirname, filename)
  const source = fs.readFileSync(full, 'utf8')
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText
  const mod = new Module(full, module)
  mod.filename = full
  mod.paths = Module._nodeModulePaths(path.dirname(full))
  const original = mod.require.bind(mod)
  mod.require = name => Object.prototype.hasOwnProperty.call(mocks, name) ? mocks[name] : original(name)
  mod._compile(js, full)
  return mod.exports
}

function route({ catalog = async () => [{ id: 1 }], limited = false } = {}) {
  return loadTypescript('../src/app/api/anilist/route.ts', {
    'next/server': { NextResponse: { json: (body, init = {}) => ({ body, status: init.status || 200, headers: init.headers }) } },
    '@/lib/anilist-core.mjs': { fetchAniListCatalog: catalog, normalizeSearchQuery: q => (q || '').trim().slice(0, 80) || null },
    '@/lib/rate-limit': { getClientIp: () => 'test', rateLimit: () => ({ ok: !limited, resetAt: Date.now() + 5000 }) },
  }).GET
}

test('rota entrega resultados e normaliza a consulta', async () => {
  let received
  const get = route({ catalog: async q => { received = q; return [{ id: 7 }] } })
  const res = await get(new Request('http://localhost/api/anilist?q=%20Naruto%20'))
  assert.equal(received, 'Naruto')
  assert.equal(res.status, 200)
  assert.equal(res.body.sourceAvailable, true)
  assert.deepEqual(res.body.items, [{ id: 7 }])
  assert.equal(res.headers['Cache-Control'], 'no-store')
})

test('rota retorna estado indisponível sem derrubar a página', async () => {
  const get = route({ catalog: async () => { throw new Error('falha remota') } })
  const res = await get(new Request('http://localhost/api/anilist'))
  assert.equal(res.status, 200)
  assert.deepEqual(res.body, { items: [], sourceAvailable: false })
})

test('rota recusa excesso antes de consultar a API externa', async () => {
  let called = false
  const get = route({ limited: true, catalog: async () => { called = true; return [] } })
  const res = await get(new Request('http://localhost/api/anilist'))
  assert.equal(res.status, 429)
  assert.equal(called, false)
  assert.ok(Number(res.headers['Retry-After']) >= 1)
})

test('interface inicial renderiza busca e aviso de catálogo informativo', () => {
  const { AniListDiscovery } = loadTypescript('../src/components/anilist-discovery.tsx')
  const html = renderToStaticMarkup(React.createElement(AniListDiscovery))
  assert.match(html, /Catálogo AniList/)
  assert.match(html, /Buscar no AniList/)
  assert.match(html, /Ver populares/)
  assert.match(html, /disponibilidade\/áudio não verificados/)
  assert.match(html, /Esta seção não fornece nem inicia reprodução/)
})

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('./worker.mjs', import.meta.url), 'utf8');
const executable = source
  .replace(/^import website from .*;\n/m, '')
  .replace(/^import \{ DurableObject \} from .*;\n/m, '')
  .replace(/^export \{.*\n/m, '')
  .replace('export default {', 'const worker = {')
  .replace('export class VyxFlixGateway', 'class VyxFlixGateway')
  + '\nglobalThis.__gateway = { VyxFlixGateway, worker };';

const BOT_ID = 'bot-authenticated-id';
const TARGET = {
  guild: '1558573822507090012',
  channel: '1582930063676936253',
  message: '1582941233225932834',
};
const OLD_PATH = `/api/v10/channels/${TARGET.channel}/messages/${TARGET.message}`;
const MARKER_PREFIX = 'VYXFLIX_PANEL_PUBLISH_20261217_V1:';

function makeHarness({
  authorId = BOT_ID,
  ambiguousPostOnce = false,
  applyAmbiguousPost = true,
  failVerifyOnce = false,
  listUnavailableOnce = false,
  listUnavailableAfterPost = false,
  changeOldAuthorBeforeDelete = false,
  corruptNewPanel = false,
  oldStatus = 200,
} = {}) {
  const storageValues = new Map();
  const requests = [];
  const log = [];
  const oldPanel = {
    id: TARGET.message,
    author: { id: authorId },
    content: 'Painel anterior',
    attachments: [],
    embeds: [{ title: 'Painel anterior', image: { url: 'https://cdn.discordapp.com/old-panel.png' } }],
    components: [{ type: 1, components: [
      { type: 2, style: 5, label: 'Acessar VyxFlix', url: 'https://vyxflix.example/' },
      { type: 2, style: 5, label: 'Conectar Discord', url: 'https://vyxflix.example/connect' },
    ] }],
  };
  const messages = new Map([[TARGET.message, structuredClone(oldPanel)]]);
  let ambiguousLeft = ambiguousPostOnce ? 1 : 0;
  let verifyFailureLeft = failVerifyOnce ? 1 : 0;
  let listFailureLeft = listUnavailableOnce ? 1 : 0;
  let changedOldAuthor = false;
  let nextMessageId = 3000000000000000000n;

  class DurableObjectMock {
    constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  }
  class WebSocketMock {
    static CONNECTING = 0;
    static OPEN = 1;
    constructor() { this.readyState = WebSocketMock.CONNECTING; }
    addEventListener() {}
  }

  const ctx = {
    storage: {
      async get(key) { return storageValues.get(key); },
      async put(key, value) { storageValues.set(key, structuredClone(value)); },
      async getAlarm() { return null; },
      async setAlarm() {},
    },
    blockConcurrencyWhile(promise) { this.ready = promise; },
    waitUntil() {},
  };

  function jsonError(status, message = 'upstream response') {
    return Response.json({ message }, { status });
  }
  function notFound() { return jsonError(404, 'not found'); }
  async function fakeFetch(url, init = {}) {
    const parsed = new URL(url);
    const path = parsed.pathname;
    const method = init.method ?? 'GET';
    const body = init.body ? JSON.parse(init.body) : undefined;
    requests.push({ path, method, headers: init.headers ?? {}, body });
    if (init.headers?.Authorization !== 'Bot test-token') throw new Error('missing runtime authorization');

    if (path === '/api/v10/users/@me') return Response.json({ id: BOT_ID });
    if (path === `/api/v10/channels/${TARGET.channel}`) {
      return Response.json({ id: TARGET.channel, guild_id: TARGET.guild });
    }
    if (path === OLD_PATH) {
      const stored = messages.get(TARGET.message);
      if (method === 'GET') {
        if (!stored || oldStatus !== 200) return jsonError(stored ? oldStatus : 404, 'legacy panel unavailable');
        if (changeOldAuthorBeforeDelete && !changedOldAuthor
          && [...messages.keys()].some(id => id !== TARGET.message)) {
          stored.author.id = 'different-user';
          changedOldAuthor = true;
        }
        return Response.json(structuredClone(stored));
      }
      if (method === 'DELETE') {
        if (!stored) return notFound();
        messages.delete(TARGET.message);
        return new Response(null, { status: 204 });
      }
      throw new Error(`unexpected ${method} on old panel`);
    }
    if (path === `/api/v10/channels/${TARGET.channel}/messages` && method === 'POST') {
      const stateAtPost = storageValues.get('panelPublishMigration');
      assert.equal(stateAtPost?.phase, 'posting', 'one-shot state must be durable before POST');
      assert.match(body.nonce, /^[a-f0-9]{25}$/);
      assert.equal(body.enforce_nonce, true);
      assert.equal(body.embeds[0].footer.text, `${MARKER_PREFIX}${body.nonce}`);
      assert.equal(body.content, '');
      assert.equal(body.embeds.length, 1);
      assert.equal(body.embeds[0].title, 'VyxFlix Premium');
      assert.equal(body.embeds[0].image.url, 'https://vyxflix.pages.dev/vyxflix-banner-painel.png');
      assert.match(body.embeds[0].description, /Adquirir Premium/);
      assert.match(body.embeds[0].description, /não é Nitro/);
      assert.match(body.embeds[0].description, /idioma original/);
      assert.match(body.embeds[0].description, /legendas não está confirmada/);
      assert.doesNotMatch(body.embeds[0].description, /gr[aá]tis|gratuito|checkout/i);
      const buttons = body.components.flatMap(row => row.components);
      assert.deepEqual(buttons.map(button => button.label), ['Acessar VyxFlix', 'Conectar Discord']);
      assert.deepEqual(buttons.map(button => button.url), [
        'https://vyxflix.example/', 'https://vyxflix.example/connect',
      ]);
      assert.equal(requests.filter(request => request.method === 'POST'
        && request.path === `/api/v10/channels/${TARGET.channel}/messages`).length, 1);
      const id = String(nextMessageId++);
      const published = {
        id,
        author: { id: BOT_ID },
        content: body.content,
        embeds: body.embeds,
        components: body.components,
      };
      if (corruptNewPanel) published.embeds[0].title = 'Painel adulterado';
      if (ambiguousLeft) {
        ambiguousLeft -= 1;
        if (applyAmbiguousPost) messages.set(id, structuredClone(published));
        return jsonError(502, 'outcome uncertain');
      }
      messages.set(id, structuredClone(published));
      return Response.json(structuredClone(published));
    }
    const byId = path.match(new RegExp(`^/api/v10/channels/${TARGET.channel}/messages/([^/]+)$`));
    if (byId) {
      const stored = messages.get(byId[1]);
      if (!stored) return notFound();
      if (method !== 'GET') throw new Error(`unexpected ${method} for message ID`);
      if (byId[1] !== TARGET.message && verifyFailureLeft) {
        verifyFailureLeft -= 1;
        return jsonError(503, 'verification unavailable');
      }
      return Response.json(structuredClone(stored));
    }
    if (path === `/api/v10/channels/${TARGET.channel}/messages` && parsed.searchParams.has('limit')) {
      if (listFailureLeft && (!listUnavailableAfterPost || posts({ requests }).length > 0)) {
        listFailureLeft -= 1;
        return jsonError(503, 'history unavailable');
      }
      return Response.json([...messages.values()].map(value => structuredClone(value)));
    }
    // URL.pathname does not include the query string; handle collection-history requests here.
    if (path === `/api/v10/channels/${TARGET.channel}/messages` && method === 'GET') {
      if (listFailureLeft && (!listUnavailableAfterPost || posts({ requests }).length > 0)) {
        listFailureLeft -= 1;
        return jsonError(503, 'history unavailable');
      }
      return Response.json([...messages.values()].map(value => structuredClone(value)));
    }
    throw new Error(`unexpected request: ${method} ${path}${parsed.search}`);
  }

  const sandbox = {
    DurableObject: DurableObjectMock,
    WebSocket: WebSocketMock,
    website: { fetch: async () => new Response('site') },
    fetch: fakeFetch,
    crypto: { randomUUID: () => '01234567-89ab-cdef-0123-456789abcdef' },
    console: { log: (...args) => log.push(args.join(' ')), error: (...args) => log.push(args.join(' ')) },
    Response,
    Request,
    URL,
    AbortController,
    AbortSignal,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };
  vm.runInNewContext(executable, sandbox, { filename: 'worker.mjs' });
  const { VyxFlixGateway, worker } = sandbox.__gateway;
  const instance = new VyxFlixGateway(ctx, { DISCORD_BOT_TOKEN: 'test-token' });

  return {
    instance, worker, ctx, requests, storageValues, log, messages,
    async ready() { await ctx.ready; },
  };
}

async function invoke(harness) {
  await harness.ready();
  const body = await harness.instance.runMaintenance();
  const response = Response.json(body, { status: body.status === 'ok' ? 200 : 503 });
  return { response, body: await response.json() };
}

function posts(harness) {
  return harness.requests.filter(request => request.method === 'POST'
    && request.path === `/api/v10/channels/${TARGET.channel}/messages`);
}
function deletes(harness) {
  return harness.requests.filter(request => request.method === 'DELETE');
}
function assertNoLegacyEdits(harness) {
  assert.equal(harness.requests.some(request => request.method === 'PATCH'), false);
}
function assertNoMemberOrRolePrechecks(harness) {
  assert.equal(harness.requests.some(request => /\/guilds\/.*\/(members|roles)/.test(request.path)), false);
}
function assertVerifiedBeforeDelete(harness) {
  const deleteIndex = harness.requests.findIndex(request => request.method === 'DELETE');
  const newId = harness.storageValues.get('panelPublishMigration').messageId;
  const verifiedIndex = harness.requests.findIndex((request, index) => index < deleteIndex
    && request.method === 'GET'
    && request.path === `/api/v10/channels/${TARGET.channel}/messages/${newId}`);
  assert.ok(deleteIndex >= 0);
  assert.ok(verifiedIndex >= 0, 'new panel GET verification precedes legacy deletion');
  const oldGetBeforeDelete = harness.requests.findIndex((request, index) => index < deleteIndex
    && index > verifiedIndex && request.method === 'GET' && request.path === OLD_PATH);
  assert.ok(oldGetBeforeDelete >= 0, 'legacy author rechecked immediately before deletion');
}

test('publica uma mensagem nova, preserva botões/banner, valida autoria e só então apaga a antiga', async () => {
  const harness = makeHarness();
  const result = await invoke(harness);
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.body, { status: 'ok' });
  assert.equal(harness.messages.size, 1);
  assert.equal(harness.messages.has(TARGET.message), false);
  assert.equal(harness.storageValues.get('panelPublishMigration').phase, 'complete');
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 1);
  assertNoLegacyEdits(harness);
  assertNoMemberOrRolePrechecks(harness);
  assertVerifiedBeforeDelete(harness);
  const published = harness.messages.get(harness.storageValues.get('panelPublishMigration').messageId);
  assert.equal(published.author.id, BOT_ID);
  assert.equal(published.embeds[0].image.url, 'https://vyxflix.pages.dev/vyxflix-banner-painel.png');
  assert.deepEqual(published.components[0].components.map(button => button.url), [
    'https://vyxflix.example/', 'https://vyxflix.example/connect',
  ]);

  const count = harness.requests.length;
  const retry = await invoke(harness);
  assert.equal(retry.response.status, 200);
  assert.equal(harness.requests.length, count, 'completed retry is dormant and makes no external requests');
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 1);
});

test('resposta ambígua após POST recupera pelo marcador e não repete publicação', async () => {
  const harness = makeHarness({ ambiguousPostOnce: true, applyAmbiguousPost: true });
  const result = await invoke(harness);
  assert.equal(result.response.status, 200);
  assert.equal(harness.storageValues.get('panelPublishMigration').phase, 'complete');
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 1);
});

test('resposta ambígua sem marcador bloqueia novas publicações e preserva painel antigo', async () => {
  const harness = makeHarness({ ambiguousPostOnce: true, applyAmbiguousPost: false });
  const first = await invoke(harness);
  assert.equal(first.response.status, 503);
  assert.deepEqual(first.body, { status: 'error', reason: 'publish_outcome_unknown', httpStatus: 502 });
  assert.equal(harness.storageValues.get('panelPublishMigration').phase, 'posting');
  assert.equal(harness.messages.has(TARGET.message), true);
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 0);

  const retry = await invoke(harness);
  assert.equal(retry.response.status, 503);
  assert.equal(retry.body.reason, 'publish_outcome_unknown');
  assert.equal(posts(harness).length, 1, 'doubt must never trigger a second POST');
  assert.equal(deletes(harness).length, 0);
});

test('falha ao verificar mensagem recém-publicada não permite exclusão; retry valida pelo ID', async () => {
  const harness = makeHarness({ failVerifyOnce: true });
  const first = await invoke(harness);
  assert.equal(first.response.status, 503);
  assert.equal(first.body.reason, 'published_panel_verification_failed');
  assert.equal(harness.messages.has(TARGET.message), true);
  assert.equal(deletes(harness).length, 0);
  assert.equal(posts(harness).length, 1);

  const retry = await invoke(harness);
  assert.equal(retry.response.status, 200);
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 1);
});

test('falha ao consultar histórico depois de POST ambíguo retorna reason e status, sem repostar', async () => {
  const harness = makeHarness({
    ambiguousPostOnce: true,
    applyAmbiguousPost: false,
    listUnavailableOnce: true,
    listUnavailableAfterPost: true,
  });
  const result = await invoke(harness);
  assert.equal(result.response.status, 503);
  assert.equal(result.body.reason, 'marker_lookup_unavailable');
  assert.equal(result.body.httpStatus, 503);
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 0);
});

test('não publica nem apaga mensagem antiga cujo autor não é o bot', async () => {
  const harness = makeHarness({ authorId: 'different-user' });
  const result = await invoke(harness);
  assert.equal(result.response.status, 503);
  assert.equal(result.body.reason, 'old_panel_author_mismatch');
  assert.equal(posts(harness).length, 0);
  assert.equal(deletes(harness).length, 0);
  assert.equal(harness.messages.has(TARGET.message), true);
});

test('não publica se os botões existentes não correspondem ao par preservável', async () => {
  const harness = makeHarness();
  harness.messages.get(TARGET.message).components[0].components.pop();
  const result = await invoke(harness);
  assert.equal(result.response.status, 503);
  assert.equal(result.body.reason, 'old_panel_invalid');
  assert.equal(posts(harness).length, 0);
  assert.equal(deletes(harness).length, 0);
});

test('não apaga se a autoria da mensagem antiga mudar antes da exclusão', async () => {
  const harness = makeHarness({ changeOldAuthorBeforeDelete: true });
  const result = await invoke(harness);
  assert.equal(result.response.status, 503);
  assert.equal(result.body.reason, 'old_panel_author_mismatch');
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 0);
  assert.equal(harness.messages.has(TARGET.message), true);
});

test('painel recém-publicado inválido nunca leva à exclusão do painel antigo', async () => {
  const harness = makeHarness({ corruptNewPanel: true });
  const result = await invoke(harness);
  assert.equal(result.response.status, 503);
  assert.equal(result.body.reason, 'published_panel_invalid');
  assert.equal(posts(harness).length, 1);
  assert.equal(deletes(harness).length, 0);
  assert.equal(harness.messages.has(TARGET.message), true);
});

test('requisição externa vai ao site, sem acionar a migração do painel', async () => {
  const harness = makeHarness();
  const calls = [];
  const env = { VYXFLIX_GATEWAY: { getByName(name) {
    calls.push(name);
    throw new Error('A requisição pública não deve acionar a migração');
  } } };
  const response = await harness.worker.fetch(new Request('https://site.invalid/', {
    headers: { 'x-vyxflix-panel-maintenance': '20261217' },
  }), env, {});
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'site');
  assert.equal(calls.length, 0);
});

test('cron delega exclusivamente ao Durable Object privado', async () => {
  const harness = makeHarness();
  const events = [];
  const env = { VYXFLIX_GATEWAY: { getByName(name) {
    assert.equal(name, 'primary');
    return { fetch: async (url, init) => { events.push({ url, init }); } };
  } } };
  const ctx = { waitUntil(promise) { events.push(promise); } };
  harness.worker.scheduled({}, env, ctx);
  assert.equal(events[0].url, 'https://internal.invalid/ensure');
  assert.equal(events[0].init.method, 'POST');
});

test('rota interna /ensure inicia o bot e executa a manutenção pendente', async () => {
  const harness = makeHarness();
  await harness.ready();
  const events = [];
  harness.instance.ensure = async () => { events.push('ensure'); };
  harness.instance.runMaintenance = async () => { events.push('maintenance'); return { status: 'ok' }; };
  const response = await harness.instance.fetch(new Request('https://internal.invalid/ensure', { method: 'POST' }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
  assert.deepEqual(events, ['ensure', 'maintenance']);
});

test('alarme recupera o bot e também executa a manutenção pendente', async () => {
  const harness = makeHarness();
  await harness.ready();
  const events = [];
  harness.instance.ensure = async () => { events.push('ensure'); };
  harness.instance.runMaintenance = async () => { events.push('maintenance'); return { status: 'ok' }; };
  await harness.instance.alarm();
  assert.deepEqual(events, ['ensure', 'maintenance']);
});

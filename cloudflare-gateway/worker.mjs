import website from '../.open-next/worker.js';
import { DurableObject } from 'cloudflare:workers';
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from '../.open-next/worker.js';

// The site remains unchanged. The scheduled handler only wakes one private
// Durable Object; it never exposes the bot token or a control HTTP endpoint.
export default {
  fetch(request, env, ctx) {
    return website.fetch(request, env, ctx);
  },
  scheduled(_controller, env, ctx) {
    ctx.waitUntil(env.VYXFLIX_GATEWAY.getByName('primary').fetch(
      'https://internal.invalid/ensure', { method: 'POST' },
    ));
  },
};

const GATEWAY = 'wss://gateway.discord.gg/?v=10&encoding=json';
const ALARM_MS = 60_000;
const RETRY_MS = 60_000;
const DISCORD_API = 'https://discord.com/api/v10';
const PANEL_VERSION = 'premium-panel-publish-2026-12-17-v1';
const PANEL_MARKER = 'VYXFLIX_PANEL_PUBLISH_20261217_V1';
const PANEL_TITLE = 'VyxFlix Premium';
const PANEL_DESCRIPTION = 'Adquirir Premium: entre no servidor e obtenha o cargo Premium do servidor (não é Nitro). Depois, conecte sua conta Discord ao VyxFlix. O site verifica o cargo do servidor. Os títulos podem estar no idioma original; a disponibilidade de legendas não está confirmada.';
const PANEL_IMAGE_URL = 'https://vyxflix.pages.dev/vyxflix-banner-painel.png';
const DISCORD_TIMEOUT_MS = 10_000;
const TARGET = Object.freeze({
  guild: '1558573822507090012',
  channel: '1582930063676936253',
  message: '1582941233225932834',
});

export class VyxFlixGateway extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.socket = null;
    this.sequence = null;
    this.session = null;
    this.resumeUrl = null;
    this.nextAttempt = 0;
    this.heartbeatTimer = null;
    this.retryTimer = null;
    this.awaitingAck = false;
    this.fastRetry = false;
    this.maintenancePromise = null;
    this.ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get('session');
      if (saved) {
        this.sequence = saved.sequence ?? null;
        this.session = saved.session ?? null;
        this.resumeUrl = saved.resumeUrl ?? null;
        this.nextAttempt = saved.nextAttempt ?? 0;
      }
    });
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/ensure') {
      return Response.json({ status: 'not_found' }, { status: 404 });
    }
    await this.ensure();
    const maintenance = await this.runMaintenance();
    return Response.json(maintenance, { status: maintenance.status === 'ok' ? 200 : 503 });
  }

  async runMaintenance() {
    if (!this.maintenancePromise) {
      this.maintenancePromise = this.performMaintenance().finally(() => {
        this.maintenancePromise = null;
      });
    }
    return this.maintenancePromise;
  }

  async performMaintenance() {
    let migration;
    try {
      migration = await this.ctx.storage.get('panelPublishMigration');
    } catch (_) {
      return this.failure('maintenance_failed');
    }
    if (migration && (migration.version !== PANEL_VERSION
      || !['prepared', 'posting', 'published', 'complete'].includes(migration.phase)
      || !migration.payload || !/^[a-f0-9]{25}$/.test(migration.nonce))) {
      return this.failure('state_invalid');
    }
    // A completed one-shot migration must stay dormant on every cron/alarm wake.
    if (migration?.phase === 'complete') return { status: 'ok' };

    const token = this.env.DISCORD_BOT_TOKEN;
    if (!token) {
      console.error('VyxFlix panel publish status=error reason=not_configured');
      return { status: 'error', reason: 'not_configured' };
    }

    try {
      const botResult = await this.discordRequestResult(token, '/users/@me');
      if (!botResult.ok || !botResult.data?.id) return this.failure('bot_unavailable', botResult.status);
      const botId = botResult.data.id;
      const channelResult = await this.discordRequestResult(token, `/channels/${TARGET.channel}`);
      if (!channelResult.ok) return this.failure('channel_unavailable', channelResult.status);
      if (channelResult.data?.guild_id !== TARGET.guild) return this.failure('target_mismatch');

      const oldPath = `/channels/${TARGET.channel}/messages/${TARGET.message}`;
      let oldResult = await this.discordRequestResult(token, oldPath);
      let oldPanel = oldResult.ok ? oldResult.data : null;
      if (oldPanel && (oldPanel.id !== TARGET.message || oldPanel.author?.id !== botId)) {
        return this.failure('old_panel_author_mismatch');
      }
      if (!oldPanel && oldResult.status !== 404) return this.failure('old_panel_unavailable', oldResult.status);

      if (!migration) {
        if (!oldPanel) return this.failure('old_panel_unavailable', 404);
        const nonce = crypto.randomUUID().replaceAll('-', '').slice(0, 25);
        const payload = this.buildPanelPayload(oldPanel, nonce);
        if (!payload) return this.failure('old_panel_invalid');
        migration = { version: PANEL_VERSION, phase: 'prepared', nonce, payload };
        await this.ctx.storage.put('panelPublishMigration', migration);
      }

      // A stored message ID is checked directly first; otherwise reconcile by the
      // unique marker. Never repeat POST after entering `posting` without proof.
      let newPanel = null;
      if (migration.messageId) {
        const result = await this.discordRequestResult(token,
          `/channels/${TARGET.channel}/messages/${migration.messageId}`);
        if (result.ok) newPanel = result.data;
        else if (result.status !== 404) return this.failure('verification_unavailable', result.status);
      }
      if (!newPanel) {
        const listResult = await this.discordRequestResult(token,
          `/channels/${TARGET.channel}/messages?limit=100`);
        if (!listResult.ok || !Array.isArray(listResult.data)) {
          return this.failure('marker_lookup_unavailable', listResult.status);
        }
        const markerMatches = listResult.data.filter(message => this.hasPanelMarker(message, migration.nonce));
        if (markerMatches.length > 1) return this.failure('duplicate_marker_found');
        if (markerMatches.length === 1) newPanel = markerMatches[0];
      }

      if (newPanel) {
        if (!this.validNewPanel(newPanel, botId, migration.payload, migration.nonce)) {
          return this.failure('published_panel_invalid');
        }
        migration.messageId = newPanel.id;
        migration.phase = 'published';
        await this.ctx.storage.put('panelPublishMigration', migration);
      } else if (migration.phase === 'prepared') {
        // Persist the one-shot intent before the network call. A restart from
        // this point is ambiguous unless marker reconciliation finds the result.
        migration.phase = 'posting';
        await this.ctx.storage.put('panelPublishMigration', migration);
        let postResult;
        try {
          postResult = await this.discordRequestResult(token, `/channels/${TARGET.channel}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...migration.payload, nonce: migration.nonce, enforce_nonce: true }),
          });
        } catch (_) {
          return this.failure('publish_outcome_unknown');
        }
        if (postResult.ok && postResult.data?.id) {
          migration.messageId = postResult.data.id;
          migration.phase = 'published';
          await this.ctx.storage.put('panelPublishMigration', migration);
          newPanel = postResult.data;
        } else {
          // Even a gateway/HTTP failure may have followed a successful Discord
          // create. Reconcile once now; subsequent runs also only search, never POST.
          const recovered = await this.findPublishedPanel(token, migration.nonce);
          if (recovered.error) return this.failure(recovered.reason, recovered.httpStatus ?? postResult.status);
          if (!recovered.message) return this.failure('publish_outcome_unknown', postResult.status);
          newPanel = recovered.message;
        }
        if (!this.validNewPanel(newPanel, botId, migration.payload, migration.nonce)) {
          return this.failure('published_panel_invalid');
        }
        migration.messageId = newPanel.id;
        migration.phase = 'published';
        await this.ctx.storage.put('panelPublishMigration', migration);
      } else if (migration.phase === 'posting' || migration.phase === 'published') {
        return this.failure('publish_outcome_unknown');
      }

      // Always verify the persisted new message by ID before touching the legacy one.
      const verifyResult = await this.discordRequestResult(token,
        `/channels/${TARGET.channel}/messages/${migration.messageId}`);
      if (!verifyResult.ok || !this.validNewPanel(verifyResult.data, botId, migration.payload, migration.nonce)) {
        return this.failure('published_panel_verification_failed', verifyResult.status);
      }

      // Re-read and verify authorship immediately before deletion. The bot may
      // delete its own message without MANAGE_MESSAGES; do not pre-require it.
      oldResult = await this.discordRequestResult(token, oldPath);
      oldPanel = oldResult.ok ? oldResult.data : null;
      if (oldPanel && (oldPanel.id !== TARGET.message || oldPanel.author?.id !== botId)) {
        return this.failure('old_panel_author_mismatch');
      }
      if (!oldPanel && oldResult.status !== 404) return this.failure('old_panel_unavailable', oldResult.status);
      if (oldPanel) {
        const deleteResult = await this.discordRequestResult(token, oldPath, { method: 'DELETE' });
        if (!deleteResult.ok) {
          const check = await this.discordRequestResult(token, oldPath);
          if (check.status !== 404) return this.failure('old_panel_delete_failed', deleteResult.status);
        }
      }
      const goneResult = await this.discordRequestResult(token, oldPath);
      if (goneResult.status !== 404) return this.failure('old_panel_still_exists', goneResult.status);
      migration.phase = 'complete';
      await this.ctx.storage.put('panelPublishMigration', migration);
      console.log('VyxFlix panel publish status=ok');
      return { status: 'ok' };
    } catch (error) {
      const httpStatus = Number.isInteger(error?.httpStatus) ? error.httpStatus : undefined;
      return this.failure('maintenance_failed', httpStatus);
    }
  }

  failure(reason, httpStatus) {
    const safeReason = /^[a-z0-9_]+$/.test(reason) ? reason : 'maintenance_failed';
    const hasHttpStatus = typeof httpStatus === 'number' && Number.isFinite(httpStatus)
      && httpStatus >= 100 && httpStatus <= 599;
    console.error(`VyxFlix panel publish status=error reason=${safeReason}${hasHttpStatus ? ` http=${httpStatus}` : ''}`);
    return { status: 'error', reason: safeReason, ...(hasHttpStatus ? { httpStatus } : {}) };
  }

  async findPublishedPanel(token, nonce) {
    const result = await this.discordRequestResult(token,
      `/channels/${TARGET.channel}/messages?limit=100`);
    if (!result.ok || !Array.isArray(result.data)) {
      return { error: true, reason: 'marker_lookup_unavailable', httpStatus: result.status };
    }
    const matches = result.data.filter(message => this.hasPanelMarker(message, nonce));
    if (matches.length > 1) return { error: true, reason: 'duplicate_marker_found' };
    return { message: matches[0] ?? null };
  }

  hasPanelMarker(message, nonce) {
    return (message?.embeds ?? []).some(embed => embed?.footer?.text === `${PANEL_MARKER}:${nonce}`);
  }

  buildPanelPayload(old, nonce) {
    const rows = old?.components ?? [];
    const buttons = rows.flatMap(row => row?.components ?? []);
    if (buttons.length !== 2 || buttons.some(item => item?.type !== 2 || item?.style !== 5
      || !this.validHttpsUrl(item.url))) return null;
    const byLabel = new Map(buttons.map(button => [button.label, button]));
    const access = byLabel.get('Acessar VyxFlix');
    const connect = byLabel.get('Conectar Discord');
    if (!this.validHttpsUrl(PANEL_IMAGE_URL) || !access || !connect || access === connect
      || byLabel.size !== 2) return null;
    return {
      content: '',
      embeds: [{
        title: PANEL_TITLE,
        description: PANEL_DESCRIPTION,
        image: { url: PANEL_IMAGE_URL },
        footer: { text: `${PANEL_MARKER}:${nonce}` },
      }],
      components: rows.map(row => ({
        type: 1,
        components: (row.components ?? []).map(button => ({
          type: 2,
          style: 5,
          label: button.label,
          url: button.url,
          ...(button.disabled ? { disabled: true } : {}),
        })),
      })),
    };
  }

  validHttpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch (_) {
      return false;
    }
  }

  validNewPanel(message, botId, payload, nonce) {
    if (!message?.id || message.author?.id !== botId || message.content !== '') return false;
    const embed = message.embeds?.length === 1 ? message.embeds[0] : null;
    if (embed?.title !== PANEL_TITLE || embed?.description !== PANEL_DESCRIPTION
      || embed?.footer?.text !== `${PANEL_MARKER}:${nonce}`
      || embed?.image?.url !== payload.embeds?.[0]?.image?.url) return false;
    if (/gr[aá]tis|gratuito|checkout/i.test(`${embed.title} ${embed.description}`)) return false;
    const actualRows = message.components ?? [];
    const expectedRows = payload.components ?? [];
    if (actualRows.length !== expectedRows.length) return false;
    return expectedRows.every((row, rowIndex) => {
      const actualRow = actualRows[rowIndex];
      if (actualRow?.type !== 1 || actualRow.components?.length !== row.components.length) return false;
      return row.components.every((button, buttonIndex) => {
        const actual = actualRow.components[buttonIndex];
        return actual?.type === 2 && actual?.style === 5
          && actual?.label === button.label && actual?.url === button.url
          && Boolean(actual?.disabled) === Boolean(button.disabled);
      });
    });
  }

  async discordRequest(token, path, init = {}) {
    const result = await this.discordRequestResult(token, path, init);
    if (!result.ok) {
      const error = new Error('Discord API request failed');
      error.httpStatus = result.status;
      throw error;
    }
    return result.data;
  }

  async discordRequestResult(token, path, init = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DISCORD_TIMEOUT_MS);
    try {
      const response = await fetch(`${DISCORD_API}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          Authorization: `Bot ${token}`,
          ...(init.headers ?? {}),
        },
      });
      if (!response.ok) return { ok: false, status: response.status };
      if (response.status === 204 || init.method === 'DELETE') {
        return { ok: true, status: response.status, data: null };
      }
      let data = null;
      try {
        data = await response.json();
      } catch (_) {
        return { ok: false, status: response.status };
      }
      return { ok: true, status: response.status, data };
    } finally {
      clearTimeout(timeout);
    }
  }

  async alarm() {
    // Reschedule first so a runtime restart can recover without an HTTP visit.
    await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
    if (this.session) await this.persist();
    await this.ensure(false);
    await this.runMaintenance();
  }

  async ensure(setAlarm = true) {
    if (setAlarm && !(await this.ctx.storage.getAlarm())) {
      await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
    }
    if (!this.env.DISCORD_BOT_TOKEN) {
      console.error('VyxFlix Gateway: Discord token not configured');
      return;
    }
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) return;
    if (Date.now() < this.nextAttempt) return;
    this.open();
  }

  async persist() {
    await this.ctx.storage.put('session', {
      sequence: this.sequence,
      session: this.session,
      resumeUrl: this.resumeUrl,
      nextAttempt: this.nextAttempt,
    });
  }

  open() {
    const url = this.session && this.resumeUrl
      ? `${this.resumeUrl}/?v=10&encoding=json` : GATEWAY;
    let ws;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      console.error('VyxFlix Gateway: connection could not start');
      this.deferRetry();
      return;
    }
    this.socket = ws;
    this.awaitingAck = false;
    ws.addEventListener('message', event => {
      this.ctx.waitUntil(this.onMessage(ws, event));
    });
    ws.addEventListener('close', event => {
      if (this.socket !== ws) return;
      this.socket = null;
      this.clearHeartbeat();
      // Fatal configuration failures must not create a rapid reconnect loop.
      const slow = [4004, 4010, 4011, 4012, 4013, 4014].includes(event.code);
      const retryDelay = slow ? 3_600_000 : (this.fastRetry ? 5_000 : RETRY_MS);
      this.fastRetry = false;
      if ([4007, 4009].includes(event.code)) {
        this.session = null;
        this.resumeUrl = null;
        this.sequence = null;
      }
      console.log(`VyxFlix Gateway: closed (${event.code}), retry scheduled`);
      this.deferRetry(retryDelay);
    });
    ws.addEventListener('error', () => {
      if (this.socket !== ws) return;
      console.error('VyxFlix Gateway: websocket error');
      try { ws.close(1011, 'reconnect'); } catch (_) {}
    });
  }

  async onMessage(ws, event) {
    if (this.socket !== ws) return;
    let packet;
    try { packet = JSON.parse(event.data); } catch (_) { return; }
    if (packet.s != null) this.sequence = packet.s;
    if (packet.op === 10) {
      const interval = packet.d?.heartbeat_interval;
      if (!Number.isFinite(interval) || interval < 1000) {
        ws.close(1011, 'invalid heartbeat');
        return;
      }
      this.clearHeartbeat();
      this.heartbeatTimer = setTimeout(() => {
        if (this.socket !== ws) return;
        this.heartbeat(ws);
        this.heartbeatTimer = setInterval(() => this.heartbeat(ws), interval);
      }, Math.floor(Math.random() * interval));
      if (this.session && this.resumeUrl && this.sequence != null) {
        this.send(ws, { op: 6, d: { token: this.env.DISCORD_BOT_TOKEN, session_id: this.session, seq: this.sequence } });
      } else {
        this.send(ws, { op: 2, d: {
          token: this.env.DISCORD_BOT_TOKEN,
          intents: 0,
          properties: { os: 'linux', browser: 'VyxFlix', device: 'VyxFlix' },
          presence: { status: 'online', since: null, activities: [], afk: false },
        } });
      }
    } else if (packet.op === 11) {
      this.awaitingAck = false;
    } else if (packet.op === 1) {
      this.heartbeat(ws, true);
    } else if (packet.op === 7) {
      this.fastRetry = true;
      ws.close(1012, 'gateway requested reconnect');
    } else if (packet.op === 9) {
      this.fastRetry = true;
      if (!packet.d) {
        this.session = null;
        this.resumeUrl = null;
        this.sequence = null;
        await this.persist();
      }
      ws.close(1012, 'invalid session');
    } else if (packet.op === 0 && packet.t === 'READY') {
      this.session = packet.d.session_id;
      this.resumeUrl = packet.d.resume_gateway_url;
      this.nextAttempt = 0;
      await this.persist();
      console.log('VyxFlix Gateway: READY, bot connected');
    } else if (packet.op === 0 && packet.t === 'RESUMED') {
      this.nextAttempt = 0;
      await this.persist();
      console.log('VyxFlix Gateway: RESUMED');
    }
  }

  send(ws, payload) {
    if (this.socket === ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
  }

  heartbeat(ws, requested = false) {
    if (this.socket !== ws || ws.readyState !== WebSocket.OPEN) return;
    if (this.awaitingAck && !requested) {
      ws.close(1011, 'heartbeat timeout');
      return;
    }
    this.send(ws, { op: 1, d: this.sequence });
    this.awaitingAck = true;
  }

  clearHeartbeat() {
    if (this.heartbeatTimer !== null) {
      clearTimeout(this.heartbeatTimer);
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    this.awaitingAck = false;
  }

  deferRetry(delay = RETRY_MS) {
    this.nextAttempt = Date.now() + delay;
    this.ctx.waitUntil(this.persist());
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.ctx.waitUntil(this.ensure());
    }, delay + 100);
  }
}

'use strict';

/*
 * 鸡 · 元素牌局 —— 远程联机服务器
 * ------------------------------------------------------------
 * 零第三方依赖：HTTP 静态资源 + 自己实现的 RFC6455 WebSocket。
 * 所有牌局逻辑在服务器执行，客户端只提交“我想出哪张牌”，
 * 因此改前端、看源码都拿不到别人的手牌。
 *
 * 运行： node server.js（兼容 Node.js 16.20.2+）
 * 环境变量： PORT（默认 8787）、HOST（默认 0.0.0.0）、TURN_SECONDS（默认 40）
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const Engine = require('./game/engine.js');

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '0.0.0.0';
const TURN_MS = Math.max(5, Number(process.env.TURN_SECONDS) || 40) * 1000;
const BASE_PATH = String(process.env.BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const BASE_PREFIX = BASE_PATH ? '/' + BASE_PATH : '';
const WS_PATH = BASE_PREFIX + '/game/ws';
const AI_DELAY_MS = 1900;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 8;
const MAX_CHAT = 160;
const MAX_ROOMS = 800;
const PUBLIC_DIR = __dirname;
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function normalizePublicUrl(value) {
  const v = String(value || '').trim().replace(/\/+$/, '');
  if (!v) return '';
  if (!/^https?:\/\//i.test(v)) return '';
  return v;
}
function isLoopbackHost(host) {
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

const PUBLIC_URL = normalizePublicUrl(process.env.PUBLIC_URL);
const SERVER_ID = String(process.env.SERVER_ID || crypto.randomBytes(3).toString('hex')).slice(0, 10).toUpperCase();

const rooms = new Map();
const connections = new Set();
let connectionSeq = 0;

/* =========================================================================
   HTTP 静态文件
   ========================================================================= */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
}

function serveStatic(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (err) {
    res.writeHead(400); res.end('Bad request'); return;
  }
  if (BASE_PREFIX) {
    if (pathname !== BASE_PREFIX && !pathname.startsWith(BASE_PREFIX + '/')) {
      res.writeHead(404); res.end('Not found'); return;
    }
    pathname = pathname.slice(BASE_PREFIX.length) || '/';
  }
  if (pathname === '/health') {
    const body = JSON.stringify({
      ok: true, serverId: SERVER_ID, publicUrl: PUBLIC_URL || null,
      port: PORT, lanUrls: advertisedLanUrls(),
      rooms: rooms.size, players: connections.size, uptime: Math.floor(process.uptime())
    });
    securityHeaders(res);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(body);
    return;
  }
  if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  if (pathname === '/') pathname = '/index.html';
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }); res.end('Method not allowed'); return;
  }
  if (pathname !== '/index.html' && !pathname.startsWith('/game/')) {
    res.writeHead(404); res.end('Not found'); return;
  }

  const filePath = path.resolve(PUBLIC_DIR, '.' + pathname);
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    securityHeaders(res);
    res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Cache-Control', path.basename(filePath) === 'index.html' ? 'no-cache' : 'no-cache');
    res.setHeader('Content-Length', data.length);
    if (req.method === 'HEAD') { res.end(); return; }
    res.end(data);
  });
}

const server = http.createServer(serveStatic);

/* =========================================================================
   RFC6455 WebSocket（服务端）
   ========================================================================= */
function encodeFrame(opcode, payload) {
  payload = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  header[0] = 0x80 | (opcode & 0x0f);
  return Buffer.concat([header, payload]);
}

function closePayload(code, reason) {
  const r = Buffer.from(String(reason || ''), 'utf8').slice(0, 120);
  const b = Buffer.alloc(2 + r.length);
  b.writeUInt16BE(code || 1000, 0);
  r.copy(b, 2);
  return b;
}

class WSConnection {
  constructor(socket) {
    this.id = ++connectionSeq;
    this.socket = socket;
    this.buffer = Buffer.alloc(0);
    this.fragOpcode = 0;
    this.fragments = [];
    this.fragSize = 0;
    this.alive = true;
    this.closed = false;
    this.cleaned = false;
    this.roomCode = null;
    this.playerToken = null;
    this.remoteAddress = String(socket.remoteAddress || '').replace(/^::ffff:/, '');
    this.tokens = 40;
    this.lastRefill = Date.now();
    this.lastChatAt = 0;
    this.socket.setNoDelay(true);
    this.socket.setTimeout(0);
    socket.on('data', (chunk) => this.onData(chunk));
    socket.on('close', () => this.onClose());
    socket.on('error', () => this.onClose());
    socket.on('end', () => this.onClose());
  }

  sendRaw(buf) {
    if (this.closed || !this.socket.writable) return;
    try { this.socket.write(buf); } catch (err) { this.close(1011, 'write error'); }
  }

  send(obj) {
    this.sendRaw(encodeFrame(0x1, JSON.stringify(obj)));
  }

  close(code, reason) {
    if (this.closed) return;
    this.closed = true;
    try { this.socket.write(encodeFrame(0x8, closePayload(code, reason))); } catch (err) { /* ignore */ }
    try { this.socket.end(); } catch (err) { /* ignore */ }
  }

  onClose() {
    if (this.cleaned) return;
    this.cleaned = true;
    this.closed = true;
    connections.delete(this);
    detachConnection(this);
  }

  onData(chunk) {
    if (this.closed) return;
    this.buffer = Buffer.concat([this.buffer, chunk]);
    if (this.buffer.length > 1024 * 1024) { this.close(1009, 'too much data'); return; }

    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const fin = (b0 & 0x80) !== 0;
      const rsv = b0 & 0x70;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;

      if (rsv) { this.close(1002, 'RSV not supported'); return; }
      if (!masked) { this.close(1002, 'client frames must be masked'); return; }
      if ((opcode & 0x8) && !fin) { this.close(1002, 'fragmented control frame'); return; }
      if ((opcode & 0x8) && len > 125) { this.close(1002, 'control frame too long'); return; }

      if (len === 126) {
        if (this.buffer.length < 4) return;
        len = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (this.buffer.length < 10) return;
        const high = this.buffer.readUInt32BE(2);
        const low = this.buffer.readUInt32BE(6);
        if (high !== 0 || low > 64 * 1024) { this.close(1009, 'frame too large'); return; }
        len = low;
        offset = 10;
      }
      if (len > 64 * 1024) { this.close(1009, 'frame too large'); return; }
      if (this.buffer.length < offset + 4 + len) return;

      const mask = this.buffer.subarray(offset, offset + 4);
      const data = Buffer.allocUnsafe(len);
      for (let i = 0; i < len; i++) data[i] = this.buffer[offset + 4 + i] ^ mask[i & 3];
      this.buffer = this.buffer.subarray(offset + 4 + len);
      this.alive = true;

      if (opcode === 0x8) {
        this.close(1000, '');
        return;
      }
      if (opcode === 0x9) {
        this.sendRaw(encodeFrame(0xA, data));
        continue;
      }
      if (opcode === 0xA) continue;
      if (opcode === 0x0) {
        if (!this.fragOpcode) { this.close(1002, 'unexpected continuation'); return; }
        this.fragments.push(data);
        this.fragSize += data.length;
        if (this.fragSize > 64 * 1024) { this.close(1009, 'message too large'); return; }
        if (fin) {
          const full = Buffer.concat(this.fragments);
          const op = this.fragOpcode;
          this.fragOpcode = 0; this.fragments = []; this.fragSize = 0;
          if (op === 0x1) this.onText(full);
        }
        continue;
      }
      if (opcode === 0x1 || opcode === 0x2) {
        if (this.fragOpcode) { this.close(1002, 'new message during fragmentation'); return; }
        if (opcode === 0x2) { this.close(1003, 'binary not supported'); return; }
        if (fin) {
          this.onText(data);
        } else {
          this.fragOpcode = opcode;
          this.fragments = [data];
          this.fragSize = data.length;
        }
        continue;
      }
      this.close(1002, 'unknown opcode');
      return;
    }
  }

  onText(buf) {
    if (this.closed) return;
    const now = Date.now();
    this.tokens = Math.min(40, this.tokens + ((now - this.lastRefill) / 1000) * 20);
    this.lastRefill = now;
    if (this.tokens < 1) return;
    this.tokens -= 1;

    let msg;
    try { msg = JSON.parse(buf.toString('utf8')); } catch (err) { return; }
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;
    try {
      handleMessage(this, msg);
    } catch (err) {
      console.error('[message]', err);
      sendError(this, '服务器处理操作时出错，请重试。', 'SERVER_ERROR');
    }
  }
}

server.on('upgrade', (req, socket) => {
  let pathname = '';
  try { pathname = new URL(req.url, 'http://localhost').pathname; } catch (err) { /* ignore */ }
  const key = req.headers['sec-websocket-key'];
  const version = req.headers['sec-websocket-version'];
  if (pathname !== WS_PATH || !key || version !== '13') {
    socket.write('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    socket.destroy();
    return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );
  const conn = new WSConnection(socket);
  connections.add(conn);
  console.log('[ws] 新连接来自 ' + conn.remoteAddress);
  conn.send({
    type: 'hello',
    turnSeconds: Math.round(TURN_MS / 1000),
    maxPlayers: MAX_PLAYERS,
    minPlayers: MIN_PLAYERS,
    serverId: SERVER_ID,
    publicUrl: PUBLIC_URL,
    lanUrls: advertisedLanUrls()
  });
});

/* 心跳：浏览器会自动回 pong，30 秒没动静就断开。 */
setInterval(() => {
  for (const conn of connections) {
    if (!conn.alive) { try { conn.socket.destroy(); } catch (err) { /* ignore */ } conn.onClose(); continue; }
    conn.alive = false;
    conn.sendRaw(encodeFrame(0x9, Buffer.alloc(0)));
  }
}, 30000);

/* =========================================================================
   工具函数
   ========================================================================= */
function randomId(prefix) {
  return prefix + crypto.randomBytes(5).toString('hex');
}

function makeRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(5);
    for (let i = 0; i < 5; i++) code += alphabet[bytes[i] % alphabet.length];
    if (!rooms.has(code)) return code;
  }
  return 'R' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

function cleanText(value, max) {
  let s = String(value == null ? '' : value);
  s = s.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  const chars = Array.from(s);
  if (chars.length > max) s = chars.slice(0, max).join('');
  return s;
}

function normalizeCode(value) {
  return String(value == null ? '' : value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function validChar(key) {
  return key === 'plain' || key === 'sai' || key === 'qiaozi' ||
    key === 'zhuangzi' || key === 'yangguo' || key === 'hongmao' ||
    key === 'shudi' || key === 'oyasumi' || key === 'xiaoxuan' || key === 'kido' || key === 'naiwa' ||
    key === 'bocchi' || key === 'hajime' || key === 'mimic' || key === 'nikola' || key === 'jimmy' ? key : null;
}

function uniqueName(room, base) {
  base = cleanText(base, 12) || '玩家';
  const used = new Set(room.players.map((p) => p.name.toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  for (let i = 2; i < 100; i++) {
    const suffix = ' ' + i;
    const candidate = Array.from(base).slice(0, 12 - suffix.length).join('') + suffix;
    if (!used.has(candidate.toLowerCase())) return candidate;
  }
  return Array.from(base).slice(0, 9).join('') + randomId('').slice(0, 3);
}

function touch(room) { room.updatedAt = Date.now(); }

function sendError(conn, message, code) {
  conn.send({ type: 'error', message: message, code: code || 'ERROR' });
}

function sendSession(conn, room, player, resumed) {
  conn.send({
    type: 'session', token: player.token, code: room.code, you: player.id,
    resumed: !!resumed, host: room.hostId, phase: room.phase
  });
}

function makePlayer(room, opts) {
  return {
    id: randomId('p_'),
    token: opts.isAI ? null : crypto.randomBytes(24).toString('base64url'),
    name: uniqueName(room, opts.name),
    charKey: validChar(opts.charKey) || 'plain',
    ready: !!opts.ready,
    isAI: !!opts.isAI,
    connected: !opts.isAI,
    ws: null,
    joinedAt: Date.now(),
    cleanupTimer: null
  };
}

function roomPlayersPublic(room) {
  return room.players.map((p) => ({
    id: p.id,
    name: p.name,
    charKey: p.charKey,
    ready: p.ready,
    isAI: p.isAI,
    connected: p.connected,
    isHost: p.id === room.hostId
  }));
}

function minPlayersFor(room) {
  return room.mode === 'firezone' ? 4 : MIN_PLAYERS;
}

function canStart(room) {
  if (room.phase !== 'lobby') return false;
  if (room.players.length < minPlayersFor(room)) return false;
  return room.players.every((p) => p.ready && (p.isAI || p.connected));
}

function roomInfo(room, viewer) {
  return {
    type: 'room',
    code: room.code,
    you: viewer.id,
    host: room.hostId,
    phase: room.phase,
    mode: room.mode || 'battle',
    minPlayers: minPlayersFor(room),
    maxPlayers: MAX_PLAYERS,
    canStart: canStart(room),
    players: roomPlayersPublic(room),
    chat: room.chat.slice(-40)
  };
}

function sendRoom(room, player) {
  if (player && !player.isAI && player.connected && player.ws) player.ws.send(roomInfo(room, player));
}

function broadcastRoom(room) {
  for (const p of room.players) sendRoom(room, p);
}

function pushChat(room, message) {
  const item = Object.assign({ id: randomId('m_'), ts: Date.now() }, message);
  room.chat.push(item);
  if (room.chat.length > 80) room.chat = room.chat.slice(-80);
  for (const p of room.players) {
    if (p.connected && p.ws) p.ws.send({ type: 'chat', message: item });
  }
}

function systemChat(room, text) {
  pushChat(room, { sys: true, name: '', text: text });
}

function publicState(room, viewer) {
  const g = room.game;
  const me = g.players[viewer.i];
  return {
    type: 'state',
    code: room.code,
    you: viewer.id,
    mode: g.mode || 'battle',
    rolesAssigned: !!g.rolesAssigned,
    winnerSide: g.winnerSide || null,
    winners: Array.isArray(g.winners) ? g.winners.slice() : [],
    wheel: g.wheel || null,
    tangxiao: g.tangxiao || null,
    milkDragon: g.milkDragon || null,
    players: g.players.map((p, i) => ({
      id: room.players[i].id,
      name: p.name,
      charKey: p.char.key,
      hp: p.hp,
      maxHp: p.maxHp,
      bonusHp: p.bonusHp || 0,
      alive: p.alive,
      role: g.mode === 'firezone' && p.role &&
        (i === viewer.i || p.role === 'boss' || p.roleRevealed || !p.alive || g.over) ? p.role : null,
      roleRevealed: !!(g.mode === 'firezone' && p.role &&
        (i === viewer.i || p.role === 'boss' || p.roleRevealed || !p.alive || g.over)),
      disabledSkills: p.disabledSkills ? Object.keys(p.disabledSkills).filter((k) => p.disabledSkills[k]).map(Number) : [],
      copiedSkills: Array.isArray(p.copiedSkills) ? p.copiedSkills.map((c) => ({ key: c.key, idx: c.idx, disabled: !!c.disabled })) : [],
      hajimeUsed: p.hajimeUsed || 0,
      bocchiHits: p.bocchiHits || 0,
      bocchiRound: p.bocchiRound || 0,
      nikolaFail: p.nikolaFail || 0,
      nikolaLifeLost: p.nikolaLifeLost || 0,
      nikolaBoost: p.nikolaBoost || 0,
      monkeyKing: p.monkeyKing || 0,
      killCount: (i === viewer.i || g.over) ? (p.killCount || 0) : 0,
      killGoal: (i === viewer.i || g.over) ? (p.killGoal || 0) : 0,
      handCount: p.hand.length,
      dmgAcc: p.dmgAcc,
      hitAcc: p.hitAcc,
      dreamBonus: p.dreamBonus || 0,
      lastRoll: p.lastRoll || 0,
      yangJiPlayed: p.yangJiPlayed || 0,
      safeCount: p.safe ? p.safe.length : 0,
      ratRollsOwed: p.ratRollsOwed || 0,
      ratLastRoll: p.ratLastRoll || 0,
      quasiHits: p.quasiHits || 0,
      cardsLost: p.cardsLost || 0,
      revived: !!p.revived,
      firstJiUsed: p.firstJiUsed || 0,
      copiedThisTurn: p.copiedThisTurn || 0,
      coinUsedThisTurn: p.coinUsedThisTurn || 0,
      lastCoin: p.lastCoin || 0,
      equipment: {
        weapon: p.equipment && p.equipment.weapon ? { id: p.equipment.weapon.id, kind: p.equipment.weapon.kind } : null,
        support: p.equipment && p.equipment.support ? { id: p.equipment.support.id, kind: p.equipment.support.kind } : null,
        special: p.equipment && p.equipment.special ? { id: p.equipment.special.id, kind: p.equipment.special.kind } : null
      },
      dogGuardRound: p.dogGuardRound || 0,
      penguinCd: p.penguinCd || 0,
      grassDamage: p.grassDamage || 0,
      thunderFirstUsed: p.thunderFirstUsed || 0,
      drawnThisTurn: i === viewer.i ? (p.drawnThisTurn || []).slice() : [],
      isAI: p.isAI,
      connected: room.players[i].connected
    })),
    hand: me.hand.map((c) => ({ id: c.id, kind: c.kind })),
    safe: (me.safe || []).map((c) => ({ id: c.id, kind: c.kind })),
    current: g.current,
    round: g.round || 1,
    pending: g.pending ? {
      type: g.pending.type,
      from: g.pending.from,
      to: g.pending.to,
      who: g.pending.who,
      miUsed: g.pending.miUsed || 0,
      baseDamage: g.pending.baseDamage || 0,
      jiwang: !!g.pending.jiwang,
      thunder: !!g.pending.thunder,
      decider: g.pending.decider,
      queueLength: g.pending.queue ? g.pending.queue.length : 0,
      queuePos: g.pending.pos || 0,
      moreCount: g.pending.more ? g.pending.more.length : 0,
      avoidedCount: g.pending.avoided ? g.pending.avoided.length : 0,
      count: g.pending.count || 0,
      handSize: g.pending.handSize || 0,
      targetCount: g.pending.targets ? g.pending.targets.length : 0,
      slots: g.pending.slots || null,
      slot: g.pending.slots && g.pending.slots.length ? g.pending.slots[0] : null,
      remaining: g.pending.poolCount !== undefined ? g.pending.poolCount : (g.pending.queue ? Math.max(0, g.pending.queue.length - (g.pending.pos || 0)) : 0)
    } : null,
    jiPlayed: g.jiPlayed,
    jiwangPlayed: g.jiwangPlayed,
    turnCount: g.turnCount,
    over: g.over,
    winner: g.winner,
    lastPlay: g.lastPlay,
    deckCount: g.deck.length,
    discardCount: g.discard.length,
    log: g.log.slice(-80),
    logSeq: g.log.length,
    deadline: room.deadline ? Math.max(0, room.deadline - Date.now()) : 0,
    turnSeconds: Math.round(TURN_MS / 1000),
    handLimit: Engine.handLimitOf(me),
  };
}

function sendState(room, player) {
  if (!room.game || player.isAI || !player.connected || !player.ws) return;
  const index = room.players.findIndex((p) => p.id === player.id);
  if (index < 0) return;
  player.ws.send(publicState(room, { id: player.id, i: index }));
}

function broadcastState(room) {
  for (const p of room.players) sendState(room, p);
}

function clearTimer(room) {
  room.timerToken = (room.timerToken || 0) + 1;
  if (room.timer) { clearTimeout(room.timer); room.timer = null; }
}

function ensureHost(room) {
  let host = room.players.find((p) => p.id === room.hostId && !p.isAI);
  if (host && host.connected) return;
  const next = room.players.find((p) => !p.isAI && p.connected) ||
    room.players.find((p) => !p.isAI);
  room.hostId = next ? next.id : null;
}

function endGame(room) {
  if (room.phase === 'over') return;
  clearTimer(room);
  room.phase = 'over';
  room.deadline = 0;
  const g = room.game;
  const winner = g && g.winner != null ? g.players[g.winner] : null;
  systemChat(room, winner ? '🏆 牌局结束：' + winner.name + ' 获胜。' : '🏆 牌局结束。');
  broadcastState(room);
  broadcastRoom(room);
}

function afterEngineChange(room) {
  if (!room.game) return;
  if (room.game.over) { endGame(room); return; }
  refresh(room);
}

function refresh(room) {
  if (!room.game || room.phase !== 'playing') return;
  touch(room);
  clearTimer(room);
  if (room.game.over) { endGame(room); return; }

  const actor = Engine.actor(room.game);
  if (actor == null) {
    room.deadline = 0;
    broadcastState(room);
    return;
  }
  const isAI = room.game.players[actor].isAI;
  room.deadline = isAI ? 0 : Date.now() + TURN_MS;
  const token = room.timerToken;
  broadcastState(room);

  if (isAI) {
    room.timer = setTimeout(() => {
      if (room.timerToken !== token || room.phase !== 'playing') return;
      try {
        Engine.step(room.game);
      } catch (err) {
        console.error('[ai]', err);
        forcePass(room);
      }
      afterEngineChange(room);
    }, AI_DELAY_MS + Math.floor(Math.random() * 480));
  } else {
    room.timer = setTimeout(() => {
      if (room.timerToken !== token || room.phase !== 'playing') return;
      timeoutAction(room);
    }, TURN_MS + 60);
  }
}

function autoDiscardIds(game, actor) {
  const p = game.players[actor];
  const limit = Engine.handLimitOf(p);
  const excess = p.hand.length - limit;
  if (excess <= 0) return null;
  const pool = p.hand.map((c) => c.id);
  const ids = [];
  for (let i = 0; i < excess && pool.length; i++) {
    const j = Math.floor(game.rng() * pool.length);
    ids.push(pool.splice(j, 1)[0]);
  }
  return ids;
}

function autoStealIndices(game, pd) {
  const len = game.players[pd.to].hand.length;
  const need = Math.min(pd.count || 2, len);
  const pool = [];
  for (let i = 0; i < len; i++) pool.push(i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(game.rng() * (i + 1));
    const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  return pool.slice(0, need);
}

function autoTargetOther(g, actor) {
  const list = g.players.filter((p) => p.alive && p.i !== actor).map((p) => p.i);
  return list.length ? list[crypto.randomInt(0, list.length)] : null;
}

function timeoutAction(room) {
  const g = room.game;
  if (!g || g.over) { endGame(room); return; }
  const actor = Engine.actor(g);
  if (actor == null) { refresh(room); return; }
  if (g.players[actor].isAI) { Engine.step(g); afterEngineChange(room); return; }

  let timedOut = g.pending ? '放弃响应' : '结束回合';
  if (g.pending) {
    if (g.pending.type === 'rollDice') timedOut = '自动掷骰';
    else if (g.pending.type === 'contract') timedOut = '放弃恶魔契约';
    else if (g.pending.type === 'daobaoPick') timedOut = '自动完成盲选';
    else if (g.pending.type === 'mulligan') timedOut = '放弃尼可莱恩重摸';
    else if (g.pending.type === 'visionPick') timedOut = '自动摧毁第一件装备';
    else if (g.pending.type === 'identityDraft') timedOut = '自动盲选身份';
    else if (g.pending.type === 'tangxiaoPick') timedOut = '自动选择唐笑目标';
    else if (g.pending.type === 'milkDragonPick') timedOut = '自动选择奶龙目标';
  }
  g.log.push('⏱ ' + g.players[actor].name + ' 超时，' + timedOut + '。');
  let action;
  if (g.pending) {
    if (g.pending.type === 'rollDice') {
      action = { type: 'rollDice' };
    } else if (g.pending.type === 'contract') {
      action = { type: 'contract', use: false };
    } else if (g.pending.type === 'daobaoPick') {
      action = { type: 'pickSteal', indices: autoStealIndices(g, g.pending) };
    } else if (g.pending.type === 'mulligan') {
      action = { type: 'mulliganSkip' };
    } else if (g.pending.type === 'visionPick') {
      action = { type: 'visionPick', slot: g.pending.slots[0] };
    } else if (g.pending.type === 'identityDraft') {
      action = { type: 'identityPick', index: crypto.randomInt(0, g.pending.poolCount || 1) };
    } else if (g.pending.type === 'tangxiaoPick' || g.pending.type === 'milkDragonPick') {
      const target = autoTargetOther(g, actor);
      if (target == null) { forcePass(room); return; }
      action = { type: g.pending.type, target: target };
    } else {
      action = { type: 'respond', use: false };
    }
  } else {
    action = { type: 'endTurn' };
    const ids = autoDiscardIds(g, actor);
    if (ids) action.discardIds = ids;
  }
  const res = Engine.apply(g, actor, action);
  if (!res || res.ok === false) forcePass(room);
  afterEngineChange(room);
}

function forcePass(room) {
  const g = room.game;
  if (!g || g.over) return;
  const actor = Engine.actor(g);
  if (actor == null || g.players[actor].isAI) return;
  if (g.pending) {
    if (g.pending.type === 'rollDice') {
      Engine.apply(g, actor, { type: 'rollDice' });
    } else if (g.pending.type === 'contract') {
      Engine.apply(g, actor, { type: 'contract', use: false });
    } else if (g.pending.type === 'daobaoPick') {
      Engine.apply(g, actor, { type: 'pickSteal', indices: autoStealIndices(g, g.pending) });
    } else if (g.pending.type === 'mulligan') {
      Engine.apply(g, actor, { type: 'mulliganSkip' });
    } else if (g.pending.type === 'visionPick') {
      Engine.apply(g, actor, { type: 'visionPick', slot: g.pending.slots[0] });
    } else if (g.pending.type === 'identityDraft') {
      Engine.apply(g, actor, { type: 'identityPick', index: crypto.randomInt(0, g.pending.poolCount || 1) });
    } else if (g.pending.type === 'tangxiaoPick' || g.pending.type === 'milkDragonPick') {
      const target = autoTargetOther(g, actor);
      if (target != null) Engine.apply(g, actor, { type: g.pending.type, target: target });
    } else {
      Engine.apply(g, actor, { type: 'respond', use: false });
    }
  } else {
    const action = { type: 'endTurn' };
    const ids = autoDiscardIds(g, actor);
    if (ids) action.discardIds = ids;
    Engine.apply(g, actor, action);
  }
}

/* =========================================================================
   房间生命周期
   ========================================================================= */
function createRoom(playerName, charKey) {
  const room = {
    code: makeRoomCode(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    hostId: null,
    phase: 'lobby',
    mode: 'battle',
    players: [],
    game: null,
    chat: [],
    deadline: 0,
    timer: null,
    timerToken: 0
  };
  rooms.set(room.code, room);
  const p = makePlayer(room, { name: playerName, charKey: charKey });
  room.players.push(p);
  room.hostId = p.id;
  systemChat(room, '房间已创建，把房间码发给朋友吧。');
  return { room: room, player: p };
}

function findRoom(code) {
  return rooms.get(normalizeCode(code)) || null;
}

function attachPlayer(room, player, conn, resumed) {
  if (player.ws && player.ws !== conn) {
    try {
      player.ws.send({ type: 'replaced' });
      player.ws.close(4001, 'logged in elsewhere');
    } catch (err) { /* ignore */ }
  }
  if (player.cleanupTimer) { clearTimeout(player.cleanupTimer); player.cleanupTimer = null; }
  player.ws = conn;
  player.connected = true;
  conn.roomCode = room.code;
  conn.playerToken = player.token;
  touch(room);
  ensureHost(room);
  sendSession(conn, room, player, resumed);
  sendRoom(room, player);
  if (room.phase === 'playing' || room.phase === 'over') sendState(room, player);
}

function removePlayerFromRoom(room, player, reason) {
  const idx = room.players.indexOf(player);
  if (idx < 0) return;
  if (player.cleanupTimer) { clearTimeout(player.cleanupTimer); player.cleanupTimer = null; }
  room.players.splice(idx, 1);
  touch(room);
  if (!room.players.length) {
    clearTimer(room);
    rooms.delete(room.code);
    return;
  }
  ensureHost(room);
  systemChat(room, player.name + ' ' + (reason || '离开了房间') + '。');
  broadcastRoom(room);
  if (room.game && (room.phase === 'playing' || room.phase === 'over')) broadcastState(room);
}

function detachConnection(conn) {
  if (!conn.roomCode) return;
  const room = rooms.get(conn.roomCode);
  const token = conn.playerToken;
  conn.roomCode = null;
  conn.playerToken = null;
  if (!room || !token) return;
  const player = room.players.find((p) => p.token === token && !p.isAI);
  if (!player || player.ws !== conn) return;

  player.ws = null;
  player.connected = false;
  touch(room);

  if (room.phase === 'lobby') {
    ensureHost(room);
    systemChat(room, player.name + ' 断线了，30 秒内重连可回到原位。');
    broadcastRoom(room);
    player.cleanupTimer = setTimeout(() => {
      if (player.connected || player.ws) return;
      const current = rooms.get(room.code);
      if (!current || current.phase !== 'lobby') return;
      removePlayerFromRoom(current, player, '离线超时，已离开房间');
    }, 30000);
    player.cleanupTimer.unref && player.cleanupTimer.unref();
  } else {
    ensureHost(room);
    systemChat(room, player.name + ' 断线了，等待重连…');
    broadcastRoom(room);
    broadcastState(room);
  }
}

function leaveRoom(conn) {
  if (!conn.roomCode) return;
  const room = rooms.get(conn.roomCode);
  const token = conn.playerToken;
  if (!room || !token) { conn.roomCode = null; conn.playerToken = null; return; }
  const player = room.players.find((p) => p.token === token && !p.isAI);
  if (player) {
    player.ws = null;
    player.connected = false;
    if (room.phase === 'lobby') {
      removePlayerFromRoom(room, player, '离开了房间');
    } else {
      ensureHost(room);
      systemChat(room, player.name + ' 离开了牌局，座位会保留到本局结束。');
      broadcastRoom(room);
      broadcastState(room);
    }
  }
  conn.roomCode = null;
  conn.playerToken = null;
}

/* =========================================================================
   协议
   ========================================================================= */
function authorized(conn) {
  if (!conn.roomCode || !conn.playerToken) {
    sendError(conn, '你还没有加入房间。', 'NO_ROOM');
    return null;
  }
  const room = rooms.get(conn.roomCode);
  if (!room) { sendError(conn, '房间已关闭。', 'ROOM_GONE'); return null; }
  const player = room.players.find((p) => p.token === conn.playerToken && !p.isAI);
  if (!player) { sendError(conn, '你已不在这个房间。', 'NOT_IN_ROOM'); return null; }
  if (player.ws !== conn) { sendError(conn, '连接已失效，请重连。', 'STALE'); return null; }
  return { room: room, player: player };
}

function handleMessage(conn, msg) {
  switch (msg.type) {
    case 'ping':
      conn.send({ type: 'pong', t: msg.t || Date.now() });
      return;

    case 'create': {
      if (rooms.size >= MAX_ROOMS) { sendError(conn, '服务器房间已满，请稍后再试。', 'FULL'); return; }
      leaveRoom(conn);
      const res = createRoom(cleanText(msg.name, 12), validChar(msg.charKey));
      attachPlayer(res.room, res.player, conn, false);
      console.log('[room] ' + res.player.name + ' 创建房间 ' + res.room.code + '，来自 ' + conn.remoteAddress);
      return;
    }

    case 'join': {
      const code = normalizeCode(msg.code);
      const room = findRoom(code);
      if (!room) { sendError(conn, code ? '找不到房间 ' + code + '。' : '请输入房间码。', 'NO_SUCH_ROOM'); return; }

      const token = cleanText(msg.token, 200);
      if (token) {
        const existing = room.players.find((p) => p.token === token && !p.isAI);
        if (existing) {
          attachPlayer(room, existing, conn, true);
          systemChat(room, existing.name + ' 回到了房间。');
          broadcastRoom(room);
          if (room.game) broadcastState(room);
          return;
        }
      }
      if (room.phase !== 'lobby') { sendError(conn, '牌局已经开始，无法中途加入。', 'IN_PROGRESS'); return; }
      if (room.players.length >= MAX_PLAYERS) { sendError(conn, '房间已满（最多 8 人）。', 'ROOM_FULL'); return; }

      leaveRoom(conn);
      const p = makePlayer(room, { name: msg.name, charKey: msg.charKey });
      room.players.push(p);
      touch(room);
      attachPlayer(room, p, conn, false);
      systemChat(room, p.name + ' 加入了房间。');
      broadcastRoom(room);
      console.log('[room] ' + p.name + ' 加入 ' + room.code + '，来自 ' + conn.remoteAddress);
      return;
    }

    case 'resume': {
      const room = findRoom(msg.code);
      if (!room) { conn.send({ type: 'resume_failed', reason: '房间已关闭。' }); return; }
      const token = cleanText(msg.token, 200);
      const existing = room.players.find((p) => p.token === token && !p.isAI);
      if (!existing) { conn.send({ type: 'resume_failed', reason: '原来的座位已不存在。' }); return; }
      attachPlayer(room, existing, conn, true);
      systemChat(room, existing.name + ' 回到了房间。');
      broadcastRoom(room);
      if (room.game) broadcastState(room);
      console.log('[room] ' + existing.name + ' 回到 ' + room.code + '，来自 ' + conn.remoteAddress);
      return;
    }

    case 'char': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.phase !== 'lobby') return;
      const key = validChar(msg.charKey);
      if (!key) { sendError(conn, '无效的角色。'); return; }
      ctx.player.charKey = key;
      ctx.player.ready = false;
      touch(ctx.room);
      broadcastRoom(ctx.room);
      return;
    }

    case 'ready': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.phase !== 'lobby') return;
      ctx.player.ready = !!msg.ready;
      touch(ctx.room);
      broadcastRoom(ctx.room);
      return;
    }

    case 'addBot': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.hostId !== ctx.player.id) { sendError(conn, '只有房主可以添加电脑。'); return; }
      if (ctx.room.phase !== 'lobby') { sendError(conn, '牌局已经开始。'); return; }
      if (ctx.room.players.length >= MAX_PLAYERS) { sendError(conn, '房间已满。'); return; }
      const chars = ['plain', 'sai', 'qiaozi', 'zhuangzi', 'yangguo', 'hongmao', 'shudi', 'oyasumi', 'xiaoxuan', 'kido', 'naiwa', 'bocchi', 'hajime', 'mimic', 'nikola', 'jimmy'];
      const key = chars[Math.floor(Math.random() * chars.length)];
      const bot = makePlayer(ctx.room, {
        name: '电脑·' + Engine.CHARS[key].name,
        charKey: key,
        ready: true,
        isAI: true
      });
      ctx.room.players.push(bot);
      bot.connected = true;
      touch(ctx.room);
      systemChat(ctx.room, bot.name + ' 加入了牌桌。');
      broadcastRoom(ctx.room);
      return;
    }

    case 'removeBot': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.hostId !== ctx.player.id) { sendError(conn, '只有房主可以移除电脑。'); return; }
      if (ctx.room.phase !== 'lobby') { sendError(conn, '牌局已经开始。'); return; }
      const bot = ctx.room.players.find((p) => p.id === msg.id && p.isAI);
      if (!bot) return;
      removePlayerFromRoom(ctx.room, bot, '被房主移出房间');
      return;
    }

    case 'setMode': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.hostId !== ctx.player.id) { sendError(conn, '只有房主可以切换模式。'); return; }
      if (ctx.room.phase !== 'lobby') { sendError(conn, '牌局已经开始。'); return; }
      const mode = msg.mode === 'firezone' ? 'firezone' : 'battle';
      ctx.room.mode = mode;
      broadcastRoom(ctx.room);
      return;
    }

    case 'start': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.hostId !== ctx.player.id) { sendError(conn, '只有房主可以开始牌局。'); return; }
      if (ctx.room.phase !== 'lobby') return;
      const min = minPlayersFor(ctx.room);
      if (ctx.room.players.length < min) {
        sendError(conn, ctx.room.mode === 'firezone' ? '烽火地带至少需要 4 名玩家（可以加电脑）。' : '至少需要 2 名玩家（可以加电脑）。');
        return;
      }
      if (!canStart(ctx.room)) { sendError(conn, '还有玩家没有准备，或已离线。'); return; }
      startGame(ctx.room);
      return;
    }

    case 'action': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.phase !== 'playing' || !ctx.room.game) return;
      const index = ctx.room.players.indexOf(ctx.player);
      const action = sanitizeAction(msg.action);
      if (!action) { sendError(conn, '无效的操作。', 'BAD_ACTION'); return; }
      const res = Engine.apply(ctx.room.game, index, action);
      if (res && res.ok === false) { sendError(conn, res.error, 'ILLEGAL_ACTION'); return; }
      afterEngineChange(ctx.room);
      return;
    }

    case 'chat': {
      const ctx = authorized(conn); if (!ctx) return;
      if (Date.now() - conn.lastChatAt < 600) return;
      const text = cleanText(msg.text, MAX_CHAT);
      if (!text) return;
      conn.lastChatAt = Date.now();
      pushChat(ctx.room, { name: ctx.player.name, text: text, playerId: ctx.player.id });
      return;
    }

    case 'rematch': {
      const ctx = authorized(conn); if (!ctx) return;
      if (ctx.room.phase !== 'over') return;
      if (ctx.room.hostId !== ctx.player.id) { sendError(conn, '只有房主可以再开一局。'); return; }
      const dropped = ctx.room.players.filter((p) => !p.isAI && !p.connected);
      if (dropped.length) {
        ctx.room.players = ctx.room.players.filter((p) => p.isAI || p.connected);
        systemChat(ctx.room, dropped.map((p) => p.name).join('、') + ' 已离线，移出牌桌。');
      }
      ctx.room.phase = 'lobby';
      ctx.room.game = null;
      ctx.room.deadline = 0;
      clearTimer(ctx.room);
      for (const p of ctx.room.players) p.ready = p.isAI;
      ensureHost(ctx.room);
      touch(ctx.room);
      systemChat(ctx.room, '房主开启了新一局，请重新准备。');
      broadcastRoom(ctx.room);
      return;
    }

    case 'leave':
      leaveRoom(conn);
      conn.send({ type: 'left' });
      return;

    default:
      sendError(conn, '未知的操作。', 'UNKNOWN');
  }
}

function sanitizeAction(action) {
  if (!action || typeof action !== 'object') return null;
  if (action.type === 'endTurn') {
    const out = { type: 'endTurn' };
    if (action.discardIds !== undefined) {
      if (!Array.isArray(action.discardIds) || action.discardIds.length > 30) return null;
      out.discardIds = [];
      for (const id of action.discardIds) {
        if (typeof id !== 'string' || id.length > 40) return null;
        out.discardIds.push(id);
      }
    }
    if (action.dreamDiscardIds !== undefined) {
      if (!Array.isArray(action.dreamDiscardIds) || action.dreamDiscardIds.length > 30) return null;
      out.dreamDiscardIds = [];
      for (const id of action.dreamDiscardIds) {
        if (typeof id !== 'string' || id.length > 40) return null;
        out.dreamDiscardIds.push(id);
      }
    }
    return out;
  }
  if (action.type === 'respond') return { type: 'respond', use: !!action.use };
  if (action.type === 'rollDice') return { type: 'rollDice' };
  if (action.type === 'rollLowPressure') return { type: 'rollLowPressure' };
  if (action.type === 'contract') return { type: 'contract', use: !!action.use };
  if (action.type === 'safeMove') {
    if (typeof action.cardId !== 'string' || action.cardId.length > 40) return null;
    return { type: 'safeMove', cardId: action.cardId, toHand: !!action.toHand };
  }
  if (action.type === 'copyCard') {
    if (typeof action.cardId !== 'string' || action.cardId.length > 40) return null;
    return { type: 'copyCard', cardId: action.cardId };
  }
  if (action.type === 'flipCoin') return { type: 'flipCoin' };
  if (action.type === 'hajimeSwap') {
    if (!Array.isArray(action.ownIds) || action.ownIds.length !== 2 ||
        action.ownIds.some((x) => typeof x !== 'string') ||
        !Number.isInteger(action.target)) return null;
    return { type: 'hajimeSwap', ownIds: action.ownIds, target: action.target };
  }
  if (action.type === 'equip') {
    if (typeof action.cardId !== 'string' || action.cardId.length > 40) return null;
    return { type: 'equip', cardId: action.cardId };
  }
  if (action.type === 'mulliganSkip') return { type: 'mulliganSkip' };
  if (action.type === 'visionPick') {
    if (action.slot !== 'weapon' && action.slot !== 'support' && action.slot !== 'special') return null;
    return { type: 'visionPick', slot: action.slot };
  }
  if (action.type === 'identityPick') {
    if (!Number.isInteger(action.index) || action.index < 0 || action.index > 8) return null;
    return { type: 'identityPick', index: action.index };
  }
  if (action.type === 'milkDragonPick' || action.type === 'tangxiaoPick') {
    if (!Number.isInteger(action.target) || action.target < 0 || action.target > 8) return null;
    return { type: action.type, target: action.target };
  }
  if (action.type === 'mulligan') {
    if (!Array.isArray(action.discardIds) || action.discardIds.length > 30) return null;
    const out = { type: 'mulligan', discardIds: [] };
    for (const id of action.discardIds) {
      if (typeof id !== 'string' || id.length > 40) return null;
      out.discardIds.push(id);
    }
    return out;
  }
  if (action.type === 'pickSteal') {
    if (!Array.isArray(action.indices) || action.indices.length > 10) return null;
    const out = { type: 'pickSteal', indices: [] };
    for (const n of action.indices) {
      if (!Number.isInteger(n) || n < 0 || n > 60) return null;
      out.indices.push(n);
    }
    return out;
  }
  if (action.type === 'play') {
    if (typeof action.cardId !== 'string' || action.cardId.length > 40) return null;
    const out = { type: 'play', cardId: action.cardId };
    if (action.target !== undefined && action.target !== null) {
      const t = Number(action.target);
      if (!Number.isInteger(t) || t < 0 || t >= MAX_PLAYERS) return null;
      out.target = t;
    }
    if (action.targets !== undefined) {
      if (!Array.isArray(action.targets) || action.targets.length > 2) return null;
      out.targets = [];
      for (const n of action.targets) {
        if (!Number.isInteger(n) || n < 0 || n >= MAX_PLAYERS) return null;
        out.targets.push(n);
      }
    }
    return out;
  }
  return null;
}

function startGame(room) {
  room.phase = 'playing';
  room.deadline = 0;
  clearTimer(room);
  const seed = crypto.randomInt(1, 2147483647);
  room.game = Engine.createGame({
    names: room.players.map((p) => p.name),
    chars: room.players.map((p) => p.charKey),
    ai: room.players.map((p) => p.isAI),
    mode: room.mode || 'battle',
    seed: seed
  });
  room.players.forEach((p) => { p.ready = false; });
  systemChat(room, '牌局开始！');
  broadcastRoom(room);
  refresh(room);
}

/* =========================================================================
   定期清理
   ========================================================================= */
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const humans = room.players.filter((p) => !p.isAI);
    const connected = humans.filter((p) => p.connected);
    if (!humans.length) {
      clearTimer(room);
      rooms.delete(code);
      continue;
    }
    if (!connected.length && now - room.updatedAt > 30 * 60 * 1000) {
      clearTimer(room);
      rooms.delete(code);
      console.log('[room] 回收无人房间', code);
      continue;
    }
    if (room.phase === 'lobby' && now - room.createdAt > 12 * 60 * 60 * 1000) {
      clearTimer(room);
      rooms.delete(code);
    }
  }
}, 60 * 1000).unref();

/* =========================================================================
   启动
   ========================================================================= */
function lanAddresses() {
  const out = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) out.push(net.address);
    }
  }
  return Array.from(new Set(out));
}

function advertisedLanUrls() {
  if (isLoopbackHost(HOST)) return [];
  const hosts = (HOST === '0.0.0.0' || HOST === '::')
    ? lanAddresses()
    : [HOST].concat(lanAddresses());
  return Array.from(new Set(hosts)).map((ip) => 'http://' + ip + ':' + PORT + '/');
}

server.listen(PORT, HOST, () => {
  const lines = [];
  lines.push('');
  lines.push('  🐔  鸡 · 元素牌局  联机服务器已启动');
  lines.push('  ' + '─'.repeat(52));
  lines.push('  服务器编号 #' + SERVER_ID);
  lines.push('  本机访问   http://localhost:' + PORT + BASE_PREFIX + '/');
  for (const ip of lanAddresses()) lines.push('  局域网     http://' + ip + ':' + PORT + BASE_PREFIX + '/');
  if (PUBLIC_URL) lines.push('  公网地址   ' + PUBLIC_URL);
  lines.push('  房间人数   ' + MIN_PLAYERS + '–' + MAX_PLAYERS + ' 人（可加电脑补位）');
  lines.push('  回合时限   ' + Math.round(TURN_MS / 1000) + ' 秒（超时自动结束回合）');
  lines.push('  局域网自检 http://<局域网IP>:' + PORT + BASE_PREFIX + '/health');
  lines.push('  ' + '─'.repeat(52));
  lines.push('  朋友连不上：先运行 allow-lan.bat 放行 TCP ' + PORT + '，并确认双方在同一网段。');
  lines.push('  公网联机：把本目录放到云服务器运行，或用 cloudflared / frp 做隧道。');
  lines.push('  直接双击 HTML 无法联机，必须通过本服务器访问。');
  lines.push('');
  console.log(lines.join('\n'));
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error('端口 ' + PORT + ' 已被占用。请设置 PORT=另一个端口 再启动。');
  } else {
    console.error(err);
  }
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\n正在关闭服务器…');
  for (const conn of connections) conn.close(1001, 'server shutdown');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 800).unref();
});

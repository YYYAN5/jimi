(function () {
  'use strict';

  var E = window.ChickenEngine;
  var $ = function (id) { return document.getElementById(id); };
  var EL = {
    app: $('app'), lobby: $('lobby'), lobbyHome: $('lobbyHome'), lobbyRoom: $('lobbyRoom'),
    homeChars: $('homeChars'), homeStatus: $('homeStatus'), playerName: $('playerName'),
    joinCode: $('joinCode'), btnCreate: $('btnCreate'), btnJoin: $('btnJoin'),
    roomCodeText: $('roomCodeText'), lobbyCount: $('lobbyCount'), lobbyPlayers: $('lobbyPlayers'),
    lobbyChars: $('lobbyChars'), lobbyHint: $('lobbyHint'), btnReady: $('btnReady'),
    btnStart: $('btnStart'), btnAddBot: $('btnAddBot'), lobbyChat: $('lobbyChat'),
    modeBattle: $('modeBattle'), modeFirezone: $('modeFirezone'),
    lobbyChatInput: $('lobbyChatInput'), btnLobbySend: $('btnLobbySend'),
    roomUrl: $('roomUrl'), roomShareHint: $('roomShareHint'), roomServerTag: $('roomServerTag'),
    serverLine: $('serverLine'), btnCopyUrl: $('btnCopyUrl'), btnCycleUrl: $('btnCycleUrl'),
    seats: $('seats'), center: $('center'), ticker: $('ticker'), actionbar: $('actionbar'),
    hand: $('hand'), myhp: $('myhp'), mychips: $('mychips'), mychar: $('mychar'),
    myname: $('myname'), myportrait: $('myportrait'), turnNo: $('turnNo'), myequip: $('myequip'),
    overlay: $('overlay'), sheet: $('sheet'), toast: $('toast'), btnEnd: $('btnEnd'),
    btnLog: $('btnLog'), mezone: document.querySelector('.mezone'),
    netbanner: $('netbanner'), btnRoom: $('btnRoom'), btnRole: $('btnRole'),
    btnMySkills: $('btnMySkills'), btnCharAct: $('btnCharAct'), btnCharLibrary: $('btnCharLibrary'),
    btnRoomRoster: $('btnRoomRoster')
  };

  window.AVATAR = window.AVATAR || {};
  window.AVATAR.zhuangzi = 'chars/zhuangzi-avatar.webp';
  window.AVATAR.yangguo = 'chars/yangguo-avatar.webp';
  window.AVATAR.hongmao = 'chars/hongmao-avatar.webp';
  window.AVATAR.shudi = 'chars/shudi-avatar.webp';
  window.AVATAR.oyasumi = 'chars/oyasumi-avatar.webp';
  window.AVATAR.xiaoxuan = 'chars/xiaoxuan-avatar.webp?v=20261104-imgfix1';
  window.AVATAR.kido = 'chars/kido-avatar.webp?v=20261104-imgfix1';
  window.AVATAR.naiwa = 'chars/naiwa-avatar.webp?v=20261105-newchar1';
  window.AVATAR.bocchi = 'chars/bocchi-avatar.webp?v=20261105-newchars1';
  window.AVATAR.hajime = 'chars/hajime-avatar.webp?v=20261105-newchars1';
  window.AVATAR.mimic = 'chars/mimic-avatar.webp?v=20261105-newchars1';
  window.AVATAR.nikola = 'chars/nikola-avatar.webp?v=20261105-newchars1';
  window.AVATAR.jimmy = 'chars/jimmy-avatar.webp?v=20261105-newchars1';
  window.AVART = window.AVART || {};
  window.AVART.zhuangzi = 'chars/zhuangzi-art.webp';
  window.AVART.yangguo = 'chars/yangguo-art.webp';
  window.AVART.hongmao = 'chars/hongmao-art.webp';
  window.AVART.shudi = 'chars/shudi-art.webp';
  window.AVART.oyasumi = 'chars/oyasumi-art.webp';
  window.AVART.xiaoxuan = 'chars/xiaoxuan-art.webp?v=20261104-imgfix1';
  window.AVART.kido = 'chars/kido-art.webp?v=20261104-imgfix1';
  window.AVART.naiwa = 'chars/naiwa-art.webp?v=20261105-newchar1';
  window.AVART.bocchi = 'chars/bocchi-art.webp?v=20261105-newchars1';
  window.AVART.hajime = 'chars/hajime-art.webp?v=20261105-newchars1';
  window.AVART.mimic = 'chars/mimic-art.webp?v=20261105-newchars1';
  window.AVART.nikola = 'chars/nikola-art.webp?v=20261105-newchars1';
  window.AVART.jimmy = 'chars/jimmy-art.webp?v=20261105-newchars1';

  var META = {
    plain: { elName: '风元素', color: '#7fd8dc', face: 'paimon' },
    sai: { elName: '草元素', color: '#8cd45a', face: 'nahida' },
    qiaozi: { elName: '火元素', color: '#ff8f5a', face: 'yoimiya' },
    zhuangzi: { elName: '梦元素', color: '#a9c4ff', face: 'zhuangzi' },
    yangguo: { elName: '剑意', color: '#d9a173', face: 'yangguo' },
    hongmao: { elName: '契约', color: '#ff9c8a', face: 'hongmao' },
    shudi: { elName: '电元素', color: '#e8c75a', face: 'shudi' },
    oyasumi: { elName: '水元素', color: '#8fd7d2', face: 'oyasumi' },
    xiaoxuan: { elName: '技术', color: '#d7a8c8', face: 'xiaoxuan' },
    kido: { elName: '樱元素', color: '#ff8fa8', face: 'kido' },
    naiwa: { elName: '奶元素', color: '#ffd75a', face: 'naiwa' },
    bocchi: { elName: '音元素', color: '#ff9ec4', face: 'bocchi' },
    hajime: { elName: '猫元素', color: '#ffb36b', face: 'hajime' },
    mimic: { elName: '模仿', color: '#b9c0c8', face: 'mimic' },
    nikola: { elName: '教练', color: '#c9a7ff', face: 'nikola' },
    jimmy: { elName: '猴元素', color: '#9ad17c', face: 'jimmy' }
  };
  var CHAR_FLAVOR = {
    plain: '来自提瓦特的应急食品。没有技能，但会一路吵你，也会在关键时刻替你挡刀。',
    sai: '草元素的神明。受伤会让她更快摸牌，累计三次有效攻击还会攒出一张蛋。',
    qiaozi: '烟花匠人。鸡和米在她手里可以互换，摸牌更多，手牌上限也更高。',
    zhuangzi: '鼓琴而歌的梦蝶之人。弃牌可换来更多摸牌，骰子则决定他能否多得一张。',
    yangguo: '独臂的剑客。低血时摸得更多，鸡在他手里没有上限，还能不断收回。',
    hongmao: '与恶魔签下契约的白狐。用生命换取鸡，再用造成伤害的鸡换回手牌。',
    shudi: '戴着耳机的鼠天帝。把牌藏进保险箱，失去生命时还能掷骰摸牌。',
    oyasumi: '戴头盔的鸭鸭。手里没有攻击牌时会突然加速，第一张鸡还能同时盯上两个人。',
    xiaoxuan: '技术型毛绒玩偶。能复制手牌，也能点一根蚊香碰碰运气。',
    kido: '红发的剑士。每失去三张牌就补一张，第一次倒下还会满血站起来。',
    naiwa: '软乎乎的黄色奶娃。会记住每一次唐笑，也会悄悄指定本局的奶龙。',
    bocchi: '粉色长发的社恐吉他手。越害怕越容易被击穿防线，但只剩 1 血时她的吉他会变得危险。',
    hajime: '戴醒狮帽的小猫。喜欢换牌，也总在每第三个回合多摸两张。',
    mimic: '没有固定技能的灰色模仿者，每局都会从另外两名角色身上各偷学一个技能。',
    nikola: '穿黑色球衣的教练。连续打空三张伤害牌会掏出若陀，累计损失生命则越战越强。',
    jimmy: '头顶菠萝叶的猴子。成对出牌会摸牌，亲手击杀后更会晋升齐天大圣。'
  };
  var ORDER = ['plain', 'sai', 'qiaozi', 'zhuangzi', 'yangguo', 'hongmao', 'shudi', 'oyasumi', 'xiaoxuan', 'kido', 'naiwa', 'bocchi', 'hajime', 'mimic', 'nikola', 'jimmy'];
  var GLYPH = {
    ji: '🐔', mi: '🍚', dan: '🥚', jiwang: '👑',
    tiandong: '🌋', daobao: '🦦', wuxiang: '⚡', ruotuo: '🐲',
    anemo: '🌪️', kokomi: '🌊', delusion: '👁️', vision: '🎯',
    statue: '🗿', aranara: '🌱', moon: '🌙',
    mistsplitter: '🗡️', zhongli: '🪨', dog: '🐶', six48: '💠',
    thunder: '🏹', grass: '🌾', mai: '🌸', nicole: '🎀', penguin: '🐧',
    canggu: '🎐', zhongmo: '🏹', songlai: '🎵'
  };
  var SHORT = {
    ji: '1 点伤害', mi: '规避', dan: '回血 1 点', jiwang: '2 点伤害',
    tiandong: '全场出鸡', daobao: '盲抽 2 张', wuxiang: '指定 1–2 人 1 伤', ruotuo: '2 伤 · 米减',
    anemo: '全场摸 1', kokomi: '自己摸 2', delusion: '指定出鸡', vision: '摧毁装备',
    statue: '满血复活', aranara: '指定摸 2', moon: '随机功能牌+鸡',
    mistsplitter: '鸡伤 +1', zhongli: '生命上限/回血', dog: '每轮挡 1 次', six48: '摸牌 +1',
    thunder: '首鸡算2张', grass: '5 伤换无想', mai: '鸡上限 +1', nicole: '摸牌后重摸', penguin: '归零回 1 血',
    canggu: '25% 收回功能牌', zhongmo: '30% 收回伤害牌', songlai: '10% 伤害 +1'
  };
  var CARD_SHORT = {
    ji: '鸡', mi: '米', dan: '蛋', jiwang: '鸡王',
    tiandong: '天动', daobao: '盗宝', wuxiang: '无想', ruotuo: '若陀',
    anemo: '风神', kokomi: '心海', delusion: '邪眼', vision: '眼狩',
    statue: '神像', aranara: '兰那罗', moon: '月神',
    mistsplitter: '雾切', zhongli: '钟离', dog: '狗哥', six48: '648',
    thunder: '飞雷', grass: '薙草', mai: '麻衣', nicole: '尼可', penguin: '企鹅',
    canggu: '苍古', zhongmo: '终末', songlai: '松籁'
  };
  var CARD_ART = {
    ji: 'cards/ji.svg',
    mi: 'cards/mi.svg',
    dan: 'cards/dan.svg',
    tiandong: 'cards/tiandong.webp',
    daobao: 'cards/daobao.webp',
    wuxiang: 'cards/wuxiang.webp',
    ruotuo: 'cards/ruotuo.webp',
    anemo: 'cards/anemo.webp',
    kokomi: 'cards/kokomi.webp',
    delusion: 'cards/delusion.webp',
    vision: 'cards/vision.webp',
    statue: 'cards/statue.webp',
    aranara: 'cards/aranara.webp?v=20261104-fnswap1',
    moon: 'cards/moon.webp?v=20261104-fnswap1',
    mistsplitter: 'cards/mistsplitter.webp',
    zhongli: 'cards/zhongli.webp',
    dog: 'cards/dog.webp',
    six48: 'cards/six48.webp',
    thunder: 'cards/thunder.webp',
    grass: 'cards/grass.webp',
    mai: 'cards/mai.webp',
    nicole: 'cards/nicole.webp',
    penguin: 'cards/penguin.webp',
    canggu: 'cards/canggu.webp?v=20261105-newchar1',
    zhongmo: 'cards/zhongmo.webp?v=20261105-newchar1',
    songlai: 'cards/songlai.webp?v=20261105-newchar1'
  };
  var EQUIP_TYPE = E.EQUIP_TYPE || {};
  var EQUIP_META = {
    weapon: { glyph: '武', name: '武器' },
    support: { glyph: '辅', name: '辅助' },
    special: { glyph: '特', name: '特殊' }
  };
  var ROLE_INFO = {
    boss: { name: '老板', side: '老板阵营', cls: 'role-boss' },
    escort: { name: '护航', side: '老板阵营', cls: 'role-escort' },
    gear: { name: '全装哥', side: '全装哥阵营', cls: 'role-gear' },
    nameless: { name: '无名', side: '无名', cls: 'role-nameless' },
    backstabber: { name: '背刺鼠', side: '背刺鼠', cls: 'role-backstabber' }
  };
  var CARD_FUNCTION = { tiandong: 1, daobao: 1, wuxiang: 1, ruotuo: 1 };
  var TARGET_HINT = {
    ji: '造成 1 点伤害，可被【米】规避；无武器时只能打相邻玩家',
    jiwang: '造成 2 点伤害，每张【米】减 1 点',
    daobao: '盲抽目标最多 2 张手牌加入自己手牌',
    ruotuo: '造成 2 点伤害，每张【米】减 1 点',
    aranara: '令一名其他存活玩家立刻从牌堆摸 2 张牌',
    vision: '选择目标装备栏中的 1 张装备摧毁',
    mi: '乔子：把【米】当【鸡】使用'
  };
  var KINDNAME = {
    '鸡': 'ji', '米': 'mi', '蛋': 'dan', '鸡王': 'jiwang',
    '天动万象': 'tiandong', '盗宝鼬': 'daobao', '无想的一刀': 'wuxiang', '若陀鸡王': 'ruotuo'
  };
  var SLOTS = {
    1: [[50, 20]],
    2: [[12, 55], [88, 55]],
    3: [[10, 70], [50, 18], [90, 70]],
    4: [[8, 78], [18, 17], [82, 17], [92, 78]],
    5: [[8, 78], [10, 18], [50, 15], [90, 18], [92, 78]],
    6: [[8, 78], [8, 20], [26, 16], [74, 16], [92, 20], [92, 78]],
    7: [[8, 78], [8, 20], [22, 16], [50, 14], [78, 16], [92, 20], [92, 78]]
  };
  var STORE_SESSION = 'chickenOnlineSession';
  var STORE_NAME = 'chickenOnlineName';
  var STORE_CHAR = 'chickenOnlineChar';

  var S = null, YOU = -1, MY_CHAR = 'plain', PREF_CHAR = 'plain';
  var targeting = null, lastLogSeq = -1, overShown = false;
  var seatCard = {}, slotKeys = {}, actionLock = false, INVITE_CODE = '';
  var PATH_HISTORY = [];
  var CARD_COLOR = {
    ji: '#ff8f6a', mi: '#8fd68a', dan: '#f4cf6e', jiwang: '#c89bff',
    tiandong: '#ffbf5a', daobao: '#7fb7ff', wuxiang: '#b28bff', ruotuo: '#ff7669',
    anemo: '#79e6d6', kokomi: '#8ec8ff', delusion: '#ff6d6d', vision: '#f0cf85',
    statue: '#9fe8c8', aranara: '#b9e88f', moon: '#c7a8ff'
  };
  var DISCARD_OPEN = false, DISCARD_NEED = 0, DISCARD_SELECTED = [];
  var STEAL_OPEN = false, STEAL_NEED = 0, STEAL_TOTAL = 0, STEAL_SELECTED = [];
  var DREAM_OPEN = false, DREAM_MIN = 0, DREAM_SELECTED = [];
  var DICE_LAYER = null, DICE_RESULT = null, DICE_TIMER = null, DICE_ROLLING = false, RAT_RESULT_PENDING = false;
  var SAFE_OPEN = false, ACT_OPEN = false, COPY_OPEN = false, MULTI_PICK = false, TARGET_PICKS = [];
  var HAJIME_OWN = [], HAJIME_TARGET = null;
  var EQUIP_OPEN = false, EQUIP_CARD_ID = '';
  var MULLIGAN_OPEN = false, MULLIGAN_SELECTED = [];
  var DELUSION_PICK = null;
  var WUXIANG_PICK = null;
  var PREVIEW_CARD_ID = '';
  var lastWheelSeq = 0, wheelInit = false;
  var LAST_COIN_SHOWN = 0;
  var COIN_LAYER = null, COIN_OPEN = false, COIN_ROLLING = false, COIN_RESULT = null, COIN_TIMER = null;
  var NET = {
    ws: null, connected: false, connecting: false, token: null, code: null, you: null,
    room: null, state: null, chat: [], deadlineAt: 0, turnSeconds: 40,
    retry: 0, reconnectTimer: null, pingTimer: null, replaced: false,
    resumeTimer: null, sessionReady: false, leaving: false,
    serverId: '', publicUrl: '', lanUrls: [], shareUrls: [], shareIndex: 0
  };

  /* =========================================================================
     基础工具
     ========================================================================= */
  function metaOf(key) { return META[key] || META.plain; }
  function avatarImg(face) {
    return '<img class="af" alt="" src="' + (window.AVATAR[face] || window.AVATAR.paimon) + '">';
  }
  function cardArtOf(kind) { return CARD_ART[kind] || ''; }
  function miniCardHtml(kind) {
    var art = cardArtOf(kind);
    if (art) {
      return '<div class="mini k-' + kind + ' artmini" style="background-image:url(' + art + ')">' +
        '<span class="mini-label">' + E.NAME[kind] + '</span></div>';
    }
    return '<div class="mini k-' + kind + '">' + GLYPH[kind] + '</div>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function displayName(p) { return p ? p.name : ''; }
  function shortNameByIndex(i) {
    if (!S || !S.players[i]) return '';
    return S.players[i].id === NET.you ? '你' : S.players[i].name;
  }
  function playerLabel(i) {
    if (!S || !S.players[i]) return '';
    return S.players[i].id === NET.you ? '你' : S.players[i].name;
  }
  function seatDisplayName(p) {
    return p.isAI ? p.name.replace(/^电脑·/, '') : p.name;
  }
  function me() { return S && YOU >= 0 ? S.players[YOU] : null; }
  function isFlexMe() { return hasSkillMe('qiaozi', 0); }
  function isZhuangzi() { return hasSkillMe('zhuangzi', 0) || hasSkillMe('zhuangzi', 1); }
  function isYangguo() { return hasSkillMe('yangguo', 0) || hasSkillMe('yangguo', 1); }
  function isHongmao() { return hasSkillMe('hongmao', 0) || hasSkillMe('hongmao', 1); }
  function isOyasumi() { return hasSkillMe('oyasumi', 0) || hasSkillMe('oyasumi', 1); }
  function isKido() { return hasSkillMe('kido', 0) || hasSkillMe('kido', 1); }
  function hasSkillMe(key, idx) {
    var m = me();
    if (!m) return false;
    if (m.charKey === key) return !(m.disabledSkills || []).includes(idx);
    return (m.copiedSkills || []).some(function (c) { return c.key === key && c.idx === idx && !c.disabled; });
  }
  function isShudi() { return hasSkillMe('shudi', 0); }
  function isXiaoxuan() { return hasSkillMe('xiaoxuan', 0) || hasSkillMe('xiaoxuan', 1); }
  function isHajime() { return hasSkillMe('hajime', 0); }
  function jiLimitMe() {
    var p = me();
    var base = p && hasSkillMe('yangguo', 1) ? 3 : E.CONFIG.jiPerTurn;
    return base + (p && p.equipment && p.equipment.support && p.equipment.support.kind === 'mai' ? 1 : 0);
  }
  function hasWeaponMe() {
    var p = me();
    return !!(p && p.equipment && p.equipment.weapon);
  }
  function jiReachableMe(pi) {
    if (!S || pi === YOU) return false;
    if (hasWeaponMe()) return true;
    var aliveOrder = [];
    for (var i = 0; i < S.players.length; i++) if (S.players[i].alive) aliveOrder.push(i);
    if (aliveOrder.length <= 2) return true;
    var pos = aliveOrder.indexOf(YOU);
    if (pos < 0) return false;
    var left = aliveOrder[(pos - 1 + aliveOrder.length) % aliveOrder.length];
    var right = aliveOrder[(pos + 1) % aliveOrder.length];
    return pi === left || pi === right;
  }
  function idxOf(id) {
    if (!S) return -1;
    for (var i = 0; i < S.players.length; i++) if (S.players[i].id === id) return i;
    return -1;
  }
  function canPlayNow() {
    return !!(S && NET.connected && !S.over && !S.pending && S.current === YOU && S.players[YOU] && S.players[YOU].alive);
  }
  function myRoomPlayer() {
    if (!NET.room) return null;
    for (var i = 0; i < NET.room.players.length; i++) {
      if (NET.room.players[i].id === NET.you) return NET.room.players[i];
    }
    return null;
  }
  function isHost() { return !!(NET.room && NET.room.host === NET.you); }
  function isFlexKey(key) { return key === 'qiaozi'; }

  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }
  function storeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* ignore */ }
  }
  function storeDel(key) {
    try { window.localStorage.removeItem(key); } catch (err) { /* ignore */ }
  }
  function saveSession() {
    if (NET.code && NET.token) storeSet(STORE_SESSION, JSON.stringify({ code: NET.code, token: NET.token }));
  }
  function loadSession() {
    try {
      var raw = storeGet(STORE_SESSION);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || !obj.code || !obj.token) return null;
      return obj;
    } catch (err) { return null; }
  }
  function clearSession() { storeDel(STORE_SESSION); }

  function toast(msg) {
    EL.toast.textContent = String(msg || '');
    EL.toast.classList.add('show');
    clearTimeout(toast.__timer);
    toast.__timer = setTimeout(function () { EL.toast.classList.remove('show'); }, 1700);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('已复制'); }, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('已复制'); } catch (err) { toast('复制失败，请手动复制'); }
      document.body.removeChild(ta);
    }
  }

  function isLoopbackHost(host) {
    return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  }

  function normalizeSharePage(url) {
    var s = String(url || '').trim();
    if (!s || !/^https?:\/\//i.test(s)) return '';
    try {
      var u = new URL(s);
      if (!u.pathname || u.pathname === '/') u.pathname = '/';
      else if (!/\.[a-z0-9]+$/i.test(u.pathname)) u.pathname += '/';
      u.hash = '';
      return u.toString();
    } catch (err) {
      return s.replace(/\/+$/, '') + '/';
    }
  }

  function shareUrlScore(url) {
    var host = '';
    try { host = new URL(url).hostname; } catch (err) { return 9; }
    if (/^192\.168\./.test(host)) return 0;
    if (/^10\./.test(host)) return 1;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return 2;
    if (/^169\.254\./.test(host)) return 9;
    return 5;
  }

  function buildShareUrls() {
    var list = [];
    if (NET.publicUrl) {
      list.push(normalizeSharePage(NET.publicUrl));
    } else if (location.protocol !== 'file:' && !isLoopbackHost(location.hostname)) {
      list.push(normalizeSharePage(location.origin + location.pathname));
    } else {
      list = (NET.lanUrls || []).map(normalizeSharePage).filter(Boolean);
      list.sort(function (a, b) { return shareUrlScore(a) - shareUrlScore(b); });
      if (!list.length) list.push(normalizeSharePage(location.origin + location.pathname));
    }
    var seen = {};
    NET.shareUrls = list.filter(function (u) {
      if (!u || seen[u]) return false;
      seen[u] = true;
      return true;
    });
    if (NET.shareIndex >= NET.shareUrls.length) NET.shareIndex = 0;
  }

  function currentSharePage() {
    if (!NET.shareUrls.length) buildShareUrls();
    return NET.shareUrls[NET.shareIndex] || normalizeSharePage(location.origin + location.pathname);
  }

  function inviteLink() {
    if (!NET.code) return '';
    if (location.protocol === 'file:') return NET.code;
    var base = currentSharePage();
    if (!base) return NET.code;
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'room=' + encodeURIComponent(NET.code);
  }

  function updateServerLine() {
    if (!EL.serverLine) return;
    if (!NET.connected || !NET.serverId) {
      EL.serverLine.textContent = '';
      EL.serverLine.classList.remove('warn');
      return;
    }
    var local = isLoopbackHost(location.hostname);
    EL.serverLine.textContent = '服务器 #' + NET.serverId + (local ? ' · 当前是本机地址' : '');
    EL.serverLine.classList.toggle('warn', local);
  }

  function updateRoomShare() {
    if (!EL.roomUrl || !NET.room) return;
    buildShareUrls();
    var url = currentSharePage();
    EL.roomUrl.textContent = url;
    EL.roomUrl.title = url;
    if (EL.roomServerTag) EL.roomServerTag.textContent = '服务器 #' + (NET.serverId || '?');
    if (EL.btnCycleUrl) EL.btnCycleUrl.hidden = NET.shareUrls.length < 2;

    var hint = '';
    var warn = false;
    var selectedIsLoopback = false;
    try { selectedIsLoopback = isLoopbackHost(new URL(url).hostname); } catch (err) { /* ignore */ }
    var selectedPrivate = shareUrlScore(url) <= 2;
    if (NET.publicUrl) {
      hint = '已使用 PUBLIC_URL 公网地址，朋友直接打开即可。';
    } else if (isLoopbackHost(location.hostname)) {
      if (!selectedIsLoopback) {
        hint = '你正在用本机地址，已自动换成局域网地址；远程朋友请用公网隧道/域名。';
      } else {
        hint = '当前地址只有本机能访问，朋友无法加入。请用局域网 IP 打开，或配置 PUBLIC_URL / 公网隧道。';
        warn = true;
      }
    } else if (selectedPrivate) {
      hint = '这是局域网地址，只适合同一网络的朋友；远程朋友请用 PUBLIC_URL 或公网隧道。';
    } else {
      hint = '朋友用这个地址打开即可；打不开时检查同一网络、防火墙，或点「换地址」。';
    }
    if (NET.shareUrls.length > 1) hint += ' 可点「换地址」切换网卡。';
    if (EL.roomShareHint) {
      EL.roomShareHint.textContent = hint;
      EL.roomShareHint.classList.toggle('warn', warn);
    }
  }

  /* =========================================================================
     网络
     ========================================================================= */
  function wsUrl() {
    var proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    var configured = new URLSearchParams(location.search).get('ws');
    if (configured) {
      try {
        var endpoint = new URL(configured, location.href);
        endpoint.protocol = proto;
        return endpoint.toString();
      } catch (err) { /* use the page path */ }
    }
    var base = location.pathname.replace(/\/index\.html?$/i, '').replace(/\/+$/, '');
    return proto + '//' + location.host + base + '/ws';
  }

  function connect() {
    if (NET.replaced) return;
    if (NET.ws && (NET.ws.readyState === 0 || NET.ws.readyState === 1)) return;
    if (!location.host || location.protocol === 'file:') {
      setHomeStatus('请先运行 node server.js，再打开 http://localhost:8787；不能直接双击 HTML。', true);
      return;
    }
    NET.connecting = true;
    setBanner('正在连接服务器…', false);
    var ws;
    try { ws = new WebSocket(wsUrl()); } catch (err) {
      NET.connecting = false;
      scheduleReconnect();
      return;
    }
    NET.ws = ws;

    ws.onopen = function () {
      NET.connected = true;
      NET.connecting = false;
      NET.retry = 0;
      setBanner('', false);
      startPing();
      tryResume();
      renderLobby();
      if (!NET.room) {
        setHomeStatus(INVITE_CODE
          ? '房间码 ' + INVITE_CODE + ' 已填好，输入昵称后点「加入」。'
          : '已连接服务器。创建房间，或用房间码加入。', false);
      }
    };

    ws.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(ev.data); } catch (err) { return; }
      if (!msg || typeof msg.type !== 'string') return;
      onMessage(msg);
    };

    ws.onclose = function (ev) {
      NET.connected = false;
      NET.connecting = false;
      stopPing();
      clearTimeout(NET.resumeTimer);
      updateServerLine();
      if (ev && ev.code === 4001) {
        NET.replaced = true;
        clearSession();
        showReplaced();
        return;
      }
      if (NET.replaced) return;
      scheduleReconnect();
    };
    ws.onerror = function () { /* onclose 会接管 */ };
  }

  function send(obj) {
    if (!NET.ws || NET.ws.readyState !== 1) {
      toast('连接已断开，正在重连…');
      return false;
    }
    try { NET.ws.send(JSON.stringify(obj)); return true; } catch (err) { toast('发送失败，请重试'); return false; }
  }

  function startPing() {
    stopPing();
    NET.pingTimer = setInterval(function () {
      if (NET.ws && NET.ws.readyState === 1) send({ type: 'ping', t: Date.now() });
    }, 20000);
  }
  function stopPing() {
    if (NET.pingTimer) { clearInterval(NET.pingTimer); NET.pingTimer = null; }
  }

  function scheduleReconnect() {
    if (NET.reconnectTimer || NET.replaced) return;
    var delay = Math.min(6000, 700 * Math.pow(1.55, NET.retry++));
    setBanner('连接断开，' + Math.ceil(delay / 1000) + ' 秒后重连…', true);
    NET.reconnectTimer = setTimeout(function () {
      NET.reconnectTimer = null;
      connect();
    }, delay);
  }

  function tryResume() {
    var saved = loadSession();
    if (!NET.room && INVITE_CODE && saved && String(saved.code).toUpperCase() !== INVITE_CODE) {
      /* 点开的是新邀请链接时，不要自动回到旧房间 */
      clearSession();
      saved = null;
    }
    var code = (NET.code || (saved && saved.code) || '').toUpperCase();
    var token = NET.token || (saved && saved.token) || '';
    if (!code || !token) {
      NET.sessionReady = true;
      showLobby(true);
      renderLobby();
      return;
    }
    NET.sessionReady = true;
    NET.code = code;
    NET.token = token;
    send({ type: 'resume', code: code, token: token });
    clearTimeout(NET.resumeTimer);
    NET.resumeTimer = setTimeout(function () {
      if (NET.room) return;
      clearSession();
      NET.code = null; NET.token = null;
      setHomeStatus('恢复上次牌局超时，请重新加入。', true);
      renderLobby();
    }, 5000);
  }

  function setBanner(text, bad) {
    if (!text) {
      EL.netbanner.classList.remove('show', 'bad');
      EL.netbanner.textContent = '';
      return;
    }
    EL.netbanner.textContent = text;
    EL.netbanner.classList.add('show');
    EL.netbanner.classList.toggle('bad', !!bad);
  }

  function onMessage(msg) {
    if (NET.leaving && (msg.type === 'room' || msg.type === 'state')) return;
    switch (msg.type) {
      case 'hello':
        NET.turnSeconds = msg.turnSeconds || 40;
        NET.maxPlayers = msg.maxPlayers || 8;
        NET.serverId = String(msg.serverId || '');
        NET.publicUrl = String(msg.publicUrl || '');
        NET.lanUrls = Array.isArray(msg.lanUrls) ? msg.lanUrls : [];
        buildShareUrls();
        updateServerLine();
        updateRoomShare();
        break;
      case 'session':
        NET.token = msg.token;
        NET.code = msg.code;
        NET.you = msg.you;
        NET.replaced = false;
        NET.leaving = false;
        NET.sessionReady = true;
        clearTimeout(NET.resumeTimer);
        saveSession();
        setBanner('', false);
        if (msg.resumed) toast('已回到原座位');
        break;
      case 'room':
        applyRoom(msg);
        break;
      case 'state':
        applyState(msg);
        break;
      case 'chat':
        addChat(msg.message);
        break;
      case 'resume_failed':
        clearTimeout(NET.resumeTimer);
        clearSession();
        NET.leaving = false;
        NET.code = null; NET.token = null; NET.room = null; NET.state = null;
        S = null; YOU = -1;
        setHomeStatus(msg.reason || '恢复牌局失败，请重新加入。', true);
        showLobby(true);
        renderLobby();
        break;
      case 'replaced':
        NET.replaced = true;
        clearSession();
        break;
      case 'left':
        NET.leaving = false;
        break;
      case 'pong':
        break;
      case 'error':
        actionLock = false;
        DICE_ROLLING = false;
        RAT_RESULT_PENDING = false;
        COIN_OPEN = false;
        COIN_ROLLING = false;
        if (DISCARD_OPEN || STEAL_OPEN || DREAM_OPEN || SAFE_OPEN || ACT_OPEN || COPY_OPEN || EQUIP_OPEN) closeSheet();
        render();
        if (msg.code === 'NO_SUCH_ROOM') {
          var sid = NET.serverId ? '#' + NET.serverId : '未知';
          setHomeStatus((msg.message || '找不到房间。') +
            ' 请确认房主还在房间、服务器没有重启，并且你们连接的是同一台服务器（你连接的是 ' + sid +
            '）。不要使用 localhost 邀请链接，改用房主房间页上的「联机地址」。', true);
          toast('找不到房间：请检查联机地址和服务器编号');
          showLobby(true);
          renderLobby();
        } else {
          toast(msg.message || '操作失败');
        }
        if (msg.code === 'ROOM_GONE' || msg.code === 'NOT_IN_ROOM' || msg.code === 'STALE') {
          clearSession();
          NET.room = null; NET.state = null; S = null; YOU = -1;
          showLobby(true);
          renderLobby();
        }
        break;
    }
  }

  function showReplaced() {
    setBanner('', false);
    openSheet('<h2>连 接 已 转 移</h2><div class="divider"></div>' +
      '<p style="text-align:center">这个座位已经在另一个窗口或设备上连接，当前窗口不再操作牌局。</p>' +
      '<button class="close" data-act="reload">重新载入</button>');
  }

  /* =========================================================================
     房间 / 大厅
     ========================================================================= */
  function applyRoom(room) {
    var prev = NET.room;
    NET.room = room;
    NET.code = room.code;
    NET.you = room.you;
    if (room.chat) setChat(room.chat);
    if (room.phase === 'lobby') {
      if (prev && prev.phase !== 'lobby') resetGame();
      if (prev && prev.phase === 'over') closeSheet();
      showLobby(true);
    } else {
      showLobby(false);
    }
    renderLobby();
    updateSheetRoom();
  }

  function applyState(st) {
    var first = !S || S.code !== st.code || (S.over && !st.over);
    var prev = S;
    var prevRoll = prev && prev.pending && prev.pending.type === 'rollDice' ? prev.pending.from : null;
    S = st;
    if (typeof S.logSeq !== 'number') S.logSeq = S.log.length;
    NET.state = st;
    if (DISCARD_OPEN || STEAL_OPEN || DREAM_OPEN || SAFE_OPEN || ACT_OPEN || COPY_OPEN || EQUIP_OPEN) closeSheet();
    NET.code = st.code;
    YOU = idxOf(st.you);
    if (YOU < 0) YOU = 0;
    MY_CHAR = S.players[YOU] ? S.players[YOU].charKey : MY_CHAR;
    NET.deadlineAt = st.deadline > 0 ? Date.now() + st.deadline : 0;
    if (S.players[YOU]) {
      var lc = S.players[YOU].lastCoin || 0;
      if (!lc) LAST_COIN_SHOWN = 0;
      else if (lc !== LAST_COIN_SHOWN) {
        LAST_COIN_SHOWN = lc;
        if (MY_CHAR === 'xiaoxuan') showCoinResult(lc === 1);
      }
    }
    if (S.pending && S.pending.type === 'mulligan' && S.pending.decider === YOU) {
      if (!MULLIGAN_OPEN) openMulliganSheet();
    } else if (MULLIGAN_OPEN) {
      closeSheet();
    }
    targeting = null;
    DELUSION_PICK = null;
    WUXIANG_PICK = null;
    MULTI_PICK = false;
    TARGET_PICKS = [];
    actionLock = false;
    EL.app.classList.add('in-game');
    if (prevRoll != null && (!S.pending || S.pending.type !== 'rollDice')) {
      var roller = S.players[prevRoll];
      if (roller && roller.lastRoll) showDiceResult(prevRoll, roller.lastRoll, 'zhuangzi');
    }
    if (RAT_RESULT_PENDING && !S.pending) {
      var ratP = S.players[YOU];
      if (ratP && ratP.ratLastRoll) showDiceResult(YOU, ratP.ratLastRoll, 'rat');
      RAT_RESULT_PENDING = false;
    }

    if (first) {
      lastLogSeq = S.logSeq;
      PATH_HISTORY = [];
      seatCard = {}; slotKeys = {};
      overShown = false;
      setBoardArt(MY_CHAR);
      showSplash(MY_CHAR);
    } else if (lastLogSeq > S.logSeq) {
      lastLogSeq = S.logSeq;
    }

    showLobby(false);
    if (S.over) {
      if (!overShown) {
        overShown = true;
        setTimeout(function () { if (S && S.over) showOver(); }, 620);
      }
    } else {
      overShown = false;
    }
    render();
    if (prev && prev.code !== st.code) toast('牌局开始');
  }

  function resetGame() {
    S = null; YOU = -1; targeting = null; lastLogSeq = -1;
    overShown = false; seatCard = {}; slotKeys = {}; actionLock = false; PATH_HISTORY = [];
    NET.state = null; NET.deadlineAt = 0;
    EL.app.classList.remove('in-game');
    EL.app.classList.remove('has-action');
    EL.seats.innerHTML = '';
    EL.hand.innerHTML = '';
    EL.center.innerHTML = '';
    EL.ticker.innerHTML = '';
    EL.actionbar.className = 'actionbar';
    EL.turnNo.textContent = '联机大厅';
    EL.btnCharAct.hidden = true;
    DICE_RESULT = null; DICE_ROLLING = false;
    COIN_RESULT = null; COIN_OPEN = false; COIN_ROLLING = false;
    clearTimeout(COIN_TIMER);
    if (COIN_LAYER) { COIN_LAYER.className = 'coinlayer'; COIN_LAYER.innerHTML = ''; }
    clearTimeout(DICE_TIMER);
    if (DICE_LAYER) { DICE_LAYER.className = 'dicelayer'; DICE_LAYER.innerHTML = ''; }
  }

  function setChat(list) {
    NET.chat = (list || []).slice(-60);
    renderLobbyChat();
    renderSheetChat();
  }
  function addChat(message) {
    if (!message) return;
    for (var i = 0; i < NET.chat.length; i++) if (NET.chat[i].id === message.id) return;
    NET.chat.push(message);
    if (NET.chat.length > 60) NET.chat.shift();
    renderLobbyChat();
    renderSheetChat();
  }

  function showLobby(show) {
    EL.lobby.hidden = !show;
    EL.app.classList.toggle('lobby-on', !!show);
    if (show) {
      EL.app.classList.remove('in-game');
      renderLobby();
      if (!NET.room) setBoardArt(PREF_CHAR);
    }
  }

  function setHomeStatus(text, bad) {
    EL.homeStatus.textContent = text || '';
    EL.homeStatus.classList.toggle('bad', !!bad);
  }

  /* ---------- 角色技能 / 本局阵容 ---------- */
  function skillParts(text) {
    var i = String(text).indexOf(' · ');
    if (i < 0) return { title: String(text), desc: '' };
    return { title: String(text).slice(0, i), desc: String(text).slice(i + 3) };
  }

  function skillBlockHtml(key) {
    var disabled = arguments.length > 1 ? (arguments[1] || []) : [];
    var copied = arguments.length > 2 ? arguments[2] : null;
    var list = E.CHARS[key].skills;
    if (key === 'mimic' && copied && copied.length) {
      list = copied.map(function (c) { return E.CHARS[c.key] ? E.CHARS[c.key].skills[c.idx] : '复制技能'; });
    }
    return list.map(function (s, idx) {
      var p = skillParts(s);
      var off = disabled.indexOf(idx) >= 0 || !!(copied && copied[idx] && copied[idx].disabled);
      return '<div class="skill-block' + (off ? ' disabled-skill' : '') + '">' +
        '<div class="skill-name"><span class="skill-star">✦</span>' + esc(p.title) +
        (off ? '<span class="skill-off">已失效</span>' : '') + '</div>' +
        (p.desc ? '<div class="skill-desc">' + esc(p.desc) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function charIdentityHtml(key) {
    var ch = E.CHARS[key], m = metaOf(key);
    return '<div class="char-id" style="--el:' + m.color + '">' +
      '<div class="char-avatar-lg">' + avatarImg(m.face) + '</div>' +
      '<div class="char-id-text">' +
      '<div class="char-name">' + ch.name + '<span class="char-el">' + m.elName + '</span></div>' +
      '<div class="char-meta"><span>♥ ' + ch.hp + ' 血</span><span>手牌上限 ' + ch.handLimit + '</span></div>' +
      '</div></div>';
  }

  function roomPlayerById(id) {
    if (!NET.room) return null;
    for (var i = 0; i < NET.room.players.length; i++) {
      if (NET.room.players[i].id === id) return NET.room.players[i];
    }
    return null;
  }

  function playerContextById(id) {
    var rp = roomPlayerById(id), sp = null, index = -1;
    if (S) {
      for (var i = 0; i < S.players.length; i++) {
        if (S.players[i].id === id) { sp = S.players[i]; index = i; break; }
      }
    }
    var charKey = sp ? sp.charKey : (rp ? rp.charKey : '');
    return {
      id: id, room: rp, state: sp, index: index, charKey: charKey,
      name: sp ? sp.name : (rp ? rp.name : ''),
      isYou: id === NET.you,
      isHost: !!(NET.room && NET.room.host === id),
      isAI: !!(sp ? sp.isAI : (rp && rp.isAI)),
      connected: !!(sp ? sp.connected : (rp && rp.connected)),
      alive: sp ? sp.alive : true,
      disabledSkills: sp && Array.isArray(sp.disabledSkills) ? sp.disabledSkills : [],
      copiedSkills: sp && Array.isArray(sp.copiedSkills) ? sp.copiedSkills : []
    };
  }

  function playerStatusText(ctx) {
    if (!ctx) return '';
    if (ctx.state) {
      var bits = [];
      if (!ctx.state.alive) bits.push('已出局');
      bits.push('生命 ' + ctx.state.hp + '/' + ctx.state.maxHp +
        (ctx.state.bonusHp ? ' + 额外 ' + ctx.state.bonusHp : ''));
      bits.push('手牌 ' + ctx.state.handCount);
      if (ctx.state.charKey === 'sai') bits.push('伤 ' + ctx.state.dmgAcc + '/3 · 击 ' + ctx.state.hitAcc + '/4');
      return bits.join(' · ');
    }
    if (ctx.room) return ctx.room.ready ? '已准备' : '未准备';
    return '';
  }

  function charDetailHtml(key, playerId) {
    var ctx = playerId ? playerContextById(playerId) : null;
    var ch = E.CHARS[key], m = metaOf(key);
    var canPick = !NET.room || NET.room.phase === 'lobby';
    var html = '<h2>' + (ctx ? '玩 家 角 色' : '角 色 技 能') + '</h2>' +
      '<div class="sub2">' + (ctx ? esc(ctx.name) : '角色图鉴') + '</div>' +
      '<div class="divider"></div>' +
      '<div class="char-detail" style="--el:' + m.color + '">' + charIdentityHtml(key);
    if (ctx) {
      var badges = [];
      if (ctx.isYou) badges.push('你');
      if (ctx.isHost) badges.push('房主');
      if (ctx.isAI) badges.push('电脑');
      if (!ctx.connected) badges.push('离线');
      html += '<div class="char-live">' +
        '<div class="char-live-name">' + esc(ctx.name) +
        (badges.length ? '<span class="char-badges">' + badges.map(function (b) { return '<i>' + b + '</i>'; }).join('') + '</span>' : '') +
        '</div>' +
        '<div class="char-live-status">' + esc(playerStatusText(ctx)) + '</div>' +
        '</div>';
    }
    html += '<div class="char-flavor">' + esc(CHAR_FLAVOR[key] || '') + '</div>' +
      '<div class="char-skills">' + skillBlockHtml(key, ctx ? ctx.disabledSkills : [], ctx ? ctx.copiedSkills : null) + '</div>' +
      '</div>';
    if (NET.room) {
      html += '<button class="close ghost2" data-act="roster">查看本局所有角色</button>';
    }
    if (canPick) {
      html += '<button class="close" data-act="pickchar" data-char="' + key + '">选为出战角色</button>';
    }
    html += '<button class="close ghost2" data-act="close">关闭</button>';
    return html;
  }

  function openCharDetail(key, playerId) {
    if (!E.CHARS[key]) return;
    openSheet(charDetailHtml(key, playerId));
    EL.sheet.classList.add('char-detail-sheet');
  }

  function showCharLibrary() {
    var canPick = !NET.room || NET.room.phase === 'lobby';
    var html = '<h2>角 色 图 鉴</h2><div class="sub2">开局前随时查看三名角色的技能</div><div class="divider"></div>';
    html += ORDER.map(function (key) {
      var m = metaOf(key);
      return '<div class="lib-char" style="--el:' + m.color + '">' +
        charIdentityHtml(key) +
        '<div class="char-flavor">' + esc(CHAR_FLAVOR[key]) + '</div>' +
        '<div class="char-skills">' + skillBlockHtml(key) + '</div>' +
        (canPick ? '<button class="pick-role" data-act="pickchar" data-char="' + key + '">选择 ' + E.CHARS[key].name + '</button>' : '') +
        '</div>';
    }).join('');
    html += '<button class="close ghost2" data-act="close">关闭</button>';
    openSheet(html);
  }

  function rosterRows() {
    var rows = [];
    if (S) {
      S.players.forEach(function (p, i) {
        var rp = roomPlayerById(p.id);
        rows.push({
          id: p.id, name: p.name, charKey: p.charKey, hp: p.hp, maxHp: p.maxHp, bonusHp: p.bonusHp || 0,
          handCount: p.handCount, alive: p.alive, isAI: p.isAI, connected: p.connected,
          isHost: !!(NET.room && NET.room.host === p.id), ready: rp && rp.ready,
          current: !S.over && S.current === i
        });
      });
    } else if (NET.room) {
      NET.room.players.forEach(function (p) {
        var ch = E.CHARS[p.charKey] || E.CHARS.plain;
        rows.push({
          id: p.id, name: p.name, charKey: p.charKey, hp: ch.hp, maxHp: ch.hp,
          handCount: 0, alive: true, isAI: p.isAI, connected: p.connected,
          isHost: p.isHost, ready: p.ready, current: false
        });
      });
    }
    return rows;
  }

  function showRoster() {
    if (!NET.room) { showCharLibrary(); return; }
    var rows = rosterRows();
    var canPick = NET.room.phase === 'lobby';
    var html = '<h2>本 局 角 色</h2><div class="sub2">点击玩家，查看完整技能与当前状态</div><div class="divider"></div><div class="roster">';
    html += rows.map(function (r) {
      var m = metaOf(r.charKey);
      var ch = E.CHARS[r.charKey] || E.CHARS.plain;
      var badges = [];
      if (r.id === NET.you) badges.push('你');
      if (r.isHost) badges.push('房主');
      if (r.isAI) badges.push('电脑');
      if (!r.connected) badges.push('离线');
      if (r.current) badges.push('行动中');
      var status = r.current ? '当前回合'
        : (!r.alive ? '已出局'
          : (canPick ? (r.ready ? '已准备' : '未准备') : '生命 ' + r.hp + '/' + r.maxHp + ' · 手牌 ' + r.handCount));
      return '<div class="roster-row' + (r.current ? ' current' : '') + '" data-open-player="' + esc(r.id) + '" style="--el:' + m.color + '">' +
        '<div class="rr-avatar">' + avatarImg(m.face) + '<span class="rr-hp">' + (r.alive ? r.hp : '×') + '</span></div>' +
        '<div class="rr-main"><div class="rr-name">' + esc(r.name) +
        (badges.length ? '<span class="rr-badges">' + badges.map(function (b) { return '<i>' + b + '</i>'; }).join('') + '</span>' : '') +
        '</div><div class="rr-sub">' + ch.name + ' · ' + m.elName + ' · ' + status + '</div>' +
        '<div class="rr-skills">' + ch.skills.map(function (s) { return esc(skillParts(s).title); }).join(' / ') + '</div></div>' +
        '<div class="rr-arrow">›</div></div>';
    }).join('');
    html += '</div>';
    html += '<button class="close" data-act="library">角色图鉴</button>';
    html += '<button class="close ghost2" data-act="close">关闭</button>';
    openSheet(html);
  }

  function openPlayerDetail(id) {
    var ctx = playerContextById(id);
    if (!ctx || !ctx.charKey) { toast('还没有角色信息'); return; }
    openCharDetail(ctx.charKey, id);
  }

  function pickCharacter(key) {
    if (!E.CHARS[key]) return;
    var canPick = !NET.room || NET.room.phase === 'lobby';
    if (!canPick) return;
    PREF_CHAR = key;
    storeSet(STORE_CHAR, PREF_CHAR);
    buildHomeChars();
    if (NET.room) send({ type: 'char', charKey: key });
    else setBoardArt(key);
    closeSheet();
    toast('已选择 ' + E.CHARS[key].name);
  }

  function buildHomeChars() {
    EL.homeChars.innerHTML = ORDER.map(function (key) {
      var ch = E.CHARS[key], m = metaOf(key);
      return '<div class="home-char' + (key === PREF_CHAR ? ' on' : '') + '" data-home-char="' + key + '" style="--el:' + m.color + '">' +
        '<span class="hc-info" data-char-info="' + key + '" title="查看技能">?</span>' +
        '<div class="pf">' + avatarImg(m.face) + '</div>' +
        '<div class="nm">' + ch.name + '</div>' +
        '<div class="hp">' + new Array(ch.hp + 1).join('♥') + '</div>' +
        '<div class="el">' + m.elName + '</div>' +
        '</div>';
    }).join('');
  }

  function buildRoomChars() {
    var mine = myRoomPlayer();
    var cur = mine ? mine.charKey : PREF_CHAR;
    EL.lobbyChars.innerHTML = ORDER.map(function (key) {
      var m = metaOf(key);
      return '<button class="room-char' + (key === cur ? ' on' : '') + '" data-room-char="' + key + '" style="--el:' + m.color + '">' +
        avatarImg(m.face) + '<div class="nm">' + E.CHARS[key].name + '</div></button>';
    }).join('');
  }

  function playerStateHtml(p) {
    if (p.isAI) return { cls: '', text: '电脑' };
    if (!p.connected) return { cls: 'off', text: '离线' };
    if (p.ready) return { cls: 'ready', text: '已准备' };
    return { cls: '', text: '未准备' };
  }

  function renderLobby() {
    if (!NET.room) {
      EL.lobbyHome.hidden = false;
      EL.lobbyRoom.hidden = true;
      EL.btnCreate.disabled = !NET.connected;
      EL.btnJoin.disabled = !NET.connected;
      updateServerLine();
      if (!NET.connected && NET.connecting) setHomeStatus('正在连接服务器…', false);
      else if (!NET.connected && location.protocol !== 'file:') setHomeStatus('无法连接服务器，请确认 node server.js 正在运行。', true);
      return;
    }

    EL.lobbyHome.hidden = true;
    EL.lobbyRoom.hidden = false;
    var room = NET.room, mine = myRoomPlayer(), host = isHost();
    var mode = room.mode === 'firezone' ? 'firezone' : 'battle';
    EL.roomCodeText.textContent = room.code;
    EL.lobbyCount.textContent = room.players.length + '/' + room.maxPlayers;
    EL.modeBattle.classList.toggle('active', mode === 'battle');
    EL.modeFirezone.classList.toggle('active', mode === 'firezone');
    EL.modeBattle.disabled = !host;
    EL.modeFirezone.disabled = !host;
    EL.modeBattle.title = host ? '切换为全面战场' : '只有房主可以切换模式';
    EL.modeFirezone.title = host ? '切换为烽火地带（至少4人）' : '只有房主可以切换模式';
    updateRoomShare();

    EL.lobbyPlayers.innerHTML = room.players.map(function (p) {
      var m = metaOf(p.charKey), st = playerStateHtml(p);
      return '<div class="playerrow clickable' + (p.id === NET.you ? ' me' : '') + '" data-open-player="' + esc(p.id) + '" style="--el:' + m.color + '" title="点击查看角色技能">' +
        '<div class="pf">' + avatarImg(m.face) + '</div>' +
        '<div class="pinfo"><div class="pname">' + (p.isHost ? '<span class="crown">✦ </span>' : '') +
        esc(p.name) + (p.id === NET.you ? '（你）' : '') + '</div>' +
        '<div class="pchar">' + E.CHARS[p.charKey].name + ' · ' + m.elName + '</div></div>' +
        '<div class="state ' + st.cls + '">' + st.text + '</div>' +
        '<span class="row-chev">›</span>' +
        (host && p.isAI ? '<button class="kick" data-remove-bot="' + esc(p.id) + '" title="移除电脑">×</button>' : '') +
        '</div>';
    }).join('');

    buildRoomChars();

    var humans = room.players.filter(function (p) { return !p.isAI; });
    var offline = humans.filter(function (p) { return !p.connected; });
    var unready = room.players.filter(function (p) { return !p.ready && !p.isAI; });
    var hint = '';
    if (room.players.length < room.minPlayers) {
      hint = mode === 'firezone'
        ? '烽火地带至少需要 4 人。可以点「+ 电脑」补位。'
        : '至少需要 2 人。可以点「+ 电脑」补位。';
    } else if (offline.length) hint = '有玩家离线，等待重连或请其离开。';
    else if (unready.length) hint = '等待 ' + unready.map(function (p) { return p.name; }).join('、') + ' 准备。';
    else if (!host) hint = '全员准备完毕，等待房主开始牌局。';
    else hint = mode === 'firezone' ? '烽火地带：全员准备完毕，可以开始盲选身份。' : '全面战场：全员准备完毕，可以开始牌局。';
    EL.lobbyHint.textContent = hint;
    EL.lobbyHint.classList.toggle('good', room.canStart);

    EL.btnReady.hidden = false;
    EL.btnReady.disabled = !mine;
    EL.btnReady.textContent = mine && mine.ready ? '取消准备' : '准 备';
    EL.btnReady.classList.toggle('primary', !(mine && mine.ready));
    EL.btnStart.hidden = !host;
    EL.btnStart.disabled = !room.canStart;
    EL.btnAddBot.hidden = !host;
    EL.btnAddBot.disabled = room.players.length >= room.maxPlayers;
    renderLobbyChat();
  }

  function renderLobbyChat() {
    if (!EL.lobbyChat) return;
    EL.lobbyChat.innerHTML = chatHtml(NET.chat, '还没有人说话，打个招呼吧。');
    EL.lobbyChat.scrollTop = EL.lobbyChat.scrollHeight;
  }

  function chatHtml(list, emptyText) {
    if (!list || !list.length) return '<div class="empty">' + esc(emptyText || '暂无消息') + '</div>';
    return list.map(function (m) {
      if (m && m.sys) return '<div class="cm sys">' + esc(m.text) + '</div>';
      return '<div class="cm"><b>' + esc(m.name) + '</b>：' + esc(m.text) + '</div>';
    }).join('');
  }

  function renderSheetChat() {
    var box = $('sheetChat');
    if (!box) return;
    box.innerHTML = chatHtml(NET.chat, '还没有消息');
    box.scrollTop = box.scrollHeight;
  }

  function updateSheetRoom() {
    if (!NET.room) return;
    var codeEl = $('sheetRoomCode');
    if (codeEl) codeEl.textContent = NET.room.code;
    var shareEl = $('sheetShareUrl');
    if (shareEl) shareEl.textContent = currentSharePage();
    var box = $('sheetRoomPlayers');
    if (box) {
      box.innerHTML = NET.room.players.map(function (p) {
        var st = p.isAI ? '电脑' : (!p.connected ? '离线' : (p.ready ? '已准备' : '在房间'));
        return '<div class="roomplayer"><span class="dot' + (p.isAI || p.connected ? '' : ' off') + '"></span>' +
          '<span class="nm">' + esc(p.name) + '</span>' +
          '<span class="tag">' + E.CHARS[p.charKey].name + ' · ' + st + '</span></div>';
      }).join('');
    }
  }

  function startCreate() {
    if (!NET.connected) { toast('还没连上服务器'); return; }
    var name = String(EL.playerName.value || '').trim();
    if (!name) { toast('先给自己起个名字'); EL.playerName.focus(); return; }
    storeSet(STORE_NAME, name);
    NET.leaving = false;
    send({ type: 'create', name: name, charKey: PREF_CHAR });
  }

  function startJoin() {
    if (!NET.connected) { toast('还没连上服务器'); return; }
    var name = String(EL.playerName.value || '').trim();
    var code = String(EL.joinCode.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!name) { toast('先给自己起个名字'); EL.playerName.focus(); return; }
    if (code.length !== 5) { toast('房间码是 5 位字母或数字'); EL.joinCode.focus(); return; }
    storeSet(STORE_NAME, name);
    NET.leaving = false;
    send({ type: 'join', name: name, charKey: PREF_CHAR, code: code });
  }

  function leaveCurrent() {
    if (!NET.room) return;
    NET.leaving = true;
    send({ type: 'leave' });
    clearSession();
    NET.room = null; NET.state = null; NET.code = null; NET.token = null; NET.you = null;
    NET.chat = [];
    resetGame();
    closeSheet();
    showLobby(true);
    renderLobby();
    setHomeStatus('已离开房间。', false);
  }

  /* =========================================================================
     牌桌渲染
     ========================================================================= */
  var FX = $('fx');
  var SPLASH = $('splash');

  function setBoardArt(k) {
    var el = $('artlayer');
    el.style.setProperty('--art', 'url(' + (window.AVART[k] || window.AVART.plain) + ')');
  }

  function showSplash(k) {
    var ch = E.CHARS[k], m = metaOf(k);
    SPLASH.style.setProperty('--c', m.color);
    SPLASH.innerHTML = '<div class="flare"></div>' +
      '<img class="art" alt="" src="' + (window.AVART[k] || window.AVART.plain) + '">' +
      '<div class="band"><div class="nm">' + ch.name + '</div>' +
      '<div class="el">' + m.elName + '</div>' +
      '<div class="tag">✦ 联 机 牌 局 开 始 ✦</div></div>';
    SPLASH.classList.remove('on');
    void SPLASH.offsetWidth;
    SPLASH.classList.add('on');
    clearTimeout(SPLASH.__t);
    SPLASH.__t = setTimeout(function () {
      SPLASH.classList.remove('on');
      SPLASH.innerHTML = '';
    }, 1800);
  }

  function ctr(sel) {
    var e = document.querySelector(sel);
    if (!e) return null;
    var r = e.getBoundingClientRect();
    var app = EL.app.getBoundingClientRect();
    return { x: r.left - app.left + r.width / 2, y: r.top - app.top + r.height / 2, w: r.width };
  }
  function seatSel(i) {
    return i === YOU ? '#myportrait' : '#seats .seat[data-target="' + i + '"] .portrait';
  }
  function addFx(cls, css, text) {
    var d = document.createElement('div');
    d.className = cls;
    if (css) d.style.cssText = css;
    if (text != null) d.textContent = text;
    FX.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1500);
    return d;
  }

  /* 出牌路径：从出牌者头像飞向目标头像，并标注“谁对谁使用了什么牌”。 */
  function fxCardPath(from, to, kind, opts) {
    opts = opts || {};
    if (!S || from < 0 || to < 0) return;
    var a = ctr(seatSel(from)), b = ctr(seatSel(to));
    if (!a || !b) return;
    var color = CARD_COLOR[kind] || '#ead3a0';
    var mode = opts.mode || 'play';
    var faceKind = opts.faceKind || kind;
    var attackKind = opts.attackKind || 'ji';
    var fromName = playerLabel(from), toName = playerLabel(to);
    var appW = EL.app.clientWidth, appH = EL.app.clientHeight;
    var same = from === to;

    if (mode === 'dan' && same) b = { x: a.x + 28, y: a.y - 68 };

    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.hypot(dx, dy) || 1;
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var bend = Math.min(96, Math.max(36, len * 0.18));
    var nx = -dy / len, ny = dx / len;
    var cx = mx + nx * bend;
    var cy = my + ny * bend;
    if (mode === 'dan' && same) { cx = a.x + 62; cy = a.y - 48; }
    else if (cy > my - 16) cy = my - bend * 0.9;

    var marker = 'arr' + Date.now() + Math.floor(Math.random() * 10000);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fx-route');
    svg.setAttribute('viewBox', '0 0 ' + appW + ' ' + appH);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.setProperty('--c', color);
    svg.innerHTML = '<defs><marker id="' + marker + '" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">' +
      '<path d="M0,0 L8,4 L0,8 Z" fill="' + color + '"/></marker></defs>' +
      '<path class="fx-route-glow" d="M ' + a.x + ' ' + a.y + ' Q ' + cx + ' ' + cy + ' ' + b.x + ' ' + b.y + '"/>' +
      '<path class="fx-route-line" marker-end="url(#' + marker + ')" d="M ' + a.x + ' ' + a.y +
      ' Q ' + cx + ' ' + cy + ' ' + b.x + ' ' + b.y + '"/>' +
      '<circle class="fx-route-dot" cx="' + a.x + '" cy="' + a.y + '" r="2.6"/>' +
      '<circle class="fx-route-dot" cx="' + b.x + '" cy="' + b.y + '" r="3.2"/>';
    FX.appendChild(svg);
    setTimeout(function () { if (svg.parentNode) svg.parentNode.removeChild(svg); }, 2950);

    var flight = document.createElement('div');
    flight.className = 'fx-flight k-' + kind;
    var flightArt = cardArtOf(kind) || cardArtOf(faceKind);
    if (flightArt) {
      flight.classList.add('has-art');
      flight.style.backgroundImage = 'url(' + flightArt + ')';
    }
    var faceLabel = E.NAME[faceKind];
    if (faceKind !== kind) faceLabel += '→' + E.NAME[kind];
    flight.innerHTML = '<span class="fg">' + GLYPH[faceKind] + '</span><span class="fn">' + faceLabel + '</span>';
    FX.appendChild(flight);

    var frames = [];
    var steps = 26;
    for (var i = 0; i <= steps; i++) {
      var t = i / steps, it = 1 - t;
      var x = it * it * a.x + 2 * it * t * cx + t * t * b.x;
      var y = it * it * a.y + 2 * it * t * cy + t * t * b.y;
      var rot = -9 + 18 * t;
      var sc = 0.9 + 0.18 * Math.sin(Math.PI * t);
      frames.push({
        transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')',
        opacity: i === 0 ? 0 : (i === steps ? 0 : 1)
      });
    }
    if (flight.animate) {
      var anim = flight.animate(frames, { duration: 1050, easing: 'cubic-bezier(.23,.75,.28,1)' });
      anim.onfinish = function () { if (flight.parentNode) flight.parentNode.removeChild(flight); };
    } else {
      flight.style.left = b.x + 'px';
      flight.style.top = b.y + 'px';
      flight.style.transform = 'translate(-50%,-50%)';
    }
    setTimeout(function () { if (flight.parentNode) flight.parentNode.removeChild(flight); }, 1500);

    var qx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
    var qy = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
    qx = Math.max(80, Math.min(appW - 80, qx));
    var labelFloor = Math.min(520, Math.max(120, appH - 190));
    qy = Math.max(labelFloor, Math.min(appH - 90, qy));
    var fr, fk;
    if (mode === 'dan') {
      fr = '<b>' + esc(fromName) + '</b><span class="fverb">使用【蛋】</span>' +
        (same ? '<b>回复</b>' : '<b>救回 ' + esc(toName) + '</b>');
      fk = '回复 1 点生命';
    } else if (mode === 'mi') {
      fr = '<b>' + esc(fromName) + '</b><span class="fverb">使用【米】抵消</span><b>' + esc(toName) + '</b>';
      fk = '化解了【' + E.NAME[attackKind] + '】';
    } else {
      fr = '<b>' + esc(fromName) + '</b><span class="fverb">对</span><b>' + esc(toName) + '</b>';
      fk = faceKind !== kind
        ? '把【' + E.NAME[faceKind] + '】当【' + E.NAME[kind] + '】'
        : '使用了【' + E.NAME[kind] + '】';
    }
    var label = document.createElement('div');
    label.className = 'fx-route-label';
    label.style.setProperty('--c', color);
    label.style.left = qx + 'px';
    label.style.top = qy + 'px';
    label.innerHTML = '<div class="fr">' + fr + '</div><div class="fk">' + fk + '</div>';
    FX.appendChild(label);
    setTimeout(function () { if (label.parentNode) label.parentNode.removeChild(label); }, 2950);

    setTimeout(function () {
      var target = document.querySelector(seatSel(to));
      if (!target) return;
      target.style.setProperty('--c', color);
      target.classList.remove('route-arrive');
      void target.offsetWidth;
      target.classList.add('route-arrive');
      setTimeout(function () {
        target.classList.remove('route-arrive');
        target.style.removeProperty('--c');
      }, 700);
    }, 1030);
  }

  function rememberPath(from, to, kind, mode, faceKind, attackKind) {
    var fn = playerLabel(from), tn = playerLabel(to);
    var text;
    if (mode === 'area') text = fn + ' 使用了【' + E.NAME[kind] + '】（全场）';
    else if (mode === 'dan') text = from === to ? fn + ' 使用【蛋】回复 1 点' : fn + ' 使用【蛋】救回 ' + tn;
    else if (mode === 'mi') text = fn + ' 使用【米】抵消了 ' + tn + ' 的【' + E.NAME[attackKind || 'ji'] + '】';
    else text = faceKind && faceKind !== kind
      ? fn + ' 对 ' + tn + ' 把【' + E.NAME[faceKind] + '】当【' + E.NAME[kind] + '】使用'
      : fn + ' 对 ' + tn + ' 使用了【' + E.NAME[kind] + '】';
    PATH_HISTORY.push({
      from: from, to: to, kind: kind, mode: mode,
      faceKind: faceKind || kind, attackKind: attackKind || 'ji',
      fromName: fn, toName: tn, text: text
    });
    if (PATH_HISTORY.length > 3) PATH_HISTORY.shift();
  }

  function pathRailHtml() {
    if (!PATH_HISTORY.length) return '';
    var items = PATH_HISTORY.map(function (p) {
      var arrow = p.mode === 'area' ? '✦' : (p.mode === 'dan' ? '↺' : (p.mode === 'mi' ? '⇢' : '→'));
      var tail = '';
      if (p.mode === 'area') tail = '<span class="nm">全场</span>';
      else if (p.mode === 'dan') {
        if (p.from !== p.to) tail = '<span class="nm">' + esc(p.toName) + '</span>';
      } else {
        tail = '<span class="nm">' + esc(p.toName) + '</span>';
      }
      return '<span class="ppill k-' + p.kind + '" title="' + esc(p.text) + '">' +
        '<span class="nm">' + esc(p.fromName) + '</span>' +
        '<span class="arr">' + arrow + '</span>' + tail +
        '<span class="pg">' + GLYPH[p.faceKind] + '</span></span>';
    }).join('');
    return '<div class="pathrail" id="pathrail"><span class="plabel">牌路</span>' + items + '</div>';
  }

  function refreshPathRail() {
    var html = pathRailHtml();
    var el = $('pathrail');
    if (el) {
      if (html) el.outerHTML = html;
      else el.parentNode.removeChild(el);
      return;
    }
    if (html) {
      var center = $('center');
      if (center) center.insertAdjacentHTML('beforeend', html);
    }
  }

  function fxFunctionReveal(from, kind) {
    if (!S || !CARD_ART[kind]) return;
    var appW = EL.app.clientWidth, appH = EL.app.clientHeight;
    var cx = appW / 2, cy = Math.min(appH * 0.46, 470);
    var color = CARD_COLOR[kind] || '#ffd88a';
    var reveal = document.createElement('div');
    reveal.className = 'fx-fn-reveal k-' + kind;
    reveal.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background-image:url(' + CARD_ART[kind] + ');--c:' + color;
    reveal.innerHTML = '<div class="fn-reveal-owner">' + esc(playerLabel(from)) + ' 使用</div>' +
      '<div class="fn-reveal-name">' + E.NAME[kind] + '</div>';
    FX.appendChild(reveal);
    setTimeout(function () { if (reveal.parentNode) reveal.parentNode.removeChild(reveal); }, 1900);
    for (var i = 0; i < 2; i++) {
      var ring = document.createElement('div');
      ring.className = 'fx-shock';
      ring.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;--c:' + color + ';animation-delay:' + (i * 0.18) + 's';
      FX.appendChild(ring);
      (function (r) { setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 1200); })(ring);
    }
  }

  function fxSteal(from, to, n) {
    if (!S || n <= 0) return;
    var a = ctr(seatSel(from)), b = ctr(seatSel(to));
    if (!a || !b) return;
    for (var i = 0; i < n; i++) {
      var c = document.createElement('div');
      c.className = 'fx-steal-card';
      c.style.left = a.x + 'px'; c.style.top = a.y + 'px';
      FX.appendChild(c);
      if (c.animate) {
        c.animate([
          { transform: 'translate(-50%,-50%) scale(.55) rotate(-8deg)', opacity: 0 },
          { transform: 'translate(' + (b.x - a.x) * 0.45 + 'px,' + (b.y - a.y) * 0.45 - 24 + 'px) translate(-50%,-50%) scale(1) rotate(4deg)', opacity: 1, offset: 0.42 },
          { transform: 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y) + 'px) translate(-50%,-50%) scale(.3) rotate(16deg)', opacity: 0 }
        ], { duration: 620, delay: i * 110, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).onfinish = function () { if (c.parentNode) c.parentNode.removeChild(c); };
      } else {
        setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 500 + i * 100);
      }
    }
    addFx('fx-num dodge', 'left:' + (a.x - 42) + 'px;top:' + (a.y - 28) + 'px', '盲抽 ' + n + ' 张');
  }

  function fxAttack(from, to, color, dmg, big) {
    var a = ctr(seatSel(from)), b = ctr(seatSel(to));
    if (!a || !b) return;
    var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    var len = Math.hypot(b.x - a.x, b.y - a.y);
    addFx('fx-slash', 'left:' + a.x + 'px;top:' + a.y + 'px;width:' + len +
      'px;--ang:' + ang.toFixed(1) + 'deg;--c:' + color);
    if (big) {
      setTimeout(function () {
        addFx('fx-slash', 'left:' + (a.x + 6) + 'px;top:' + (a.y + 10) + 'px;width:' + len +
          'px;--ang:' + (ang - 7).toFixed(1) + 'deg;--c:' + color);
      }, 90);
    }
    setTimeout(function () {
      addFx('fx-hit', 'left:' + b.x + 'px;top:' + b.y + 'px;--c:' + color);
      addFx('fx-num', 'left:' + (b.x - 10) + 'px;top:' + (b.y - 22) + 'px', '-' + dmg);
      for (var i = 0; i < (big ? 10 : 6); i++) {
        var dx = (Math.random() * 130 - 65).toFixed(0);
        var dy = (Math.random() * -120 - 14).toFixed(0);
        addFx('fx-spark', 'left:' + b.x + 'px;top:' + b.y + 'px;--c:' + color +
          ';--dx:' + dx + 'px;--dy:' + dy + 'px');
      }
      var seat = to === YOU ? null : document.querySelector('#seats .seat[data-target="' + to + '"]');
      if (seat) {
        seat.classList.remove('justhit');
        void seat.offsetWidth;
        seat.classList.add('justhit');
        setTimeout(function () { seat.classList.remove('justhit'); }, 620);
      }
      if (to === YOU) addFx('fx-flash', '');
    }, 170);
  }

  function fxHeal(who) {
    var p = ctr(seatSel(who));
    if (!p) return;
    addFx('fx-hit', 'left:' + p.x + 'px;top:' + p.y + 'px;--c:#8ce8b0');
    addFx('fx-num heal', 'left:' + (p.x - 12) + 'px;top:' + (p.y - 20) + 'px', '+1');
    for (var i = 0; i < 5; i++) {
      var dx = (Math.random() * 70 - 35).toFixed(0);
      addFx('fx-spark', 'left:' + p.x + 'px;top:' + p.y + 'px;--c:#8ce8b0' +
        ';--dx:' + dx + 'px;--dy:' + (Math.random() * -70 - 10).toFixed(0) + 'px');
    }
  }

  function fxDodge(who) {
    var p = ctr(seatSel(who));
    if (!p) return;
    addFx('fx-num dodge', 'left:' + (p.x - 34) + 'px;top:' + (p.y - 18) + 'px', '规避');
  }

  function idxByName(name) {
    if (!S) return -1;
    for (var i = 0; i < S.players.length; i++) if (S.players[i].name === name) return i;
    return -1;
  }

  function fxFromLog() {
    if (!S) return;
    if (lastLogSeq < 0 || lastLogSeq > S.logSeq) { lastLogSeq = S.logSeq; return; }
    var diff = S.logSeq - lastLogSeq;
    if (diff <= 0) return;
    var fresh = S.log.slice(-Math.min(diff, S.log.length));
    lastLogSeq = S.logSeq;
    if (!fresh.length) return;
    var pathsChanged = false;

    fresh.forEach(function (t) {
      /* 天动万象：目标打出鸡闪避 */
      if (t.indexOf('闪避了天动万象') >= 0) {
        var dodge = t.match(/^(.+?) (?:打出【鸡】|把【米】当【鸡】打出)/);
        if (dodge) fxDodge(idxByName(dodge[1]));
        return;
      }
      if (t.indexOf('未能闪避天动万象') >= 0 || t.indexOf('放弃闪避天动万象') >= 0) return;

      /* 盗宝鼬：牌从目标飞回使用者 */
      var sm = t.match(/^(.+?) 对 (.+?) 使用【盗宝鼬】，盲抽走 (\d+) 张手牌/);
      if (sm) {
        var sf = idxByName(sm[1]), st = idxByName(sm[2]);
        if (sf >= 0 && st >= 0) fxSteal(st, sf, +sm[3]);
        return;
      }
      var sm2 = t.match(/^(.+?) 从 (.+?) 的手牌中盲(?:抽|选)走 (\d+) 张/);
      if (sm2) {
        var sf2 = idxByName(sm2[1]), st2 = idxByName(sm2[2]);
        if (sf2 >= 0 && st2 >= 0) fxSteal(st2, sf2, +sm2[3]);
        return;
      }

      /* 主动出牌：X 打出【鸡/鸡王/蛋/功能牌】→ Y；宵宫把米当鸡 */
      var pm = t.match(/^(.+?) (?:把【米】当【鸡】打出|打出【(鸡王|鸡|米|蛋|天动万象|盗宝鼬|无想的一刀|若陀鸡王)】)(?:\s*→\s*([^（]+))?/);
      if (pm) {
        var si = idxByName(pm[1]);
        var kind = pm[2] ? KINDNAME[pm[2]] : 'ji';
        var asJi = t.indexOf('把【米】当【鸡】') >= 0;
        var toi = pm[3] ? idxByName(pm[3]) : null;

        if (kind === 'dan') {
          var save = t.match(/^(.+?) 打出【蛋】救回 (.+?)，/);
          var selfSave = /^.+? 打出【蛋】自救/.test(t);
          var heal = /^.+? 打出【蛋】，回复/.test(t);
          if (save) toi = idxByName(save[2]);
          else if (selfSave || heal) toi = si;
          if (si >= 0 && toi >= 0) {
            seatCard[si] = { kind: 'dan', to: toi, key: si + ':dan:' + S.logSeq };
            rememberPath(si, toi, 'dan', 'dan', 'dan');
            fxCardPath(si, toi, 'dan', { mode: 'dan' });
            fxHeal(toi);
            pathsChanged = true;
          }
          return;
        }

        if (kind === 'ji' && pm[3] && pm[3].indexOf('、') >= 0) {
          var multiNames = pm[3].split('、');
          var multiTargets = multiNames.map(idxByName).filter(function (x) { return x >= 0; });
          if (si >= 0 && multiTargets.length) {
            seatCard[si] = { kind: 'ji', to: multiTargets[multiTargets.length - 1], key: si + ':ji-multi:' + S.logSeq };
            multiTargets.forEach(function (mt) {
              rememberPath(si, mt, 'ji', 'play', 'ji');
              fxCardPath(si, mt, 'ji', { mode: 'play', faceKind: 'ji' });
            });
            pathsChanged = true;
          }
          return;
        }

        if (kind === 'tiandong' || kind === 'wuxiang') {
          if (si >= 0) {
            seatCard[si] = { kind: kind, to: null, key: si + ':' + kind + ':' + S.logSeq };
            rememberPath(si, si, kind, 'area', kind);
            fxFunctionReveal(si, kind);
            pathsChanged = true;
          }
          return;
        }

        if (kind === 'daobao' || kind === 'ruotuo') {
          if (si >= 0 && toi != null && toi >= 0) {
            seatCard[si] = { kind: kind, to: toi, key: si + ':' + kind + ':' + S.logSeq };
            rememberPath(si, toi, kind, 'play', kind);
            fxCardPath(si, toi, kind, { mode: 'play', faceKind: kind });
            pathsChanged = true;
          }
          return;
        }

        /* 只写“打出【米】”而没有目标的，是响应，留给下面的响应分支 */
        if (!(kind === 'mi' && !pm[3])) {
          if (si >= 0 && toi != null && toi >= 0) {
            seatCard[si] = { kind: kind, to: toi, key: si + ':' + kind + ':' + S.logSeq };
            rememberPath(si, toi, kind, 'play', asJi ? 'mi' : kind);
            fxCardPath(si, toi, kind, { mode: 'play', faceKind: asJi ? 'mi' : kind });
            pathsChanged = true;
          }
          return;
        }
      }

      /* 响应【米】：X 打出【米】/把【鸡】当【米】打出，抵消了对面的攻击 */
      var rm = t.match(/^(.+?) (?:打出【米】|把【鸡】当【米】打出)/);
      if (rm) {
        var who = idxByName(rm[1]);
        var from = (S.lastPlay && S.lastPlay.to === who) ? S.lastPlay.from : -1;
        var asMi = t.indexOf('把【鸡】当【米】') >= 0;
        var attackKind = S.lastPlay && S.lastPlay.kind ? S.lastPlay.kind : 'ji';
        if (who >= 0 && from >= 0 && from !== who) {
          seatCard[who] = { kind: 'mi', to: from, key: who + ':mi:' + S.logSeq };
          rememberPath(who, from, 'mi', 'mi', asMi ? 'ji' : 'mi', attackKind);
          fxCardPath(who, from, 'mi', { mode: 'mi', faceKind: asMi ? 'ji' : 'mi', attackKind: attackKind });
          pathsChanged = true;
        }
        if (/规避了这次伤害/.test(t)) fxDodge(who);
        return;
      }

      var m = t.match(/^(.+?) 受到 (\d+) 点伤害/);
      if (m) {
        var to = idxByName(m[1]);
        var lastKind = S.lastPlay && S.lastPlay.kind;
        var area = lastKind === 'tiandong' || lastKind === 'wuxiang';
        var multiJi = !!(S.lastPlay && S.lastPlay.targets && S.lastPlay.targets.length > 1);
        var fromDmg = (area || multiJi) && S.lastPlay ? S.lastPlay.from
          : ((S.lastPlay && S.lastPlay.to === to) ? S.lastPlay.from : (to === YOU ? (YOU + 1) % S.players.length : YOU));
        var big = area || (S.lastPlay && (S.lastPlay.kind === 'jiwang' || S.lastPlay.kind === 'ruotuo') && S.lastPlay.to === to);
        var color = (area || multiJi || (S.lastPlay && S.lastPlay.kind === 'ruotuo'))
          ? (CARD_COLOR[lastKind] || (S.players[fromDmg] ? metaOf(S.players[fromDmg].charKey).color : '#ffd88a'))
          : (S.players[fromDmg] ? metaOf(S.players[fromDmg].charKey).color : '#ffd88a');
        fxAttack(fromDmg, to, color, +m[2], big);
      }
    });

    if (pathsChanged) refreshPathRail();
  }

  function backsHtml(n) {
    var show = Math.min(n, 7), h = '';
    for (var i = 0; i < show; i++) h += '<div class="bc"></div>';
    if (n > show) h += '<div class="bc more">+' + (n - show) + '</div>';
    return h;
  }

  function playSlotHtml(i) {
    var c = seatCard[i];
    if (!c) return '<div class="oplay empty"></div>';
    var art = cardArtOf(c.kind);
    var sub;
    if (c.kind === 'dan') sub = c.to != null && c.to !== i ? '→ ' + shortNameByIndex(c.to) : '回复';
    else if (c.kind === 'tiandong' || c.kind === 'wuxiang') sub = '全场';
    else sub = c.to === YOU ? '→ 你' : (c.to != null ? '→ ' + shortNameByIndex(c.to) : '');
    var cls = 'oplay' + (art ? ' artplay' : '') + (slotKeys[i] !== c.key ? ' pop' : '');
    slotKeys[i] = c.key;
    return '<div class="' + cls + '"' + (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
      (art ? '' : GLYPH[c.kind]) +
      (sub ? '<span class="oto">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function hpPips(p) {
    var out = '';
    for (var i = 0; i < p.maxHp; i++) out += (i < p.hp ? '♥' : '<span class="e">♡</span>');
    if (p.bonusHp > 0) out += '<span class="bonuspip" title="额外生命：不计入上限，扣除后不可回复">❤</span>';
    return out;
  }

  function turnClockHtml() {
    if (!NET.deadlineAt || !S || S.over) return '';
    var remain = Math.max(0, Math.ceil((NET.deadlineAt - Date.now()) / 1000));
    return '<span class="turnclock' + (remain <= 10 ? ' hot' : '') + '" id="turnClock">⏳ ' + remain + ' 秒</span>';
  }

  function diePips() {
    var h = '';
    for (var i = 0; i < 9; i++) h += '<span class="pip"></span>';
    return h;
  }

  function dieHtml(face, state) {
    return '<div class="die ' + (state || '') + '" data-face="' + face + '">' +
      '<div class="die-grid">' + diePips() + '</div>' +
      '<span class="die-q">?</span></div>';
  }

  function ensureDiceLayer() {
    if (DICE_LAYER) return;
    DICE_LAYER = document.createElement('div');
    DICE_LAYER.id = 'dicelayer';
    DICE_LAYER.className = 'dicelayer';
    DICE_LAYER.addEventListener('click', function (ev) {
      if (ev.target.closest('.die.clickable')) requestDiceRoll();
    });
    EL.app.appendChild(DICE_LAYER);
  }

  function renderDice() {
    ensureDiceLayer();
    if (!S || !NET.room) { DICE_LAYER.className = 'dicelayer'; DICE_LAYER.innerHTML = ''; return; }
    var pd = S.pending;

    if (pd && pd.type === 'rollDice') {
      DICE_RESULT = null;
      var mine = pd.decider === YOU;
      var who = S.players[pd.decider] ? S.players[pd.decider].name : '庄周';
      DICE_LAYER.className = 'dicelayer show';
      DICE_LAYER.innerHTML =
        '<div class="dice-panel prompt">' +
        '<div class="dice-kicker">濠 梁 之 辩</div>' +
        '<div class="dice-owner">' + esc(who) + ' 的回合</div>' +
        '<div class="die-stage">' + dieHtml(1, 'waiting' + (mine ? ' clickable' : '') + (DICE_ROLLING ? ' rolling' : '')) + '</div>' +
        '<div class="dice-hint">' + (mine ? '点击骰子 · 掷出点数判定' : '等待 ' + esc(who) + ' 掷骰子…') + '</div>' +
        '<div class="dice-rule">1–3 额外摸 1 张 · 4–6 不触发</div>' +
        '</div>';
      return;
    }

    if (DICE_RESULT && Date.now() < DICE_RESULT.until) {
      var val = DICE_RESULT.value;
      var ratMode = DICE_RESULT.mode === 'rat';
      var ok = ratMode ? val <= 2 : val <= 3;
      var rname = S.players[DICE_RESULT.from] ? S.players[DICE_RESULT.from].name : '庄周';
      DICE_LAYER.className = 'dicelayer show';
      DICE_LAYER.innerHTML =
        '<div class="dice-panel result ' + (ok ? 'success' : 'fail') + '">' +
        '<div class="dice-kicker">' + (ratMode ? '低 压 高 爆 · 结 果' : '濠 梁 之 辩 · 结 果') + '</div>' +
        '<div class="die-stage">' + dieHtml(val, 'result') + '</div>' +
        '<div class="dice-number">掷出 ' + val + ' 点</div>' +
        '<div class="dice-result">' + (ratMode ? (ok ? '触发！摸 1 张牌' : '无效果') : (ok ? '触发！额外摸 1 张' : '未触发，正常摸牌')) + '</div>' +
        '<div class="dice-owner">' + esc(rname) + '</div>' +
        '</div>';
      return;
    }

    var myP = S.players[YOU];
    if (myP && myP.charKey === 'shudi' && myP.ratRollsOwed > 0 && !S.pending && !S.over) {
      DICE_LAYER.className = 'dicelayer show';
      DICE_LAYER.innerHTML =
        '<div class="dice-panel prompt rat">' +
        '<div class="dice-kicker">低 压 高 爆</div>' +
        '<div class="dice-owner">鼠天帝 · 剩余 ' + myP.ratRollsOwed + ' 次</div>' +
        '<div class="die-stage">' + dieHtml(1, 'waiting clickable' + (DICE_ROLLING ? ' rolling' : '')) + '</div>' +
        '<div class="dice-hint">点击骰子 · 结算这次生命损失</div>' +
        '<div class="dice-rule">1–2 摸 1 张 · 3–6 无效果</div>' +
        '</div>';
      return;
    }

    DICE_LAYER.className = 'dicelayer';
    DICE_LAYER.innerHTML = '';
  }

  function showDiceResult(from, value, mode) {
    DICE_RESULT = { from: from, value: value, mode: mode || 'zhuangzi', until: Date.now() + 1750 };
    DICE_ROLLING = false;
    clearTimeout(DICE_TIMER);
    renderDice();
    DICE_TIMER = setTimeout(function () {
      if (DICE_RESULT && DICE_RESULT.from === from && DICE_RESULT.value === value) {
        DICE_RESULT = null;
        renderDice();
      }
    }, 1800);
  }

  function requestDiceRoll() {
    if (!S) return;
    if (S.pending && S.pending.type === 'rollDice' && S.pending.decider === YOU) {
      if (actionLock) return;
      DICE_ROLLING = true;
      DICE_RESULT = null;
      actionLock = true;
      renderDice();
      if (!send({ type: 'action', action: { type: 'rollDice' } })) {
        actionLock = false;
        DICE_ROLLING = false;
        renderDice();
      }
      return;
    }
    if (isShudi() && S.players[YOU].ratRollsOwed > 0 && !S.pending && !actionLock) {
      RAT_RESULT_PENDING = true;
      DICE_ROLLING = true;
      DICE_RESULT = null;
      actionLock = true;
      renderDice();
      if (!send({ type: 'action', action: { type: 'rollLowPressure' } })) {
        RAT_RESULT_PENDING = false;
        actionLock = false;
        DICE_ROLLING = false;
        renderDice();
      }
    }
  }

  function coinHtml(state, showBack) {
    return '<div class="coin ' + (state || '') + '">' +
      '<div class="coin-face coin-front"><span class="coin-icon">🚬</span><span class="coin-word">香烟</span><span class="coin-sub">正面</span></div>' +
      '<div class="coin-face coin-back"><span class="coin-icon">🔥</span><span class="coin-word">打火机</span><span class="coin-sub">反面</span></div>' +
      '</div>';
  }

  function ensureCoinLayer() {
    if (COIN_LAYER) return;
    COIN_LAYER = document.createElement('div');
    COIN_LAYER.id = 'coinlayer';
    COIN_LAYER.className = 'coinlayer';
    COIN_LAYER.addEventListener('click', function (ev) {
      if (ev.target.closest('.coin.clickable')) requestCoinFlip();
      else if (ev.target.closest('[data-act="coinCancel"]')) {
        if (COIN_ROLLING) return;
        COIN_OPEN = false;
        renderCoin();
      }
    });
    EL.app.appendChild(COIN_LAYER);
  }

  function renderCoin() {
    ensureCoinLayer();
    if (!S || !NET.room || !isXiaoxuan()) {
      COIN_LAYER.className = 'coinlayer';
      COIN_LAYER.innerHTML = '';
      return;
    }
    if (COIN_RESULT && Date.now() < COIN_RESULT.until) {
      var heads = COIN_RESULT.heads;
      COIN_LAYER.className = 'coinlayer show';
      COIN_LAYER.innerHTML =
        '<div class="coin-panel result ' + (heads ? 'success' : 'fail') + '">' +
        '<div class="coin-kicker">点 根 蚊 香 · 结 果</div>' +
        '<div class="coin-stage">' + coinHtml('result ' + (heads ? 'heads' : 'tails')) + '</div>' +
        '<div class="coin-number">' + (heads ? '正 面' : '反 面') + '</div>' +
        '<div class="coin-result">' + (heads ? '香烟点燃 · 回复 1 点生命' : '只有打火机 · 没有变化') + '</div>' +
        '</div>';
      return;
    }
    if (COIN_OPEN) {
      COIN_LAYER.className = 'coinlayer show';
      COIN_LAYER.innerHTML =
        '<div class="coin-panel prompt">' +
        '<div class="coin-kicker">点 根 蚊 香</div>' +
        '<div class="coin-owner">小轩 · 每回合一次</div>' +
        '<div class="coin-stage">' + coinHtml('prompt' + (COIN_ROLLING ? ' flipping' : ' clickable')) + '</div>' +
        '<div class="coin-hint">' + (COIN_ROLLING ? '硬币旋转中…' : '点击硬币 · 投掷一次') + '</div>' +
        '<div class="coin-rule">正面 🚬 香烟：回复 1 点生命　·　反面 🔥 打火机：无事</div>' +
        (COIN_ROLLING ? '' : '<button class="coin-cancel" data-act="coinCancel">取消</button>') +
        '</div>';
      return;
    }
    COIN_LAYER.className = 'coinlayer';
    COIN_LAYER.innerHTML = '';
  }

  function openCoinPrompt() {
    if (!S || !isXiaoxuan() || !canPlayNow()) return;
    var m = me();
    if (!m || m.coinUsedThisTurn || m.hp >= m.maxHp) return;
    closeSheet();
    COIN_OPEN = true;
    COIN_ROLLING = false;
    COIN_RESULT = null;
    renderCoin();
  }

  function requestCoinFlip() {
    if (!COIN_OPEN || COIN_ROLLING || !COIN_LAYER) return;
    COIN_ROLLING = true;
    actionLock = true;
    renderCoin();
    setTimeout(function () {
      if (!COIN_OPEN) return;
      if (!send({ type: 'action', action: { type: 'flipCoin' } })) {
        COIN_ROLLING = false;
        actionLock = false;
        renderCoin();
      }
    }, 820);
  }

  function showCoinResult(heads) {
    COIN_OPEN = false;
    COIN_ROLLING = false;
    COIN_RESULT = { heads: !!heads, until: Date.now() + 1850 };
    clearTimeout(COIN_TIMER);
    renderCoin();
    COIN_TIMER = setTimeout(function () {
      COIN_RESULT = null;
      renderCoin();
    }, 1900);
  }

  function render() {
    if (!S) return;
    var m = me();
    if (!m) return;
    if (targeting && (!canPlayNow() || !S.hand.some(function (c) { return c.id === targeting; }))) {
      targeting = null;
      MULTI_PICK = false;
      TARGET_PICKS = [];
    }

    EL.turnNo.textContent = '第 ' + S.turnCount + ' 回合';
    var n = S.players.length;
    var count = n - 1;
    EL.center.className = 'center' + (count >= 5 ? ' crowded' : '');
    var slots = SLOTS[Math.min(7, count)] || SLOTS[1];
    var rel = [];
    for (var k = 1; k < n; k++) rel.push((YOU + k) % n);

    EL.seats.className = 'seats' + (count >= 5 ? ' crowd-' + Math.min(7, count) : '') +
      (targeting || DELUSION_PICK || WUXIANG_PICK ? ' targeting' : '');
    var targetCardKind = null;
    if (targeting) {
      var tCard = S.hand.filter(function (c) { return c.id === targeting; })[0];
      targetCardKind = tCard ? tCard.kind : null;
    }
    var restrictJi = MULTI_PICK ||
      (!!targetCardKind && (targetCardKind === 'ji' || (targetCardKind === 'mi' && isFlexMe())));
    var html = '';
    rel.forEach(function (pi, idx) {
      var p = S.players[pi];
      var pos = slots[idx] || slots[slots.length - 1];
      var mm = metaOf(p.charKey);
      var cls = 'seat';
      var eqside = pos[1] <= 30 ? 'eq-top' : (pos[0] < 50 ? 'eq-left' : 'eq-right');
      if (pi === S.current && !S.over) cls += ' current';
      if (!p.alive) cls += ' dead';
      if (p.role === 'boss') cls += ' is-boss';
      if ((targeting || DELUSION_PICK || WUXIANG_PICK) && p.alive &&
          (!restrictJi || jiReachableMe(pi))) cls += ' hittable';
      if (S.pending && S.pending.decider === pi) cls += ' deciding';
      if (S.lastPlay && S.lastPlay.to === pi && S.lastPlay.kind !== 'dan') cls += ' shake';
      html += '<div class="' + cls + '" data-target="' + pi + '" data-open-player="' + esc(p.id) + '" title="点击查看 ' + esc(p.name) + ' 的角色技能"' +
        ' style="--sx:' + pos[0] + '%;--sy:' + pos[1] + '%;--el:' + mm.color + '">' +
        (p.isAI ? '<span class="conn bot"></span>' : '<span class="conn' + (p.connected ? '' : ' off') + '"></span>') +
        '<span class="info-dot">?</span>' +
        (p.role ? '<span class="role-badge ' + (ROLE_INFO[p.role] ? ROLE_INFO[p.role].cls : '') + '">' +
          (ROLE_INFO[p.role] ? (p.role === 'boss' ? '👑 老板' : ROLE_INFO[p.role].name) : '') + '</span>' : '') +
        (WUXIANG_PICK && p.alive ? '<div class="tgt">✦ ' + (WUXIANG_PICK.picks.indexOf(pi) >= 0 ? '已选' : '点此选择') + '</div>' : '') +
        (DELUSION_PICK && p.alive && DELUSION_PICK.attacker !== pi ? '<div class="tgt">✦ 点此选择</div>' : '') +
        (targeting && p.alive && (!restrictJi || jiReachableMe(pi)) ? '<div class="tgt">✦ 点此出牌</div>' : '') +
        '<div class="portraitwrap"><div class="portrait">' + avatarImg(mm.face) + '<span class="lv">' + p.hp + '</span></div>' +
        '<div class="seateq ' + eqside + '" data-open-equipment="' + pi + '" title="查看 ' + esc(p.name) + ' 的装备">' + equipBarHtml(pi) + '</div></div>' +
        '<div class="smeta">' +
        '<div class="nm">' + esc(seatDisplayName(p)) + '</div>' +
        '<div class="el2">' + E.CHARS[p.charKey].name + ' · ' + mm.elName + '</div>' +
        '<div class="pips">' + hpPips(p) + '</div>' +
        '<div class="cb"><i></i>' + p.handCount + '</div>' +
        (p.charKey === 'sai' ? '<div class="sk">伤' + p.dmgAcc + '/3 击' + p.hitAcc + '/4</div>' : '') +
        (p.charKey === 'qiaozi' ? '<div class="sk">鸡⇄米</div>' : '') +
        '</div>' +
        '<div class="ocol"><div class="obacks">' + backsHtml(p.handCount) + '</div>' + playSlotHtml(pi) + '</div>' +
        '</div>';
    });
    EL.seats.innerHTML = html;

    var mm = metaOf(m.charKey);
    var actorIndex = S.pending ? S.pending.decider : S.current;
    var actor = S.players[actorIndex] || S.players[S.current];
    var actorMe = !!(actor && actor.id === NET.you);
    var actorMeta = actor ? metaOf(actor.charKey) : metaOf(m.charKey);
    var turnLabel = S.over ? '本 局 结 束'
      : (S.pending
        ? (S.pending.type === 'mulligan' ? (S.pending.decider === YOU ? '选择是否重摸' : '等待重摸')
          : (S.pending.type === 'identityDraft' ? (actorMe ? '选择身份牌' : '等待身份盲选')
            : (S.pending.type === 'milkDragonPick' ? (actorMe ? '选择奶龙' : '等待选择奶龙')
              : (S.pending.type === 'tangxiaoPick' ? (actorMe ? '选择唐笑目标' : '等待选择唐笑')
                : (actorMe ? '需要你响应' : '等待 ' + esc(actor ? actor.name : '') + ' 响应')))))
        : (actorMe ? '轮到你出牌' : '等待 ' + esc(actor ? actor.name : '') + ' 出牌'));
    var c = '<div class="turnline"><span class="turn-dot"></span><span class="turn-phase">' +
      (S.mode === 'firezone' ? '烽火地带 · ' : '') + '第 ' + S.turnCount +
      ' 回合 · ' + (S.pending ? (S.pending.type === 'mulligan' ? '重摸阶段' : (S.pending.type === 'identityDraft' ? '身份盲选' : (S.pending.type === 'milkDragonPick' || S.pending.type === 'tangxiaoPick' ? '选择阶段' : '响应阶段'))) : '出牌阶段') + '</span><b class="' + (actorMe ? 'mine' : '') + '">' + turnLabel + '</b></div>';
    if (S.lastPlay) {
      var lp = S.lastPlay;
      var from = S.players[lp.from], to = S.players[lp.to];
      if (from) {
        var fn = playerLabel(lp.from);
        var tn = (lp.targets && lp.targets.length > 1)
          ? lp.targets.map(playerLabel).join('、')
          : (to ? playerLabel(lp.to) : '');
        var mini = miniCardHtml(lp.kind);
        if (lp.to == null && (lp.kind === 'tiandong' || lp.kind === 'wuxiang')) {
          c += '<div class="played">' + mini +
            '<div class="playmeta"><div class="pline"><b>' + esc(fn) + '</b>' +
            '<span class="fverb">使用</span><b>【' + E.NAME[lp.kind] + '】</b></div>' +
            '<div class="pcard">全场' + (lp.targets ? ' ' + lp.targets.length + ' 名其他玩家' : '效果') + '</div></div></div>';
        } else if (to) {
          if (lp.kind === 'dan') {
            c += '<div class="played">' + mini +
              '<div class="playmeta"><div class="pline"><b>' + esc(fn) + '</b>' +
              '<span class="fverb">使用【蛋】</span><b>回复</b></div>' +
              '<div class="pcard">回复 1 点生命</div></div></div>';
          } else {
            c += '<div class="played">' + mini +
              '<div class="playmeta"><div class="pline"><b>' + esc(fn) + '</b>' +
              '<span class="fverb">对</span><b>' + esc(tn) + '</b></div>' +
              '<div class="pcard"><span class="pg">' + GLYPH[lp.kind] + '</span>使用了【' + E.NAME[lp.kind] + '】</div></div></div>';
          }
        }
      }
    } else if (!S.over && actor) {
      c += '<div class="core-empty' + (actorMe ? ' mine' : '') + '">' +
        '<div class="core-avatar" style="--el:' + actorMeta.color + '">' + avatarImg(actorMeta.face) + '</div>' +
        '<div class="core-prompt">' + (actorMe ? '轮到你出牌' : esc(actor.name) + ' 正在出牌') +
        '<span>' + (actorMe ? '点手牌，再点对手头像' : (actor.isAI ? '电脑正在思考…' : '等待对方操作…')) + '</span></div></div>';
    }
    c += '<div class="deckinfo">牌堆 ' + S.deckCount + ' ◆ 弃牌 ' + S.discardCount + '</div>';
    c += turnClockHtml();
    c += pathRailHtml();
    EL.center.innerHTML = c;

    EL.ticker.innerHTML = S.log.slice(-2).map(function (t) {
      return '<div class="ln">' + esc(t) + '</div>';
    }).join('');

    EL.mezone.style.setProperty('--el', mm.color);
    EL.mezone.classList.toggle('active', S.current === YOU && !S.over);
    EL.myportrait.innerHTML = avatarImg(mm.face);
    EL.myname.textContent = m.name;
    EL.mychar.textContent = E.CHARS[m.charKey].name;
    EL.myhp.innerHTML = hpPips(m);
    var chips = '<span class="chip">手牌 ' + S.hand.length + '/' + S.handLimit + '</span>';
    if (hasSkillMe('sai', 0) || hasSkillMe('sai', 1)) chips += '<span class="chip">伤 ' + m.dmgAcc + '/3 · 击 ' + m.hitAcc + '/4</span>';
    if (hasSkillMe('qiaozi', 0)) chips += '<span class="chip">鸡⇄米</span>';
    if (hasSkillMe('zhuangzi', 0) || hasSkillMe('zhuangzi', 1)) {
      if (m.dreamBonus) chips += '<span class="chip">梦蝶 +' + m.dreamBonus + '</span>';
      if (S.current === YOU && m.lastRoll) chips += '<span class="chip">🎲 ' + m.lastRoll + '</span>';
    }
    if (hasSkillMe('hongmao', 1)) chips += '<span class="chip">准神 ' + (m.quasiHits || 0) + '/2</span>';
    if (hasSkillMe('shudi', 0) || hasSkillMe('shudi', 1)) {
      chips += '<span class="chip">保险箱 ' + (m.safeCount || 0) + '/2</span>';
      if (m.ratRollsOwed) chips += '<span class="chip rat-owes">🎲 生命骰 ×' + m.ratRollsOwed + '</span>';
    }
    if (hasSkillMe('oyasumi', 0) || hasSkillMe('oyasumi', 1)) {
      chips += '<span class="chip">' + (m.firstJiUsed ? '第一鸡 已用' : '第一鸡 可双目标') + '</span>';
    }
    if (hasSkillMe('xiaoxuan', 0) || hasSkillMe('xiaoxuan', 1)) {
      chips += '<span class="chip">复制 ' + (m.copiedThisTurn ? '已用' : '可用') + '</span>';
      chips += '<span class="chip">蚊香 ' + (m.coinUsedThisTurn ? '已用' : (m.hp >= m.maxHp ? '满血' : '可用')) + '</span>';
    }
    if (hasSkillMe('kido', 0) || hasSkillMe('kido', 1)) {
      chips += '<span class="chip">归去 ' + (m.cardsLost || 0) + '/3</span>';
      chips += '<span class="chip">' + (m.revived ? '复活已用' : '复活可用') + '</span>';
    }
    if (hasSkillMe('bocchi', 0)) {
      chips += '<span class="chip">社恐 ' + (S.round % 2 === 1 ? (m.bocchiHits || 0) + '/2' : '偶数轮失效') + '</span>';
    }
    if (hasSkillMe('hajime', 0)) chips += '<span class="chip">换牌 ' + (m.hajimeUsed ? '已用' : '可用') + '</span>';
    if (hasSkillMe('nikola', 0)) chips += '<span class="chip">打空 ' + (m.nikolaFail || 0) + '/3</span>';
    if (hasSkillMe('nikola', 1)) chips += '<span class="chip">累计生命损失 ' + (m.nikolaLifeLost || 0) + '/16</span>';
    if (hasSkillMe('jimmy', 0)) chips += '<span class="chip">同类成对</span>';
    if (hasSkillMe('jimmy', 1)) chips += '<span class="chip">' + (m.monkeyKing ? '齐天大圣' : '未晋升') + '</span>';
    if (S.mode === 'firezone' && m.role) {
      var ri = ROLE_INFO[m.role] || { name: m.role, cls: '' };
      chips += '<span class="role-chip ' + ri.cls + '">身份：' + (m.role === 'boss' ? '👑 老板' : ri.name) + '</span>';
      if (m.role === 'backstabber') chips += '<span class="chip">击杀 ' + (m.killCount || 0) + '/' + (m.killGoal || 0) + '</span>';
    }
    if (S.current === YOU && !S.over) {
      if (m.charKey === 'yangguo') {
        chips += '<span class="chip warn">鸡 ' + S.jiPlayed + '/' + jiLimitMe() + '</span>' +
          '<span class="chip">返鸡 ' + (m.yangJiPlayed || 0) + '/2</span>';
      } else {
        chips += '<span class="chip warn">鸡 ' + S.jiPlayed + '/' + jiLimitMe() + '</span>';
      }
      if (S.hand.length > S.handLimit) {
        chips += '<span class="chip danger">超上限 ' + (S.hand.length - S.handLimit) + ' 张</span>';
      }
    }
    EL.mychips.innerHTML = chips;
    var hasAct = isShudi() || isXiaoxuan() || isHajime();
    EL.btnCharAct.hidden = !hasAct;
    EL.btnCharAct.disabled = !canPlayNow() || (isHajime() && !!(m && m.hajimeUsed));
    if (hasAct) EL.btnCharAct.textContent = isHajime() ? '换牌' : (m.charKey === 'shudi' ? '保险箱' : '操作');
    EL.btnCharAct.classList.toggle('active-skill', hasAct && !EL.btnCharAct.disabled);

    EL.myequip.innerHTML = equipBarHtml(YOU);
    var hn = S.hand.length, mid = (hn - 1) / 2;
    var spread = Math.min(6.5, 34 / Math.max(hn, 1));
    var h = '';
    S.hand.forEach(function (card, i) {
      var kind = card.kind;
      var asJi = (kind === 'mi' && isFlexMe());
      var art = cardArtOf(kind);
      var off = !canPlayNow() ||
        ((kind === 'ji' || asJi) && S.jiPlayed >= jiLimitMe()) ||
        (kind === 'dan' && m.hp >= m.maxHp);
      var rot = (i - mid) * spread;
      var lift = Math.abs(i - mid) * Math.abs(i - mid) * 0.9;
      h += '<div class="card k-' + kind + (art ? ' artcard' : '') + (off ? ' off' : '') + (targeting === card.id ? ' sel' : '') + '"' +
        ' data-card="' + card.id + '" data-kind="' + kind + '"' +
        ' style="--rot:' + rot.toFixed(2) + 'deg;--lift:' + lift.toFixed(1) + 'px' + (art ? ';--card-art:url(' + art + ')' : '') + '">' +
        '<div class="rank">' + (art ? CARD_SHORT[kind] : E.NAME[kind]) + '</div>' +
        '<div class="glyph">' + GLYPH[kind] + '</div>' +
        '<div class="cname">' + E.NAME[kind] + '</div>' +
        '<div class="cdesc">' + (art ? '功能牌' : (asJi ? '可当鸡' : SHORT[kind])) + '</div>' +
        '</div>';
    });
    EL.hand.className = 'hand' + (hn >= 9 ? ' xmany' : hn >= 7 ? ' many' : '') + (targeting ? ' targeting' : '');
    EL.hand.innerHTML = h;

    renderActionBar();
    renderDice();
    EL.btnEnd.disabled = !canPlayNow() || actionLock;
    fxFromLog();
    maybeShowWheel();
  }

  function maybeShowWheel() {
    if (!wheelInit) {
      wheelInit = true;
      lastWheelSeq = S && S.wheel ? (S.wheel.seq || 0) : 0;
      if (!S || !S.wheel) return;
    }
    if (!S || !S.wheel) return;
    if ((S.wheel.seq || 0) === lastWheelSeq) return;
    lastWheelSeq = S.wheel.seq || 0;
    showWheel(S.wheel);
  }

  function showWheel(w) {
    var old = document.getElementById('wheelOverlay');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'wheelOverlay';
    box.className = 'wheel-overlay show';
    var chance = Math.max(0, Math.min(100, w.chance || 0));
    var redDeg = chance * 3.6;
    var target = w.success ? redDeg / 2 : redDeg + (360 - redDeg) / 2;
    var finalRot = 1080 + (360 - target);
    box.innerHTML =
      '<div class="wheel-card">' +
      '<div class="wheel-kicker">武 器 转 盘</div>' +
      '<h3>' + esc(w.title || '') + '</h3>' +
      '<div class="wheel-sub">' + (w.success ? '红色区域 · 触发' : '黄色区域 · 未触发') + '</div>' +
      '<div class="wheel-stage">' +
      '<div class="wheel-pointer"></div>' +
      '<div class="wheel-disc" style="background:conic-gradient(#e8574f 0deg ' + redDeg + 'deg, #e8c35a ' + redDeg + 'deg 360deg)">' +
      '</div>' +
      '<div class="wheel-hub">🎡</div></div>' +
      '<div class="wheel-legend"><span class="red">红色 ' + chance + '%</span><span class="yellow">黄色 ' + (100 - chance) + '%</span></div>' +
      '<div class="wheel-result">指针旋转 3 圈后停止</div>' +
      '<div class="wheel-detail">' + esc(w.cardName ? '【' + w.cardName + '】' : '') + esc(w.detail || '') + '</div>' +
      '<button class="wheel-close" type="button">收下结果</button></div>';
    EL.app.appendChild(box);
    var disc = box.querySelector('.wheel-disc');
    disc.style.transition = 'none';
    disc.style.transform = 'rotate(0deg)';
    void disc.offsetWidth;
    disc.style.transition = 'transform 2.8s cubic-bezier(.12,.78,.2,1)';
    disc.style.transform = 'rotate(' + finalRot + 'deg)';
    setTimeout(function () {
      var res = box.querySelector('.wheel-result');
      if (res) {
        res.className = 'wheel-result hit-' + (w.success ? 'red' : 'yellow');
        res.textContent = w.success ? '★ 红色区域 · 武器效果触发' : '黄色区域 · 本次不触发';
      }
    }, 2850);
    var close = function () {
      box.classList.remove('show');
      setTimeout(function () { if (box.parentNode) box.remove(); }, 220);
    };
    box.querySelector('.wheel-close').addEventListener('click', close);
    setTimeout(close, 4600);
  }

  function renderActionBar() {
    var bar = EL.actionbar, pd = S ? S.pending : null;
    var sync = function () {
      var showing = bar.classList.contains('show');
      EL.ticker.style.visibility = showing ? 'hidden' : 'visible';
      EL.app.classList.toggle('has-action', showing);
    };
    if (!S || S.over || !NET.connected) { bar.className = 'actionbar'; bar.innerHTML = ''; sync(); return; }

    if (pd && pd.decider === YOU) {
      if (pd.type === 'dying') {
        var who = S.players[pd.who], self = pd.who === YOU;
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🥚</div>' +
          '<div class="abar-body"><div class="abar-kicker">濒 死 救 援</div>' +
          '<div class="txt"><b>' + esc(self ? '你' : who.name) + '</b> 生命归零！要打出【蛋】' +
          (self ? '自救' : '救他') + '吗？</div>' +
          '<div class="abar-risk">' + (self ? '不救：你会出局' : '不救：' + esc(who.name) + ' 将出局') + '</div></div>' +
          '<div class="abar-actions"><button class="btn" data-act="respond1">🥚 打出【蛋】</button>' +
          '<button class="btn ghost" data-act="respond0">不救</button></div>';
        sync(); return;
      }
      if (pd.type === 'rollDice') {
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🎲</div>' +
          '<div class="abar-body"><div class="abar-kicker">濠 梁 之 辩</div>' +
          '<div class="txt">你的回合开始。点击中央骰子，决定这次能否额外摸牌。</div>' +
          '<div class="abar-risk">1–3 额外摸 1 张 · 4–6 不触发 · 超时自动掷骰</div></div>' +
          '<div class="abar-actions"><button class="btn" data-act="rollDice">🎲 掷骰子</button></div>';
        sync(); return;
      }
      if (pd.type === 'identityDraft') {
        var remain = pd.remaining != null ? pd.remaining : (pd.poolCount || 0);
        var picks = '';
        for (var ip = 0; ip < remain; ip++) {
          picks += '<button class="identity-pick" data-act="identityPick" data-index="' + ip + '">🂠<span>身份牌 ' + (ip + 1) + '</span></button>';
        }
        bar.className = 'actionbar show warn identity-draft';
        bar.innerHTML =
          '<div class="abar-emblem">🂠</div>' +
          '<div class="abar-body"><div class="abar-kicker">烽 火 地 带 · 身 份 盲 选</div>' +
          '<div class="txt">桌面上还有 <b>' + remain + '</b> 张身份牌。选择一张，身份只有你自己知道（老板除外）。</div>' +
          '<div class="abar-risk">按出牌顺序盲选 · 超时自动选择</div></div>' +
          '<div class="abar-actions identity-picks">' + picks + '</div>';
        sync(); return;
      }
      if (pd.type === 'milkDragonPick' || pd.type === 'tangxiaoPick') {
        var isMilk = pd.type === 'milkDragonPick';
        var choices = S.players.map(function (p, idx) {
          if (!p.alive || idx === YOU) return '';
          return '<button class="pick-player-btn" data-act="' + (isMilk ? 'milkDragonPick' : 'tangxiaoPick') +
            '" data-target="' + idx + '">' + esc(p.name) + '<span>' + E.CHARS[p.charKey].name + '</span></button>';
        }).join('');
        bar.className = 'actionbar show warn player-pick-bar';
        bar.innerHTML =
          '<div class="abar-emblem">' + (isMilk ? '🐉' : '😊') + '</div>' +
          '<div class="abar-body"><div class="abar-kicker">' + (isMilk ? '谁 是 奶 龙' : '唐 笑') + '</div>' +
          '<div class="txt">' + (isMilk
            ? '指定一名玩家为本局「奶龙」，随机封印其一项角色技能；奶娃生命归零时恢复。'
            : '选择一名玩家：本回合双方不能互相攻击，全屏/范围伤害对彼此无效。') + '</div>' +
          '<div class="abar-risk">选择后立即生效 · 超时自动选择</div></div>' +
          '<div class="abar-actions player-picks">' + choices + '</div>';
        sync(); return;
      }
      if (pd.type === 'contract') {
        var hm = S.players[YOU];
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">😈</div>' +
          '<div class="abar-body"><div class="abar-kicker">恶 魔 契 约</div>' +
          '<div class="txt">摸牌前可以选择扣除 <b>1</b> 点生命，获得 <b>1 张【鸡】</b>。当前生命：' + hm.hp + '/' + hm.maxHp + '</div>' +
          '<div class="abar-risk">签订契约后才会摸牌 · 超时视为放弃</div></div>' +
          '<div class="abar-actions"><button class="btn" data-act="contractYes">😈 扣除 1 血，获得鸡</button>' +
          '<button class="btn ghost" data-act="contractNo">正常摸牌</button></div>';
        sync(); return;
      }
      if (pd.type === 'mulligan') {
        bar.className = 'actionbar';
        bar.innerHTML = '';
        sync(); return;
      }
      if (pd.type === 'visionPick') {
        var vp = S.players[pd.to];
        var slotName = { weapon: '武器', support: '辅助', special: '特殊' };
        var slotBtns = ['weapon', 'support', 'special'].filter(function (slot) {
          return vp.equipment && vp.equipment[slot];
        }).map(function (slot) {
          var c = vp.equipment[slot];
          return '<button class="btn" data-act="visionPick" data-slot="' + slot + '">' +
            slotName[slot] + '：' + E.NAME[c.kind] + '</button>';
        }).join('');
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">👁</div>' +
          '<div class="abar-body"><div class="abar-kicker">眼 狩 令</div>' +
          '<div class="txt"><b>' + esc(vp.name) + '</b> 的装备栏将被摧毁一件，选择要摧毁的装备。</div>' +
          '<div class="abar-risk">被摧毁的装备直接进入弃牌堆，效果立即失效</div></div>' +
          '<div class="abar-actions">' + slotBtns + '</div>';
        sync(); return;
      }
      if (pd.type === 'statueSave') {
        var statueTarget = S.players[pd.who];
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🗿</div>' +
          '<div class="abar-body"><div class="abar-kicker">七 天 神 像</div>' +
          '<div class="txt"><b>' + esc(statueTarget.name) + '</b> 生命归零。<b>' + esc(S.players[YOU].name) +
          '</b> 可以打出【七天神像】，使其回复到生命上限 <b>' + statueTarget.maxHp + '</b> 点。</div>' +
          '<div class="abar-risk">使用后此牌进入弃牌堆 · 超时视为不救</div></div>' +
          '<div class="abar-actions"><button class="btn" data-act="respond1">🗿 打出七天神像</button>' +
          '<button class="btn ghost" data-act="respond0">不使用</button></div>';
        sync(); return;
      }
      var atk = S.players[pd.from != null ? pd.from : pd.who];
      if (pd.type === 'daobaoPick') {
        var victim = S.players[pd.to];
        var total = pd.handSize || victim.handCount;
        var need = Math.min(pd.count || 2, total);
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🦦</div>' +
          '<div class="abar-body"><div class="abar-kicker">盗 宝 鼬 · 盲 选</div>' +
          '<div class="txt"><b>' + esc(victim.name) + '</b> 手里有 <b>' + total + '</b> 张牌。选择 <b>' + need + '</b> 张抽走，但看不到牌面。</div>' +
          '<div class="abar-risk">位置由你决定 · 超时会随机抽走</div></div>' +
          '<div class="abar-actions">' +
          '<button class="btn" data-act="stealOpen">选择 ' + need + ' 张</button>' +
          '<button class="btn ghost" data-act="stealRandom">随机抽</button></div>';
        sync(); return;
      }
      var hasMi = S.hand.some(function (x) { return x.kind === 'mi'; });
      var hasJiForMi = isFlexMe() && S.hand.some(function (x) { return x.kind === 'ji'; });
      var miCount = S.hand.filter(function (x) { return x.kind === 'mi'; }).length;
      var canDodge = hasMi || hasJiForMi;
      var label = hasMi ? '🍚 打出【米】' : '🐔→🍚 把鸡当米';

      if (pd.type === 'tiandong') {
        var jiCount = S.hand.filter(function (x) { return x.kind === 'ji'; }).length + (isFlexMe() ? miCount : 0);
        var canJi = jiCount > 0;
        var jiLabel = S.hand.some(function (x) { return x.kind === 'ji'; }) ? '🐔 打出【鸡】' : '🍚→🐔 把米当鸡';
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🌋</div>' +
          '<div class="abar-body"><div class="abar-kicker">天 动 万 象</div>' +
          '<div class="txt"><b>' + esc(atk.name) + '</b> 引动天动万象！你需要打出一张【鸡】闪避，否则损失 <b>2</b> 点生命。</div>' +
          '<div class="abar-risk">' + (canJi ? '可用闪避牌：' + jiCount + ' 张' : '你没有【鸡】，无法闪避') + ' · 不闪避会损失 2 点生命</div></div>' +
          '<div class="abar-actions">' +
          (canJi ? '<button class="btn" data-act="respond1">' + jiLabel + '</button>' : '') +
          '<button class="btn ghost" data-act="respond0">硬扛 2 点</button></div>';
        sync(); return;
      }

      if (pd.type === 'jiMulti' && pd.jiwang) {
        var incomingJ = Math.max(0, 2 - (pd.miUsed || 0));
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">🏹</div>' +
          '<div class="abar-body"><div class="abar-kicker">飞 雷 · 双 目 标 两 张 鸡</div>' +
          '<div class="txt"><b>' + esc(atk.name) + '</b> 用飞雷之弦振把第一张【鸡】视为 2 张【鸡】。' +
          (canDodge ? '每张【米】减 1 点，当前还剩 <b>' + incomingJ + '</b> 点。' : '你已经没有【米】，将承受 ' + incomingJ + ' 点。') + '</div>' +
          '<div class="abar-risk">可用米：' + miCount + ' 张 · 不出米会损失 ' + incomingJ + ' 点生命</div></div>' +
          '<div class="abar-actions">' +
          (canDodge ? '<button class="btn" data-act="respond1">' + label + '（-1）</button>' : '') +
          '<button class="btn ghost" data-act="respond0">不出米，承受 ' + incomingJ + '</button></div>';
        sync(); return;
      }

      if (pd.type === 'mi' || pd.type === 'jiMulti') {
        var multi = pd.type === 'jiMulti';
        bar.className = 'actionbar show warn';
        bar.innerHTML =
          '<div class="abar-emblem">⚔</div>' +
          '<div class="abar-body"><div class="abar-kicker">' + (multi ? '双 目 标 鸡' : '受 到 攻 击') + '</div>' +
          '<div class="txt"><b>' + esc(atk.name) + '</b> 对你打出【鸡】' + (multi ? '（第一张鸡可打两人）' : '') +
          (canDodge ? '，要规避吗？' : '，你手里没有【米】。') + '</div>' +
          '<div class="abar-risk">' + (canDodge ? '可用米：' + miCount + ' 张 · 硬扛会损失 1 点生命' : '只能硬扛，将损失 1 点生命') + '</div></div>' +
          '<div class="abar-actions">' +
          (canDodge ? '<button class="btn" data-act="respond1">' + label + '</button>' : '') +
          '<button class="btn ghost" data-act="respond0">硬扛</button></div>';
        sync(); return;
      }

      var base = pd.type === 'ruotuoMi' ? (pd.baseDamage || 2) : 2;
      var incoming = Math.max(0, base - pd.miUsed);
      var isRuotuo = pd.type === 'ruotuoMi';
      var isThunder = !!pd.thunder;
      bar.className = 'actionbar show warn';
      bar.innerHTML =
        '<div class="abar-emblem">' + (isRuotuo ? '🐲' : (isThunder ? '🏹' : '👑')) + '</div>' +
        '<div class="abar-body"><div class="abar-kicker">' + (isRuotuo ? '若 陀 鸡 王' : (isThunder ? '飞 雷 · 两 张 鸡' : '鸡 王 压 境')) + '</div>' +
        '<div class="txt"><b>' + esc(atk.name) + '</b> ' + (isThunder ? '用飞雷之弦振把本回合第一张【鸡】视为 2 张【鸡】' : ('对你使用' + (isRuotuo ? '【若陀鸡王】' : '【鸡王】'))) + '，还剩 <b>' + incoming + '</b> 点伤害。' +
        (canDodge ? '每张【米】减 1 点。' : '你已经挡不住了。') + '</div>' +
        '<div class="abar-risk">' + (canDodge ? '可用米：' + miCount + ' 张 · 硬扛会损失 ' + incoming + ' 点生命' : '只能硬扛，将损失 ' + incoming + ' 点生命') + '</div></div>' +
        '<div class="abar-actions">' +
        (canDodge ? '<button class="btn" data-act="respond1">' + label + '</button>' : '') +
        '<button class="btn ghost" data-act="respond0">硬扛</button></div>';
      sync(); return;
    }

    if (S.current === YOU) {
      bar.className = 'actionbar' + (targeting || DELUSION_PICK || WUXIANG_PICK ? ' show target' : '');
      if (WUXIANG_PICK) {
        var wNames = WUXIANG_PICK.picks.map(function (pi) { return esc(S.players[pi].name); }).join('、');
        bar.innerHTML =
          '<div class="abar-emblem">⚡</div>' +
          '<div class="abar-body"><div class="abar-kicker">无 想 的 一 刀</div>' +
          '<div class="txt">选择 1–2 名其他玩家，各造成 <b>1</b> 点伤害。' +
          (wNames ? '<br>已选：<b>' + wNames + '</b>' : '') + '</div>' +
          '<div class="abar-risk">可只对一人使用 · 不需要【米】响应</div></div>' +
          '<div class="abar-actions">' +
          (WUXIANG_PICK.picks.length ? '<button class="btn" data-act="wuxiangConfirm">确 认 出 刀</button>' : '') +
          '<button class="btn ghost" data-act="wuxiangCancel">取消</button></div>';
        sync(); return;
      }
      if (DELUSION_PICK) {
        var atkSel = DELUSION_PICK.attacker != null ? S.players[DELUSION_PICK.attacker] : null;
        bar.innerHTML =
          '<div class="abar-emblem">👁</div>' +
          '<div class="abar-body"><div class="abar-kicker">邪 眼</div>' +
          '<div class="txt">' + (atkSel
            ? '已选择 <b>' + esc(atkSel.name) + '</b> 打出【鸡】。再点一名其他玩家作为被攻击者。'
            : '先点一名玩家，他将被迫对另一名玩家打出一张【鸡】；若他没有【鸡】，扣 1 点生命。') + '</div>' +
          '<div class="abar-risk">' + (atkSel ? '不能选择同一个出鸡者' : '出鸡者和被攻击者可以是任何人') + '</div></div>' +
          '<div class="abar-actions">' +
          (!atkSel || atkSel.i !== YOU ? '<button class="btn" data-act="delusionSelf">选择自己</button>' : '') +
          '<button class="btn ghost" data-act="delusionCancel">取消邪眼</button></div>';
        sync(); return;
      }
      if (targeting) {
        var selected = null;
        for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === targeting) selected = S.hand[i];
        if (MULTI_PICK) {
          var names = TARGET_PICKS.map(function (t) { return playerLabel(t); });
          bar.innerHTML =
            '<div class="abar-emblem">🏹</div>' +
            '<div class="abar-body"><div class="abar-kicker">and one · 第一张【鸡】</div>' +
            '<div class="txt">可指定 <b>1–2 名</b>目标。已选：' + (names.length ? esc(names.join('、')) : '尚未选择') + '</div>' +
            '<div class="abar-risk">再点一次头像可取消该目标 · 只打一人也可以直接确认</div></div>' +
            '<div class="abar-actions"><button class="btn" data-act="multiConfirm"' + (TARGET_PICKS.length ? '' : ' disabled') + '>确认出牌</button>' +
            '<button class="btn ghost" data-act="cancel">取消</button></div>';
          sync(); return;
        }
        var sk = selected ? selected.kind : 'ji';
        var alias = sk === 'mi' && isFlexMe();
        var selfOk = sk === 'vision';
        bar.innerHTML =
          '<div class="abar-emblem">🎯</div>' +
          '<div class="abar-body"><div class="abar-kicker">选 择 目 标</div>' +
          '<div class="txt">使用 ' + (alias ? '🍚→🐔 <b>【米】当【鸡】</b>' : GLYPH[sk] + ' <b>【' + E.NAME[sk] + '】</b>') +
          ' — 点一名' + (selfOk ? '玩家，或点「对自己使用」' : '对手的头像') + '</div>' +
          '<div class="abar-risk">' + esc(TARGET_HINT[alias ? 'mi' : sk] || '选择一个目标') + ' · 点「取消」收回这张牌</div></div>' +
          '<div class="abar-actions">' +
          (selfOk ? '<button class="btn" data-act="targetSelf">对 自 己 使 用</button>' : '') +
          '<button class="btn ghost" data-act="cancel">取消</button></div>';
      }
      sync(); return;
    }

    bar.className = 'actionbar';
    bar.innerHTML = '';
    sync();
  }

  /* =========================================================================
     结算 / 其他面板
     ========================================================================= */
  function showOver() {
    if (!S) return;
    var fz = S.mode === 'firezone';
    var win = fz ? (Array.isArray(S.winners) && S.winners.indexOf(YOU) >= 0) : S.winner === YOU;
    var winner = S.winner != null ? S.players[S.winner] : null;
    var host = isHost();
    var sideName = S.winnerSide === 'boss' ? '老板 / 护航阵营' : S.winnerSide === 'gear' ? '全装哥阵营' :
      S.winnerSide === 'nameless' ? '无名' : S.winnerSide === 'backstabber' ? '背刺鼠' : '无阵营';
    var roleLines = fz ? '<div class="over-roles">' + S.players.map(function (p) {
      var ri = ROLE_INFO[p.role] || { name: '身份未知', cls: '' };
      return '<span class="over-role ' + ri.cls + '">' + esc(p.name) + '：' + ri.name + '</span>';
    }).join('') + '</div>' : '';
    var big = fz ? (S.winnerSide ? sideName + ' 胜利' : '无 人 获 胜') : (win ? '✦ 胜 利 ✦' : (winner ? '惜 败' : '平 局'));
    var sub = fz
      ? (S.winnerSide ? (win ? '你的阵营获得了胜利' : sideName + ' 达成了胜利条件') : '没有阵营达成胜利条件')
      : (win ? '最后的赢家是你' : (winner ? esc(winner.name) + ' 笑到了最后' : '无人生还'));
    openSheet('<h2>本 局 结 束</h2><div class="divider"></div>' +
      '<div class="result-badge">' + (win ? '🏆' : '🪶') + '</div>' +
      '<div class="big">' + big + '</div>' +
      '<div class="sub">' + sub + '　·　共 ' + S.turnCount + ' 回合</div>' +
      roleLines +
      (host
        ? '<button class="close" data-act="rematch">再 来 一 局</button>'
        : '<div class="sub" style="margin-top:12px">等待房主再开一局…</div>') +
      '<button class="close ghost2" data-act="room">查看房间 / 聊天</button>' +
      '<button class="close ghost2" data-act="leave">离开房间</button>');
  }

  function openRoomSheet() {
    if (!NET.room) { toast('还没有加入房间'); return; }
    if (NET.room.phase === 'lobby') { showLobby(true); return; }
    var host = isHost() && NET.room.phase === 'over';
    openSheet('<h2>房 间</h2><div class="sub2">把房间码发给朋友，最多 8 人</div>' +
      '<div class="room-code-sm" id="sheetRoomCode">' + esc(NET.room.code) + '</div>' +
      '<div class="sheet-share-url" id="sheetShareUrl">' + esc(currentSharePage()) + '</div>' +
      '<div style="display:flex;gap:5px;justify-content:center;margin-bottom:8px">' +
      '<button class="mini-btn" data-act="copy">复制房间码</button>' +
      '<button class="mini-btn" data-act="invite">复制邀请链接</button>' +
      '</div>' +
      '<div class="section-label" style="margin-top:4px">牌桌上的玩家</div>' +
      '<div id="sheetRoomPlayers"></div>' +
      '<div class="section-label">聊天</div>' +
      '<div class="chatlog" id="sheetChat"></div>' +
      '<div class="chatsend"><input id="sheetChatInput" maxlength="120" autocomplete="off" placeholder="说点什么…">' +
      '<button class="mini-btn" data-act="sendchat">发送</button></div>' +
      (host ? '<button class="close" data-act="rematch" style="margin-top:10px">再开一局（回到准备大厅）</button>' : '') +
      '<button class="close ghost2" data-act="leave">离开房间</button>' +
      '<button class="close ghost2" data-act="close">关闭</button>');
    updateSheetRoom();
    renderSheetChat();
    var input = $('sheetChatInput');
    if (input) {
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); sendSheetChat(); }
      });
      setTimeout(function () { try { input.focus(); } catch (err) { /* ignore */ } }, 60);
    }
  }

  function sendSheetChat() {
    var input = $('sheetChatInput');
    if (!input) return;
    var text = String(input.value || '').trim();
    if (!text) return;
    if (send({ type: 'chat', text: text })) input.value = '';
  }

  function openSheet(html) {
    EL.sheet.className = 'sheet';
    EL.sheet.innerHTML = html;
    EL.overlay.classList.add('show');
  }
  function closeSheet() {
    EL.overlay.classList.remove('show');
    EL.sheet.innerHTML = '';
    DISCARD_OPEN = false;
    DISCARD_SELECTED = [];
    STEAL_OPEN = false;
    STEAL_SELECTED = [];
    DREAM_OPEN = false;
    DREAM_SELECTED = [];
    SAFE_OPEN = false;
    ACT_OPEN = false;
    COPY_OPEN = false;
    EQUIP_OPEN = false;
    EQUIP_CARD_ID = '';
    MULLIGAN_OPEN = false;
  }

  var RULES_HTML = [
    '<h2>牌 局 规 则</h2><div class="sub2">✦ 元素牌局 · 2–8 人远程联机 ✦</div><div class="divider"></div>',
    '<p><b>🐔 鸡</b>　对一名玩家造成 1 点伤害，对方可出【米】规避。每回合最多 2 张；无武器时只能攻击相邻玩家，装备任意武器后无视距离。</p>',
    '<p><b>🍚 米</b>　被【鸡】攻击时打出可完全规避；被【若陀鸡王】或飞雷的两张鸡攻击时打出，少受 1 点。</p>',
    '<p><b>🥚 蛋</b>　自己回合打出回复 1 点生命；任何人濒死时可打出，救回 1 点。</p>',
    '<div class="h3">装备牌 <span style="font-size:9px;font-family:var(--sans);letter-spacing:.04em;color:#9a8659">装备后不可卸下，同类顶替</span></div>',
    '<div class="fn-guide"><img src="cards/mistsplitter.webp" alt="雾切之回光"><div class="fn-info">' +
    '<h4>雾切之回光<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>装备后，你每张造成生命损失的【鸡】伤害 +1。</p></div></div>',
    '<div class="fn-guide"><img src="cards/zhongli.webp" alt="钟离"><div class="fn-info">' +
    '<h4>钟离<span class="fn-n">辅助 · ×1</span></h4>' +
    '<p>装备时生命上限 +1 并回复 1 点；每到自己回合开始再回复 1 点。</p></div></div>',
    '<div class="fn-guide"><img src="cards/dog.webp" alt="狗哥"><div class="fn-info">' +
    '<h4>狗哥<span class="fn-n">特殊 · ×1</span></h4>' +
    '<p>装备后，每轮无视你遇到的第一张会使你扣除生命值的牌。</p></div></div>',
    '<div class="fn-guide"><img src="cards/six48.webp" alt="648"><div class="fn-info">' +
    '<h4>648<span class="fn-n">特殊 · ×1</span></h4>' +
    '<p>装备后，每到自己回合摸牌数量 +1。</p></div></div>',
    '<div class="fn-guide"><img src="cards/thunder.webp" alt="飞雷之弦振"><div class="fn-info">' +
    '<h4>飞雷之弦振<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>每个出牌回合打出的第一张【鸡】视为 2 张【鸡】，目标每打出 1 张【米】少扣 1 点。</p></div></div>',
    '<div class="fn-guide"><img src="cards/grass.webp" alt="薙草之稻光"><div class="fn-info">' +
    '<h4>薙草之稻光<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>装备后累计对其他玩家造成 5 点生命损失，立刻获得 1 张【无想的一刀】。</p></div></div>',
    '<div class="fn-guide"><img src="cards/mai.webp" alt="樱岛麻衣"><div class="fn-info">' +
    '<h4>樱岛麻衣<span class="fn-n">辅助 · ×1</span></h4>' +
    '<p>装备后，每个出牌回合可打出的【鸡】数量 +1。</p></div></div>',
    '<div class="fn-guide"><img src="cards/nicole.webp" alt="尼可莱恩"><div class="fn-info">' +
    '<h4>尼可莱恩<span class="fn-n">辅助 · ×1</span></h4>' +
    '<p>每个自己回合摸牌后，可弃置任意数量本回合摸到的牌，再摸等量牌。</p></div></div>',
    '<div class="fn-guide"><img src="cards/penguin.webp" alt="企鹅高松灯"><div class="fn-info">' +
    '<h4>企鹅高松灯<span class="fn-n">特殊 · ×1</span></h4>' +
    '<p>生命归零时回复 1 点并进入冷却，下下一个自己回合再次生效。</p></div></div>',
    '<div class="fn-guide"><img src="cards/canggu.webp" alt="苍古自由之誓"><div class="fn-info">' +
    '<h4>苍古自由之誓<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>每个出牌回合第一张功能牌打出后转动转盘：25% 红色区域将该牌收回手牌，75% 黄色不收回。</p></div></div>',
    '<div class="fn-guide"><img src="cards/zhongmo.webp" alt="终末嗟叹之诗"><div class="fn-info">' +
    '<h4>终末嗟叹之诗<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>每个出牌回合第一张成功造成伤害的牌结算后转动转盘：30% 红色区域将该牌收回手牌，70% 黄色不收回。</p></div></div>',
    '<div class="fn-guide"><img src="cards/songlai.webp" alt="松籁响起之时"><div class="fn-info">' +
    '<h4>松籁响起之时<span class="fn-n">武器 · ×1</span></h4>' +
    '<p>每个出牌回合每张造成伤害的牌转动转盘：10% 红色区域使该牌伤害 +1，90% 黄色不加伤。</p></div></div>',
    '<p style="font-size:10px;color:#9a8659;line-height:1.6">装备牌在手中不生效，点牌确认装备后才生效；装备后不可卸下，同类新装备会顶替旧装备。点击对手头像旁的三个装备栏可以查看其装备详情。</p>',
    '<div class="h3">功能牌 <span style="font-size:9px;font-family:var(--sans);letter-spacing:.04em;color:#9a8659">不占每回合鸡次数</span></div>',
    '<div class="fn-guide"><img src="cards/tiandong.webp" alt="天动万象"><div class="fn-info">' +
    '<h4>天动万象<span class="fn-n">×2</span></h4>' +
    '<p>其他所有玩家各需要打出 1 张【鸡】闪避；没有打出【鸡】的玩家受到 2 点伤害。</p></div></div>',
    '<div class="fn-guide"><img src="cards/daobao.webp" alt="盗宝鼬"><div class="fn-info">' +
    '<h4>盗宝鼬<span class="fn-n">×2</span></h4>' +
    '<p>指定一名玩家，盲抽他最多 2 张手牌加入你的手牌。对方手牌不足 2 张时全部拿走。</p></div></div>',
    '<div class="fn-guide"><img src="cards/wuxiang.webp" alt="无想的一刀"><div class="fn-info">' +
    '<h4>无想的一刀<span class="fn-n">×1</span></h4>' +
    '<p>指定除自己以外的 1–2 名玩家，各造成 1 点伤害，无法用【米】规避。</p></div></div>',
    '<div class="fn-guide"><img src="cards/ruotuo.webp" alt="若陀鸡王"><div class="fn-info">' +
    '<h4>若陀鸡王<span class="fn-n">×1</span></h4>' +
    '<p>指定一名玩家造成 2 点伤害；对方每打出 1 张【米】少扣 1 点。</p></div></div>',
    '<div class="fn-guide"><img src="cards/anemo.webp" alt="风神的祝福"><div class="fn-info">' +
    '<h4>风神的祝福<span class="fn-n">×2</span></h4>' +
    '<p>所有人立刻从牌堆摸 1 张牌，出牌人第一个摸。</p></div></div>',
    '<div class="fn-guide"><img src="cards/kokomi.webp" alt="心海的妙计"><div class="fn-info">' +
    '<h4>心海的妙计<span class="fn-n">×1</span></h4>' +
    '<p>自己立刻从牌堆摸 2 张牌。</p></div></div>',
    '<div class="fn-guide"><img src="cards/delusion.webp" alt="邪眼"><div class="fn-info">' +
    '<h4>邪眼<span class="fn-n">×1</span></h4>' +
    '<p>指定一名玩家对另一名玩家打出一张【鸡】；若其没有【鸡】，扣 1 点生命。</p></div></div>',
    '<div class="fn-guide"><img src="cards/vision.webp" alt="眼狩令"><div class="fn-info">' +
    '<h4>眼狩令<span class="fn-n">×2</span></h4>' +
    '<p>指定一名玩家，选择其装备栏中的 1 张装备牌摧毁，送入弃牌堆。</p></div></div>',
    '<div class="fn-guide"><img src="cards/statue.webp" alt="七天神像"><div class="fn-info">' +
    '<h4>七天神像<span class="fn-n">×1</span></h4>' +
    '<p>自己或别人生命归零时打出，使其回复到生命上限。</p></div></div>',
    '<div class="fn-guide"><img src="cards/aranara.webp?v=20261104-fnswap1" alt="兰那罗的馈赠"><div class="fn-info">' +
    '<h4>兰那罗的馈赠<span class="fn-n">×1</span></h4>' +
    '<p>指定除自己以外的一名存活玩家，令其立刻摸 2 张牌。</p></div></div>',
    '<div class="fn-guide"><img src="cards/moon.webp?v=20261104-fnswap1" alt="月神的祝福"><div class="fn-info">' +
    '<h4>月神的祝福<span class="fn-n">×1</span></h4>' +
    '<p>立刻随机获得 1 张其他功能牌（不消耗牌堆）和 1 张【鸡】。</p></div></div>',
    '<div class="h3">可选角色</div>',
    '<ul>',
    '<li><b>派蒙</b>（风元素 · 4 血）无技能，手牌上限 4。</li>',
    '<li><b>纳西妲</b>（草元素 · 5 血）「净善摄受」每累计受到 3 点伤害立刻摸 1 张牌；「所闻遍计」每累计受到 4 次有效攻击，获得 1 张【蛋】。手牌上限 4。</li>',
    '<li><b>奶娃</b>（奶元素 · 4 血）「唐笑」每两个自己的出牌回合可选择一名玩家，双方本回合不能互相攻击，全屏/范围伤害对彼此无效；「谁是奶龙」全场一次，指定一人随机封印其一项技能，奶娃生命归零时恢复。手牌上限 4。</li>',
    '<li><b>后藤一里</b>（音元素 · 4 血）「社恐患者」奇数轮次最多承受 2 次伤害，达到 2 次后本轮伤害牌无效；偶数轮次失效。「吉他英雄」生命为 1 时所有伤害牌伤害 +1。手牌上限 4。</li>',
    '<li><b>哈基鸣</b>（猫元素 · 4 血）「自由人」每个出牌阶段可弃自己 2 张手牌，与一名玩家随机 2 张手牌交换，也可不换；「机会主义者」每第 3 个自己的出牌阶段多摸 2 张。手牌上限 4。</li>',
    '<li><b>模仿者</b>（模仿 · 4 血）每场游戏开始时从本场另外两名角色各随机复制一个技能（不会重复）。手牌上限 4。</li>',
    '<li><b>尼古拉科维奇</b>（教练 · 4 血）累计每 3 张伤害牌没有造成实际伤害，生成 1 张使用后消失的【若陀鸡王】；累计损失 16 点生命后生命上限 +1、回复 2 点，此后每回合多摸 1 张。手牌上限 4。</li>',
    '<li><b>吉米猴</b>（猴元素 · 5 血）「踏重云」每打出两张相同牌摸 1 张；「与天齐」亲手击杀后晋升齐天大圣，此后每两个自己的出牌回合获得 1 张伤害功能牌。手牌上限 4。</li>',
    '<li><b>宵宫</b>（火元素 · 4 血）「焰硝庭火舞」【鸡】【米】互相通用；「琉金云间草」摸牌阶段多摸 1 张，手牌上限 5。</li>',
    '<li><b>庄周</b>（梦元素 · 4 血）「梦蝶」出牌回合结束时可弃任意张手牌，下次自己回合额外摸弃牌数+1张；「濠梁之辩」自己回合开始点击中央六面骰子，1–3 额外摸 1 张，4–6 不额外摸。手牌上限 4。</li>',
    '<li><b>杨过</b>（剑意 · 4 血）「独臂大侠」自己回合摸牌时若生命≤2，额外摸 2 张；「黯然销魂掌」每回合【鸡】上限为 3 张，每主动打出 2 张【鸡】获得 1 张【鸡】。手牌上限 4。</li>',
    '<li><b>红毛</b>（契约 · 4 血）「恶魔契约」摸牌前可扣 1 血获得 1 张鸡（生命>1）；「准神」累计每 2 张造成伤害的鸡，摸 1 张。手牌上限 4。</li>',
    '<li><b>鼠天帝</b>（电元素 · 4 血）「屯屯屯」保险箱最多 2 张，不计手牌上限、不受其他牌影响；「低压高爆」每次扣血后可点击骰子，1–2 摸 1 张。手牌上限 3。</li>',
    '<li><b>喔鸭丝咪</b>（水元素 · 3 血）「急停跳投」结束回合时若手中没有鸡，摸 2 张；「and one」每回合第一张鸡可指定 1–2 名目标。手牌上限 3。</li>',
    '<li><b>小轩</b>（技术 · 4 血）「技术性人才」每回合可复制 1 张手牌；「点根蚊香」每回合会展示一枚实体硬币，点击投掷，正面回 1 血（满血不生效）。手牌上限 3。</li>',
    '<li><b>喜多郁代</b>（樱元素 · 4 血）「归去来兮」累计每失去 3 张牌获得 1 张牌；「甜妹风」第一次生命归零时满血复活。手牌上限 4。</li>',
    '</ul>',
    '<div class="h3">烽 火 地 带</div>',
    '<p style="font-size:10.5px;color:#8b7850;line-height:1.65">至少 4 人。开局按出牌顺序盲选身份牌；除老板外身份隐藏，生命彻底归零时才公开。老板生命上限与手牌上限各 +1。</p>',
    '<p style="font-size:10px;color:#8b7850;line-height:1.65">4人：老板1 / 护航1 / 全装哥2　·　5人：再加无名1　·　6人：再加背刺鼠1（需亲手击杀2人）<br>7人：老板1 / 护航1 / 全装哥3 / 无名1 / 背刺鼠1（需亲手击杀3人）<br>8人：老板1 / 护航2 / 全装哥3 / 无名1 / 背刺鼠1（需亲手击杀3人）</p>',
    '<p style="font-size:10px;color:#8b7850;line-height:1.65">老板与护航同阵营：清除所有其他阵营即胜。全装哥：老板阵亡且至少一名全装哥存活即胜。无名：成为唯一存活者即胜。背刺鼠：亲手击杀足够人数即胜；若未达击杀数但存活到最后，同样获胜（仅6人及以上）。</p>',
    '<p style="font-size:11px;color:#9a8659">所有手牌点击后会先打开效果预览，确认后才进入目标选择或真正打出。</p>',
    '<p style="font-size:11px;color:#9a8659">每人开局额外获得 1 点「额外生命」，不计入生命上限，扣除后不能回复。开局摸 4 张，每回合摸 2 张；回合结束手牌上限＝角色上限；超过上限时由你自己选择弃掉哪几张，超时则由系统随机弃牌。牌堆空了洗弃牌堆；最后存活者获胜。每步有 40 秒思考时间，超时未操作会自动结束回合或放弃响应。</p>',
    '<button class="close" data-act="close">知道了</button>'
  ].join('');

  function showRules() { openSheet(RULES_HTML); }

  function equipSlotHtml(pi, type) {
    var p = S.players[pi];
    var card = p && p.equipment ? p.equipment[type] : null;
    var meta = EQUIP_META[type] || { glyph: '装', name: '装备' };
    if (!card) {
      return '<div class="eqslot empty eq-' + type + '" title="未装备' + meta.name + '">' + meta.glyph + '</div>';
    }
    var art = cardArtOf(card.kind);
    return '<div class="eqslot filled eq-' + type + '" title="' + meta.name + '：' + E.NAME[card.kind] + '"' +
      (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
      '<span class="eqty">' + meta.glyph + '</span></div>';
  }

  function equipBarHtml(pi) {
    return equipSlotHtml(pi, 'weapon') + equipSlotHtml(pi, 'support') + equipSlotHtml(pi, 'special');
  }

  function openCardPreview(cardId) {
    if (!S || !canPlayNow()) return;
    var card = S.hand.filter(function (c) { return c.id === cardId; })[0];
    if (!card) return;
    var kind = card.kind;
    var art = cardArtOf(kind);
    var playable = true;
    var note = '';
    if (kind === 'statue') { playable = false; note = '只能在有人生命归零时响应打出。'; }
    else if (kind === 'mi' && !isFlexMe()) { playable = false; note = '【米】只能在受到【鸡】攻击时用于规避。'; }
    else if (kind === 'jiwang') { playable = false; note = '【鸡王】已从牌局中移除。'; }
    else if (kind === 'dan' && me() && me().hp >= me().maxHp) { playable = false; note = '生命已满，不需要回血。'; }
    else if ((kind === 'ji' || (kind === 'mi' && isFlexMe())) && S.jiPlayed >= jiLimitMe()) {
      playable = false; note = '本回合的【鸡】已经用完了。';
    }
    var targetKinds = { ji: 1, jiwang: 1, daobao: 1, ruotuo: 1, anemo: 0, kokomi: 0, moon: 0, delusion: 1, vision: 1, aranara: 1, wuxiang: 1, tiandong: 0, dan: 0, statue: 0, mi: isFlexMe() ? 1 : 0 };
    var needsTarget = !!targetKinds[kind];
    var verb = needsTarget ? '选择目标' : (kind === 'moon' ? '获得功能牌与鸡' : '打出');
    PREVIEW_CARD_ID = cardId;
    openSheet('<h2>卡 牌 详 情</h2><div class="sub2">' + (needsTarget ? '确认后选择目标' : '确认后打出') + '</div><div class="divider"></div>' +
      '<div class="equip-preview"' + (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
      '<span class="equip-preview-name">' + E.NAME[kind] + '</span></div>' +
      '<div class="equip-effect">' + esc(E.DESC[kind] || SHORT[kind] || '') + '</div>' +
      (note ? '<div class="equip-warning">' + note + '</div>' : '<div class="equip-empty-note">点击下方按钮后' + (needsTarget ? '进入目标选择' : '立即打出') + '。</div>') +
      (playable ? '<button class="close discard-confirm" data-act="cardConfirm">' + verb + '</button>' : '') +
      '<button class="close ghost2" data-act="close">取消</button>');
  }

  function beginPlayCard(cardId, kind) {
    var m = me();
    var card = S.hand.filter(function (x) { return x.id === cardId; })[0];
    if (!card) return;
    if (kind === 'statue') { toast('【七天神像】只能在有人生命归零时打出'); return; }
    if (kind === 'anemo' || kind === 'kokomi' || kind === 'moon') {
      actionLock = true;
      if (send({ type: 'action', action: { type: 'play', cardId: cardId } })) EL.btnEnd.disabled = true;
      else actionLock = false;
      return;
    }
    if (kind === 'delusion') {
      DELUSION_PICK = { cardId: cardId, attacker: null, stage: 0 };
      targeting = null; MULTI_PICK = false; TARGET_PICKS = [];
      render();
      return;
    }
    if (kind === 'aranara' || kind === 'vision') {
      targeting = (targeting === cardId) ? null : cardId;
      MULTI_PICK = false; TARGET_PICKS = [];
      render();
      return;
    }
    if (kind === 'dan') {
      if (m.hp >= m.maxHp) { toast('生命已满，不用回血'); return; }
      actionLock = true;
      if (send({ type: 'action', action: { type: 'play', cardId: cardId } })) EL.btnEnd.disabled = true;
      else actionLock = false;
      return;
    }
    if (kind === 'tiandong') {
      actionLock = true;
      if (send({ type: 'action', action: { type: 'play', cardId: cardId } })) EL.btnEnd.disabled = true;
      else actionLock = false;
      return;
    }
    if (kind === 'wuxiang') {
      WUXIANG_PICK = { cardId: cardId, picks: [] };
      targeting = null; MULTI_PICK = false; TARGET_PICKS = []; DELUSION_PICK = null;
      render();
      return;
    }
    if (kind === 'daobao' || kind === 'ruotuo') {
      targeting = (targeting === cardId) ? null : cardId;
      MULTI_PICK = false; TARGET_PICKS = [];
      render();
      return;
    }
    if (kind === 'ji' && isOyasumi() && m && !m.firstJiUsed) {
      targeting = (targeting === cardId) ? null : cardId;
      MULTI_PICK = !!targeting;
      TARGET_PICKS = [];
      render();
      return;
    }
    if (kind === 'ji' && S.jiPlayed >= jiLimitMe()) { toast('本回合的【鸡】用完了'); return; }
    if (kind === 'mi') {
      if (isFlexMe()) {
        if (S.jiPlayed >= jiLimitMe()) { toast('本回合的【鸡】用完了'); return; }
      } else { toast('【米】只能用来规避伤害'); return; }
    }
    MULTI_PICK = false;
    TARGET_PICKS = [];
    targeting = (targeting === cardId) ? null : cardId;
    render();
  }

  function confirmCardPreview() {
    var id = PREVIEW_CARD_ID;
    if (!id) return;
    var card = S.hand.filter(function (c) { return c.id === id; })[0];
    if (!card) { closeSheet(); return; }
    closeSheet();
    beginPlayCard(id, card.kind);
  }

  function openEquipSheet(cardId) {
    if (!S || !canPlayNow()) return;
    var card = null;
    for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === cardId) card = S.hand[i];
    if (!card) return;
    var type = EQUIP_TYPE[card.kind];
    if (!type) return;
    EQUIP_OPEN = true;
    EQUIP_CARD_ID = cardId;
    var meta = EQUIP_META[type] || { glyph: '✦', name: '装备' };
    var m = me();
    var old = m && m.equipment ? m.equipment[type] : null;
    var art = cardArtOf(card.kind);
    openSheet('<h2>装 备</h2><div class="sub2">' + meta.glyph + ' ' + meta.name + '栏 · 装备后不可卸下</div><div class="divider"></div>' +
      '<div class="equip-preview"' + (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
      '<span class="equip-preview-name">' + E.NAME[card.kind] + '</span></div>' +
      '<div class="equip-effect">' + esc(E.DESC[card.kind] || SHORT[card.kind]) + '</div>' +
      (old ? '<div class="equip-warning">当前已装备【' + E.NAME[old.kind] + '】。装备后将替换旧牌，旧牌直接进入弃牌堆。</div>'
        : '<div class="equip-empty-note">此装备栏为空，装备后效果立即生效。</div>') +
      '<button class="close discard-confirm" data-act="equipConfirm">装备【' + E.NAME[card.kind] + '】</button>' +
      '<button class="close ghost2" data-act="equipCancel">返回</button>');
  }

  function openEquipmentDetail(pi) {
    if (!S) return;
    var p = S.players[pi];
    if (!p) return;
    var rows = ['weapon', 'support', 'special'].map(function (type) {
      var meta = EQUIP_META[type];
      var card = p.equipment ? p.equipment[type] : null;
      if (!card) {
        return '<div class="eq-detail-row empty"><div class="eq-detail-type">' + meta.glyph + '<em>' + meta.name + '</em></div>' +
          '<div class="eq-detail-blank">未装备</div></div>';
      }
      var art = cardArtOf(card.kind);
      var extra = '';
      if (card.kind === 'penguin' && p.penguinCd > 0) {
        extra = '<em class="eq-cd">冷却中 · 还需 ' + p.penguinCd + ' 个自己回合</em>';
      } else if (card.kind === 'grass') {
        extra = '<em class="eq-cd">累计伤害 ' + (p.grassDamage || 0) + ' / 5</em>';
      }
      return '<div class="eq-detail-row"><div class="eq-detail-type">' + meta.glyph + '<em>' + meta.name + '</em></div>' +
        '<div class="eq-detail-card"' + (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
        '<span class="eq-detail-name">' + E.NAME[card.kind] + '</span></div>' +
        '<div class="eq-detail-info"><b>' + E.NAME[card.kind] + '</b><span>' + esc(E.DESC[card.kind] || SHORT[card.kind]) + '</span>' + extra + '</div></div>';
    }).join('');
    openSheet('<h2>' + esc(p.name) + ' 的装备</h2>' +
      '<div class="sub2">' + E.CHARS[p.charKey].name + ' · 三件装备栏</div><div class="divider"></div>' +
      '<div class="eq-detail-list">' + rows + '</div>' +
      '<button class="close" data-act="close">关闭</button>');
    EL.sheet.classList.add('equip-detail-sheet');
  }

  function skillCardBtn(card, attr, value) {
    var art = cardArtOf(card.kind);
    return '<button class="dcard' + (art ? ' artdcard' : '') + ' k-' + card.kind + '" ' + attr + '="' + esc(value) + '"' +
      (art ? ' style="background-image:url(' + art + ')"' : '') + ' title="' + E.NAME[card.kind] + '">' +
      '<span class="dc-rank">' + (art ? CARD_SHORT[card.kind] : E.NAME[card.kind]) + '</span>' +
      '<span class="dc-glyph">' + GLYPH[card.kind] + '</span>' +
      '<span class="dc-name">' + E.NAME[card.kind] + '</span>' +
      '<span class="dc-desc">' + SHORT[card.kind] + '</span></button>';
  }

  function openCharActions() {
    if (!S || !canPlayNow() || actionLock) return;
    if (isShudi()) openSafeSheet();
    else if (isXiaoxuan()) openXiaoxuanSheet(false);
    else if (isHajime()) openHajimeSheet();
  }

  function openHajimeSheet() {
    if (!S || !isHajime() || !canPlayNow()) return;
    HAJIME_OWN = [];
    HAJIME_TARGET = null;
    renderHajimeSheet();
  }

  function renderHajimeSheet() {
    var cards = S.hand.map(function (c) {
      var art = cardArtOf(c.kind);
      var on = HAJIME_OWN.indexOf(c.id) >= 0;
      return '<button class="dcard hajime-card' + (on ? ' sel' : '') + (art ? ' artdcard' : '') + ' k-' + c.kind + '" data-hajime-own="' + c.id + '"' +
        (art ? ' style="background-image:url(' + art + ')"' : '') + '>' +
        '<span class="dc-rank">' + (art ? CARD_SHORT[c.kind] : E.NAME[c.kind]) + '</span>' +
        '<span class="dc-glyph">' + GLYPH[c.kind] + '</span><span class="dc-name">' + E.NAME[c.kind] + '</span></button>';
    }).join('');
    var targets = S.players.map(function (p, idx) {
      if (!p.alive || idx === YOU) return '';
      return '<button class="pick-player-btn' + (HAJIME_TARGET === idx ? ' sel' : '') + '" data-hajime-target="' + idx + '">' +
        esc(p.name) + '<span>' + E.CHARS[p.charKey].name + '</span></button>';
    }).join('');
    openSheet('<h2>自 由 人</h2><div class="sub2">选择自己 2 张手牌，再选择交换对象</div><div class="divider"></div>' +
      '<div class="section-label">自己的手牌 · 已选 ' + HAJIME_OWN.length + '/2</div>' +
      '<div class="hajime-grid">' + cards + '</div>' +
      '<div class="section-label">交换对象 · 对方随机 2 张</div>' +
      '<div class="hajime-targets">' + targets + '</div>' +
      '<button class="close discard-confirm" data-act="hajimeConfirm"' + (HAJIME_OWN.length === 2 && HAJIME_TARGET != null ? '' : ' disabled') + '>确认交换</button>' +
      '<button class="close ghost2" data-act="close">取消</button>');
  }

  function openSafeSheet() {
    if (!S || !isShudi() || !canPlayNow()) return;
    SAFE_OPEN = true;
    var safe = S.safe || [];
    var handCards = S.hand.map(function (c) { return skillCardBtn(c, 'data-safe-in', c.id); }).join('');
    var safeCards = safe.map(function (c) { return skillCardBtn(c, 'data-safe-out', c.id); }).join('');
    var empty = '';
    for (var i = safe.length; i < 2; i++) empty += '<div class="safe-slot">空位</div>';
    openSheet('<h2>保 险 箱</h2>' +
      '<div class="sub2">屯屯屯 · 鼠天帝的专属保险箱</div><div class="divider"></div>' +
      '<div class="safe-summary">保险箱 <b>' + safe.length + '/2</b> · 保险箱中的牌不计手牌上限，也不会被其他牌的效果影响。</div>' +
      '<div class="section-label">保险箱 · 点击取出</div>' +
      '<div class="safe-grid">' + safeCards + empty + '</div>' +
      '<div class="section-label">手牌 · 点击存入</div>' +
      '<div class="safe-grid">' + handCards + '</div>' +
      '<button class="close ghost2" data-act="close">关闭</button>' +
      '<div class="char-note">存入或取出后，需要重新打开保险箱继续整理。</div>');
  }

  function openXiaoxuanSheet(showCopy) {
    if (!S || !isXiaoxuan() || !canPlayNow()) return;
    ACT_OPEN = !showCopy;
    COPY_OPEN = !!showCopy;
    var m = me();
    if (showCopy) {
      var cards = S.hand.map(function (c) { return skillCardBtn(c, 'data-copy-id', c.id); }).join('');
      openSheet('<h2>技 术 性 人 才</h2>' +
        '<div class="sub2">选择 1 张手牌复制</div><div class="divider"></div>' +
        '<div class="copy-grid">' + cards + '</div>' +
        '<button class="close ghost2" data-act="xiaoxuanBack">返回</button>');
      return;
    }
    var copyDisabled = !!m.copiedThisTurn;
    var coinDisabled = !!m.coinUsedThisTurn || m.hp >= m.maxHp;
    openSheet('<h2>小 轩</h2><div class="sub2">技术性人才 · 点根蚊香</div><div class="divider"></div>' +
      '<div class="char-action-grid">' +
      '<button class="char-action-btn" data-act="xiaoxuanCopyOpen"' + (copyDisabled ? ' disabled' : '') + '>' +
      '<b>技术性人才</b><br>复制 1 张手牌，复制品进入手牌' + (copyDisabled ? '（本回合已使用）' : '') + '</button>' +
      '<button class="char-action-btn" data-act="xiaoxuanCoin"' + (coinDisabled ? ' disabled' : '') + '>' +
      '<b>点根蚊香</b><br>抛出硬币：正面回 1 血，反面无事' +
      (m.coinUsedThisTurn ? '（本回合已使用）' : (m.hp >= m.maxHp ? '（生命已满）' : '')) + '</button>' +
      '</div><button class="close ghost2" data-act="close">关闭</button>' +
      '<div class="char-note">每回合各可用一次；复制和抛硬币都不会结束回合。</div>');
  }

  function openMulliganSheet() {
    if (!S || !S.pending || S.pending.type !== 'mulligan' || S.pending.decider !== YOU) return;
    var ids = (me() && me().drawnThisTurn) || [];
    var cards = S.hand.filter(function (c) { return ids.indexOf(c.id) >= 0; });
    if (!cards.length) { send({ type: 'action', action: { type: 'mulliganSkip' } }); return; }
    MULLIGAN_OPEN = true;
    MULLIGAN_SELECTED = [];
    var html = cards.map(function (card) {
      var art = cardArtOf(card.kind);
      return '<button class="dcard mcard k-' + card.kind + (art ? ' artdcard' : '') + '" data-mulligan-id="' + esc(card.id) + '"' +
        (art ? ' style="background-image:url(' + art + ')"' : '') + ' title="' + E.NAME[card.kind] + '">' +
        '<span class="dc-rank">' + (art ? CARD_SHORT[card.kind] : E.NAME[card.kind]) + '</span>' +
        '<span class="dc-glyph">' + GLYPH[card.kind] + '</span>' +
        '<span class="dc-name">' + E.NAME[card.kind] + '</span>' +
        '<span class="dc-desc">' + (SHORT[card.kind] || '') + '</span>' +
        '<span class="dc-check">✓</span></button>';
    }).join('');
    openSheet('<h2>尼 可 莱 恩</h2><div class="sub2">重摸本回合摸到的牌</div><div class="divider"></div>' +
      '<div class="discard-summary">本回合摸到 <b>' + cards.length + '</b> 张 · 可选择任意数量弃掉并重摸</div>' +
      '<div class="discard-grid">' + html + '</div>' +
      '<div class="discard-count" id="mulliganCount">已选择 0 张 · 再摸 0 张</div>' +
      '<button class="close discard-confirm" data-act="mulliganConfirm">弃掉并重摸</button>' +
      '<button class="close ghost2" data-act="mulliganSkip">不换，直接开始</button>' +
      '<div class="discard-note">重摸的牌来自牌堆；只能弃置本回合刚摸到的牌。</div>');
  }

  function toggleMulligan(id) {
    var i = MULLIGAN_SELECTED.indexOf(id);
    if (i >= 0) MULLIGAN_SELECTED.splice(i, 1);
    else MULLIGAN_SELECTED.push(id);
    var el = document.querySelector('[data-mulligan-id="' + id + '"]');
    if (el) el.classList.toggle('on', MULLIGAN_SELECTED.indexOf(id) >= 0);
    var cnt = document.getElementById('mulliganCount');
    if (cnt) cnt.innerHTML = '已选择 ' + MULLIGAN_SELECTED.length + ' 张 · 再摸 ' + MULLIGAN_SELECTED.length + ' 张';
  }

  function confirmMulligan(skip) {
    if (!S || !S.pending || S.pending.type !== 'mulligan') return;
    actionLock = true;
    var action = skip ? { type: 'mulliganSkip' } : { type: 'mulligan', discardIds: MULLIGAN_SELECTED.slice() };
    if (send({ type: 'action', action: action })) closeSheet();
    else actionLock = false;
  }

  function openDiscardSheet() {
    if (!S || !canPlayNow()) return;
    var over = S.hand.length - S.handLimit;
    if (over <= 0) return;
    DISCARD_OPEN = true;
    DISCARD_NEED = over;
    DISCARD_SELECTED = [];
    var cards = S.hand.map(function (card) {
      var art = cardArtOf(card.kind);
      return '<button class="dcard k-' + card.kind + (art ? ' artdcard' : '') + '" data-discard-id="' + esc(card.id) + '"' +
        (art ? ' style="background-image:url(' + art + ')"' : '') + ' title="' + E.NAME[card.kind] + '">' +
        '<span class="dc-rank">' + (art ? CARD_SHORT[card.kind] : E.NAME[card.kind]) + '</span>' +
        '<span class="dc-glyph">' + GLYPH[card.kind] + '</span>' +
        '<span class="dc-name">' + E.NAME[card.kind] + '</span>' +
        '<span class="dc-desc">' + (card.kind === 'mi' && isFlexMe() ? '可当鸡' : SHORT[card.kind]) + '</span>' +
        '<span class="dc-check">✓</span></button>';
    }).join('');
    openSheet('<h2>手 牌 上 限</h2>' +
      '<div class="sub2">回合结束时需要把多余的手牌弃掉</div><div class="divider"></div>' +
      '<div class="discard-summary">手牌 <b>' + S.hand.length + '</b> 张 · 上限 <b>' + S.handLimit + '</b> 张 · ' +
      '请选择 <b>' + over + '</b> 张弃掉</div>' +
      '<div class="discard-grid">' + cards + '</div>' +
      '<div class="discard-count" id="discardCount">已选择 0 / ' + over + ' 张</div>' +
      '<button class="close discard-confirm" id="btnDiscardConfirm" data-act="discardConfirm" disabled>弃牌并结束回合</button>' +
      '<button class="close ghost2" data-act="discardCancel">返回出牌</button>' +
      '<div class="discard-note">如果超时，服务器会随机弃掉多余手牌。</div>');
  }

  function toggleDiscardCard(id) {
    var i = DISCARD_SELECTED.indexOf(id);
    if (i >= 0) DISCARD_SELECTED.splice(i, 1);
    else {
      if (DISCARD_SELECTED.length >= DISCARD_NEED) {
        toast('已经选够 ' + DISCARD_NEED + ' 张，先取消一张再换');
        return;
      }
      DISCARD_SELECTED.push(id);
    }
    var card = document.querySelector('.dcard[data-discard-id="' + id + '"]');
    if (card) card.classList.toggle('on', DISCARD_SELECTED.indexOf(id) >= 0);
    var count = $('discardCount');
    if (count) count.textContent = '已选择 ' + DISCARD_SELECTED.length + ' / ' + DISCARD_NEED + ' 张';
    var confirm = $('btnDiscardConfirm');
    if (confirm) confirm.disabled = DISCARD_SELECTED.length !== DISCARD_NEED;
  }

  function confirmDiscard() {
    if (!DISCARD_OPEN || DISCARD_SELECTED.length !== DISCARD_NEED || !canPlayNow()) return;
    actionLock = true;
    var ok = send({ type: 'action', action: { type: 'endTurn', discardIds: DISCARD_SELECTED.slice() } });
    if (ok) {
      EL.btnEnd.disabled = true;
      closeSheet();
    } else {
      actionLock = false;
    }
  }

  function openStealSheet() {
    if (!S || !S.pending || S.pending.type !== 'daobaoPick' || S.pending.decider !== YOU) return;
    var pd = S.pending;
    var total = pd.handSize || S.players[pd.to].handCount;
    var need = Math.min(pd.count || 2, total);
    STEAL_OPEN = true;
    STEAL_NEED = need;
    STEAL_TOTAL = total;
    STEAL_SELECTED = [];
    var backs = '';
    for (var i = 0; i < total; i++) {
      backs += '<button class="steal-card" data-steal-index="' + i + '" title="第 ' + (i + 1) + ' 张手牌">' +
        '<span class="steal-q">?</span><span class="steal-n">' + (i + 1) + '</span></button>';
    }
    openSheet('<h2>盗 宝 鼬</h2>' +
      '<div class="sub2">盲选 · 看不到目标手牌内容</div><div class="divider"></div>' +
      '<div class="steal-summary"><b>' + esc(playerLabel(pd.to)) + '</b> 手牌 <b>' + total + '</b> 张，选 <b>' + need + '</b> 张抽走</div>' +
      '<div class="steal-grid">' + backs + '</div>' +
      '<div class="discard-count" id="stealCount">已选择 0 / ' + need + ' 张</div>' +
      '<button class="close discard-confirm" id="btnStealConfirm" data-act="stealConfirm" disabled>抽走这些手牌</button>' +
      '<button class="close ghost2" data-act="stealCancel">返回</button>' +
      '<div class="discard-note">位置由你选择，但看不到牌面；超时系统会随机抽两张。</div>');
  }

  function toggleStealCard(idx) {
    var i = STEAL_SELECTED.indexOf(idx);
    if (i >= 0) STEAL_SELECTED.splice(i, 1);
    else {
      if (STEAL_SELECTED.length >= STEAL_NEED) {
        toast('已经选够 ' + STEAL_NEED + ' 张，先取消一张再换');
        return;
      }
      STEAL_SELECTED.push(idx);
    }
    var card = document.querySelector('.steal-card[data-steal-index="' + idx + '"]');
    if (card) card.classList.toggle('on', STEAL_SELECTED.indexOf(idx) >= 0);
    var count = $('stealCount');
    if (count) count.textContent = '已选择 ' + STEAL_SELECTED.length + ' / ' + STEAL_NEED + ' 张';
    var confirm = $('btnStealConfirm');
    if (confirm) confirm.disabled = STEAL_SELECTED.length !== STEAL_NEED;
  }

  function confirmSteal() {
    if (!STEAL_OPEN || STEAL_SELECTED.length !== STEAL_NEED) return;
    actionLock = true;
    var ok = send({ type: 'action', action: { type: 'pickSteal', indices: STEAL_SELECTED.slice() } });
    if (ok) closeSheet();
    else actionLock = false;
  }

  function randomSteal() {
    if (!S || !S.pending || S.pending.type !== 'daobaoPick' || S.pending.decider !== YOU) return;
    var total = S.pending.handSize || S.players[S.pending.to].handCount;
    var need = Math.min(S.pending.count || 2, total);
    var pool = [];
    for (var i = 0; i < total; i++) pool.push(i);
    for (var j = pool.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = pool[j]; pool[j] = pool[k]; pool[k] = t;
    }
    actionLock = true;
    var ok = send({ type: 'action', action: { type: 'pickSteal', indices: pool.slice(0, need) } });
    if (!ok) actionLock = false;
  }

  function openDreamSheet() {
    if (!S || !canPlayNow() || !isZhuangzi()) return;
    DREAM_OPEN = true;
    DREAM_MIN = Math.max(0, S.hand.length - S.handLimit);
    DREAM_SELECTED = [];
    var cards = S.hand.map(function (card) {
      var art = cardArtOf(card.kind);
      return '<button class="dcard' + (art ? ' artdcard' : '') + ' k-' + card.kind + '" data-dream-id="' + esc(card.id) + '"' +
        (art ? ' style="background-image:url(' + art + ')"' : '') + ' title="' + E.NAME[card.kind] + '">' +
        '<span class="dc-rank">' + (art ? CARD_SHORT[card.kind] : E.NAME[card.kind]) + '</span>' +
        '<span class="dc-glyph">' + GLYPH[card.kind] + '</span>' +
        '<span class="dc-name">' + E.NAME[card.kind] + '</span>' +
        '<span class="dc-desc">' + (card.kind === 'mi' ? '可弃' : SHORT[card.kind]) + '</span>' +
        '<span class="dc-check">✓</span></button>';
    }).join('');
    openSheet('<h2>梦 蝶</h2>' +
      '<div class="sub2">庄周 · 弃得越多，下回合摸得越多</div><div class="divider"></div>' +
      '<div class="discard-summary">手牌 <b>' + S.hand.length + '</b> 张 · 上限 <b>' + S.handLimit + '</b> 张' +
      (DREAM_MIN ? ' · 至少弃 <b>' + DREAM_MIN + '</b> 张' : ' · 可以不弃牌') + '</div>' +
      '<div class="discard-grid">' + cards + '</div>' +
      '<div class="discard-count" id="dreamCount">已选择 0 张</div>' +
      '<div class="dream-preview" id="dreamPreview">不发动梦蝶，下回合正常摸牌。</div>' +
      '<button class="close discard-confirm" id="btnDreamConfirm" data-act="dreamConfirm">结束回合</button>' +
      '<button class="close ghost2" data-act="dreamCancel">返回出牌</button>' +
      '<div class="discard-note">弃掉的牌都会计入梦蝶，不会另算手牌上限；超时则按普通规则自动弃牌。</div>');
    updateDreamUI();
  }

  function updateDreamUI() {
    if (!DREAM_OPEN || !S) return;
    var n = DREAM_SELECTED.length;
    var remain = S.hand.length - n;
    var count = $('dreamCount');
    if (count) count.textContent = '已选择 ' + n + ' 张 · 弃后手牌 ' + remain + ' 张';
    var preview = $('dreamPreview');
    if (preview) {
      if (n < DREAM_MIN) preview.textContent = '还需要再弃 ' + (DREAM_MIN - n) + ' 张才能回到手牌上限。';
      else if (n === 0) preview.textContent = '不发动梦蝶，下回合正常摸牌。';
      else preview.textContent = '梦蝶：下回合额外摸 ' + (n + 1) + ' 张（弃 ' + n + ' 张 + 1）。';
    }
    var confirm = $('btnDreamConfirm');
    if (confirm) {
      confirm.disabled = n < DREAM_MIN || !canPlayNow();
      confirm.textContent = n > 0 ? '梦蝶 · 结束回合' : '结束回合';
    }
  }

  function toggleDreamCard(id) {
    if (!DREAM_OPEN) return;
    var i = DREAM_SELECTED.indexOf(id);
    if (i >= 0) DREAM_SELECTED.splice(i, 1);
    else DREAM_SELECTED.push(id);
    var card = document.querySelector('.dcard[data-dream-id="' + id + '"]');
    if (card) card.classList.toggle('on', DREAM_SELECTED.indexOf(id) >= 0);
    updateDreamUI();
  }

  function confirmDream() {
    if (!DREAM_OPEN || DREAM_SELECTED.length < DREAM_MIN || !canPlayNow()) return;
    actionLock = true;
    var action = { type: 'endTurn' };
    if (DREAM_SELECTED.length) action.dreamDiscardIds = DREAM_SELECTED.slice();
    var ok = send({ type: 'action', action: action });
    if (ok) {
      EL.btnEnd.disabled = true;
      closeSheet();
    } else actionLock = false;
  }

  function showLog() {
    if (!S) { toast('还没有牌局战报'); return; }
    openSheet('<h2>战 报</h2><div class="divider"></div>' +
      '<div style="font-size:11.5px;line-height:1.75;color:#5c4d36">' +
      S.log.slice(-80).map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('') +
      '</div><button class="close" data-act="close">关闭</button>');
  }

  function toggleReady() {
    var mine = myRoomPlayer();
    if (!mine || !NET.room || NET.room.phase !== 'lobby') return;
    send({ type: 'ready', ready: !mine.ready });
  }

  /* =========================================================================
     事件绑定
     ========================================================================= */
  function bindEvents() {
    EL.btnCreate.addEventListener('click', startCreate);
    EL.btnJoin.addEventListener('click', startJoin);
    EL.playerName.addEventListener('change', function () { storeSet(STORE_NAME, this.value.trim()); });
    EL.joinCode.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') startJoin(); });
    EL.playerName.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') EL.joinCode.focus(); });

    EL.homeChars.addEventListener('click', function (ev) {
      var info = ev.target.closest('[data-char-info]');
      if (info) {
        openCharDetail(info.dataset.charInfo);
        return;
      }
      var el = ev.target.closest('[data-home-char]');
      if (!el) return;
      PREF_CHAR = el.dataset.homeChar;
      storeSet(STORE_CHAR, PREF_CHAR);
      setBoardArt(PREF_CHAR);
      buildHomeChars();
    });

    EL.lobbyChars.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-room-char]');
      if (!el || !NET.room || NET.room.phase !== 'lobby') return;
      send({ type: 'char', charKey: el.dataset.roomChar });
    });

    EL.lobbyPlayers.addEventListener('click', function (ev) {
      var kick = ev.target.closest('[data-remove-bot]');
      if (kick) {
        ev.stopPropagation();
        send({ type: 'removeBot', id: kick.dataset.removeBot });
        return;
      }
      var row = ev.target.closest('[data-open-player]');
      if (row) openPlayerDetail(row.dataset.openPlayer);
    });

    EL.btnReady.addEventListener('click', toggleReady);
    EL.btnStart.addEventListener('click', function () { send({ type: 'start' }); });
    EL.modeBattle.addEventListener('click', function () { if (!EL.modeBattle.disabled) send({ type: 'setMode', mode: 'battle' }); });
    EL.modeFirezone.addEventListener('click', function () { if (!EL.modeFirezone.disabled) send({ type: 'setMode', mode: 'firezone' }); });
    EL.btnAddBot.addEventListener('click', function () { send({ type: 'addBot' }); });
    EL.btnRoomRoster.addEventListener('click', showRoster);
    EL.btnCharLibrary.addEventListener('click', showCharLibrary);
    EL.btnMySkills.addEventListener('click', function () { if (NET.you) openPlayerDetail(NET.you); });
    EL.btnCharAct.addEventListener('click', openCharActions);
    EL.myequip.addEventListener('click', function () { if (S) openEquipmentDetail(YOU); });
    EL.myportrait.addEventListener('click', function () {
      if (targeting) return;
      if (NET.you) openPlayerDetail(NET.you);
    });
    $('btnLeave').addEventListener('click', function () {
      if (NET.room && NET.room.phase !== 'lobby') {
        if (!window.confirm('牌局中离开，座位会保留到本局结束。确定离开？')) return;
      }
      leaveCurrent();
    });

    $('btnCopyCode').addEventListener('click', function () { if (NET.code) copyText(NET.code); });
    $('btnCopyLink').addEventListener('click', function () { if (NET.code) copyText(inviteLink()); });
    if (EL.btnCopyUrl) EL.btnCopyUrl.addEventListener('click', function () { copyText(currentSharePage()); });
    if (EL.btnCycleUrl) EL.btnCycleUrl.addEventListener('click', function () {
      if (NET.shareUrls.length < 2) return;
      NET.shareIndex = (NET.shareIndex + 1) % NET.shareUrls.length;
      updateRoomShare();
      toast('已切换联机地址');
    });
    EL.btnLobbySend.addEventListener('click', function () {
      var text = String(EL.lobbyChatInput.value || '').trim();
      if (!text) return;
      if (send({ type: 'chat', text: text })) EL.lobbyChatInput.value = '';
    });
    EL.lobbyChatInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var text = String(this.value || '').trim();
        if (text && send({ type: 'chat', text: text })) this.value = '';
      }
    });

    EL.btnRoom.addEventListener('click', openRoomSheet);
    EL.btnRole.addEventListener('click', function () {
      if (NET.room) showRoster();
      else showCharLibrary();
    });
    $('btnRules').addEventListener('click', showRules);
    $('btnRulesHome').addEventListener('click', showRules);
    EL.btnLog.addEventListener('click', showLog);

    EL.hand.addEventListener('click', function (ev) {
      var el = ev.target.closest('.card');
      if (!el || !S || S.over) return;
      if (!NET.connected) { toast('连接已断开，正在重连'); return; }
      if (!canPlayNow()) { toast('现在不能出牌'); return; }
      if (actionLock) return;
      var id = el.dataset.card, kind = el.dataset.kind;
      var card = S.hand.filter(function (x) { return x.id === id; })[0];
      if (!card) return;

      if (EQUIP_TYPE[kind]) { openEquipSheet(id); return; }
      openCardPreview(id);
    });

    EL.seats.addEventListener('click', function (ev) {
      var eqEl = ev.target.closest('.seateq');
      if (eqEl && !DELUSION_PICK) {
        if (!S || actionLock) return;
        openEquipmentDetail(+eqEl.dataset.openEquipment);
        return;
      }
      var el = ev.target.closest('.seat');
      if (!el || !S || actionLock) return;
      var t = +el.dataset.target;
      if (!S.players[t] || !S.players[t].alive) return;
      if (WUXIANG_PICK) {
        if (t === YOU) { toast('无想的一刀不能指定自己'); return; }
        var wi = WUXIANG_PICK.picks.indexOf(t);
        if (wi >= 0) WUXIANG_PICK.picks.splice(wi, 1);
        else {
          if (WUXIANG_PICK.picks.length >= 2) { toast('无想的一刀最多指定两名目标'); return; }
          WUXIANG_PICK.picks.push(t);
        }
        render();
        return;
      }
      if (DELUSION_PICK) {
        if (DELUSION_PICK.stage === 0) {
          DELUSION_PICK.attacker = t;
          DELUSION_PICK.stage = 1;
          render();
          return;
        }
        if (t === DELUSION_PICK.attacker) { toast('被攻击者不能和出鸡者是同一人'); return; }
        actionLock = true;
        var delusionTargets = [DELUSION_PICK.attacker, t];
        var delusionCard = DELUSION_PICK.cardId;
        DELUSION_PICK = null;
        targeting = null;
        if (send({ type: 'action', action: { type: 'play', cardId: delusionCard, targets: delusionTargets } })) {
          EL.btnEnd.disabled = true;
          render();
        } else {
          actionLock = false;
          render();
        }
        return;
      }
      if (!targeting) {
        openPlayerDetail(el.dataset.openPlayer);
        return;
      }
      if (MULTI_PICK) {
        if (t === YOU) { toast('不能选择自己'); return; }
        if (!jiReachableMe(t)) { toast('没有武器时，【鸡】只能对相邻玩家使用'); return; }
        var pi = TARGET_PICKS.indexOf(t);
        if (pi >= 0) TARGET_PICKS.splice(pi, 1);
        else {
          if (TARGET_PICKS.length >= 2) { toast('第一张【鸡】最多指定两名目标'); return; }
          TARGET_PICKS.push(t);
        }
        render();
        return;
      }
      var cardId = targeting;
      var targetCard = S.hand.filter(function (c) { return c.id === cardId; })[0];
      var targetKind = targetCard ? targetCard.kind : null;
      var asJi = targetKind === 'mi' && isFlexMe();
      if ((targetKind === 'ji' || asJi) && !jiReachableMe(t)) {
        toast('没有武器时，【鸡】只能对相邻玩家使用');
        return;
      }
      targeting = null;
      actionLock = true;
      render();
      if (!send({ type: 'action', action: { type: 'play', cardId: cardId, target: t } })) {
        actionLock = false;
        render();
      }
    });

    EL.actionbar.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var act = b.dataset.act;
      if (act === 'cancel') { targeting = null; MULTI_PICK = false; TARGET_PICKS = []; render(); return; }
      if (act === 'delusionCancel') { DELUSION_PICK = null; targeting = null; render(); return; }
      if (act === 'wuxiangCancel') { WUXIANG_PICK = null; targeting = null; render(); return; }
      if (act === 'wuxiangConfirm') {
        if (!WUXIANG_PICK || !WUXIANG_PICK.picks.length) return;
        actionLock = true;
        var wCard = WUXIANG_PICK.cardId;
        var wTargets = WUXIANG_PICK.picks.slice();
        WUXIANG_PICK = null;
        targeting = null;
        if (send({ type: 'action', action: { type: 'play', cardId: wCard, targets: wTargets } })) {
          EL.btnEnd.disabled = true;
          render();
        } else {
          actionLock = false;
          render();
        }
        return;
      }
      if (act === 'targetSelf') {
        if (!targeting) return;
        var selfCard = S.hand.filter(function (c) { return c.id === targeting; })[0];
        if (!selfCard || (selfCard.kind !== 'aranara' && selfCard.kind !== 'vision')) return;
        actionLock = true;
        var selfId = targeting;
        targeting = null;
        if (send({ type: 'action', action: { type: 'play', cardId: selfId, target: YOU } })) {
          EL.btnEnd.disabled = true;
          render();
        } else {
          actionLock = false;
          render();
        }
        return;
      }
      if (act === 'delusionSelf') {
        if (!DELUSION_PICK) return;
        if (DELUSION_PICK.stage === 0) {
          DELUSION_PICK.attacker = YOU;
          DELUSION_PICK.stage = 1;
          render();
          return;
        }
        if (DELUSION_PICK.attacker === YOU) { toast('被攻击者不能和出鸡者是同一人'); return; }
        actionLock = true;
        var dSelfCard = DELUSION_PICK.cardId;
        var dSelfTargets = [DELUSION_PICK.attacker, YOU];
        DELUSION_PICK = null;
        targeting = null;
        if (send({ type: 'action', action: { type: 'play', cardId: dSelfCard, targets: dSelfTargets } })) {
          EL.btnEnd.disabled = true;
          render();
        } else actionLock = false;
        return;
      }
      if (act === 'multiConfirm') {
        if (!MULTI_PICK || !TARGET_PICKS.length || !targeting) return;
        actionLock = true;
        var ok = send({ type: 'action', action: { type: 'play', cardId: targeting, targets: TARGET_PICKS.slice() } });
        if (ok) {
          targeting = null; MULTI_PICK = false; TARGET_PICKS = [];
          EL.btnEnd.disabled = true;
        } else actionLock = false;
        return;
      }
      if (act === 'stealOpen') { openStealSheet(); return; }
      if (act === 'stealRandom') { randomSteal(); return; }
      if (act === 'rollDice') { requestDiceRoll(); return; }
      if (act === 'identityPick') {
        actionLock = true;
        if (!send({ type: 'action', action: { type: 'identityPick', index: +b.dataset.index } })) actionLock = false;
        return;
      }
      if (act === 'milkDragonPick' || act === 'tangxiaoPick') {
        actionLock = true;
        if (!send({ type: 'action', action: { type: act, target: +b.dataset.target } })) actionLock = false;
        return;
      }
      if (act === 'contractYes' || act === 'contractNo') {
        actionLock = true;
        if (!send({ type: 'action', action: { type: 'contract', use: act === 'contractYes' } })) actionLock = false;
        return;
      }
      if (act === 'visionPick') {
        actionLock = true;
        if (!send({ type: 'action', action: { type: 'visionPick', slot: b.dataset.slot } })) actionLock = false;
        return;
      }
      if (actionLock) return;
      if (act === 'respond1' || act === 'respond0') {
        actionLock = true;
        if (!send({ type: 'action', action: { type: 'respond', use: act === 'respond1' } })) actionLock = false;
      }
    });

    EL.btnEnd.addEventListener('click', function () {
      if (!canPlayNow() || actionLock) return;
      if (isZhuangzi()) { openDreamSheet(); return; }
      if (S.hand.length > S.handLimit) { openDiscardSheet(); return; }
      actionLock = true;
      if (!send({ type: 'action', action: { type: 'endTurn' } })) actionLock = false;
    });

    EL.overlay.addEventListener('click', function (ev) {
      if (ev.target === EL.overlay) { closeSheet(); return; }
      var hajimeOwn = ev.target.closest('[data-hajime-own]');
      if (hajimeOwn) {
        var hid = hajimeOwn.dataset.hajimeOwn;
        var hi = HAJIME_OWN.indexOf(hid);
        if (hi >= 0) HAJIME_OWN.splice(hi, 1);
        else if (HAJIME_OWN.length < 2) HAJIME_OWN.push(hid);
        renderHajimeSheet();
        return;
      }
      var hajimeTarget = ev.target.closest('[data-hajime-target]');
      if (hajimeTarget) {
        HAJIME_TARGET = +hajimeTarget.dataset.hajimeTarget;
        renderHajimeSheet();
        return;
      }
      var mulliganCard = ev.target.closest('[data-mulligan-id]');
      if (mulliganCard) { toggleMulligan(mulliganCard.dataset.mulliganId); return; }
      var discardCard = ev.target.closest('[data-discard-id]');
      if (discardCard) { toggleDiscardCard(discardCard.dataset.discardId); return; }
      var dreamCard = ev.target.closest('[data-dream-id]');
      if (dreamCard) { toggleDreamCard(dreamCard.dataset.dreamId); return; }
      var safeIn = ev.target.closest('[data-safe-in]');
      if (safeIn) {
        actionLock = true;
        if (send({ type: 'action', action: { type: 'safeMove', cardId: safeIn.dataset.safeIn, toHand: false } })) closeSheet();
        else actionLock = false;
        return;
      }
      var safeOut = ev.target.closest('[data-safe-out]');
      if (safeOut) {
        actionLock = true;
        if (send({ type: 'action', action: { type: 'safeMove', cardId: safeOut.dataset.safeOut, toHand: true } })) closeSheet();
        else actionLock = false;
        return;
      }
      var copyCard = ev.target.closest('[data-copy-id]');
      if (copyCard) {
        actionLock = true;
        if (send({ type: 'action', action: { type: 'copyCard', cardId: copyCard.dataset.copyId } })) closeSheet();
        else actionLock = false;
        return;
      }
      var stealCard = ev.target.closest('[data-steal-index]');
      if (stealCard) { toggleStealCard(+stealCard.dataset.stealIndex); return; }
      var openPlayer = ev.target.closest('[data-open-player]');
      if (openPlayer) { openPlayerDetail(openPlayer.dataset.openPlayer); return; }
      var b = ev.target.closest('[data-act]');
      if (!b) return;
      var act = b.dataset.act;
      if (act === 'discardCancel') { closeSheet(); return; }
      if (act === 'discardConfirm') { confirmDiscard(); return; }
      if (act === 'mulliganConfirm') { confirmMulligan(false); return; }
      if (act === 'mulliganSkip') { confirmMulligan(true); return; }
      if (act === 'dreamCancel') { closeSheet(); return; }
      if (act === 'dreamConfirm') { confirmDream(); return; }
      if (act === 'stealCancel') { closeSheet(); return; }
      if (act === 'stealConfirm') { confirmSteal(); return; }
      if (act === 'xiaoxuanCopyOpen') { openXiaoxuanSheet(true); return; }
      if (act === 'xiaoxuanBack') { openXiaoxuanSheet(false); return; }
      if (act === 'xiaoxuanCoin') { openCoinPrompt(); return; }
      if (act === 'equipCancel') { closeSheet(); return; }
      if (act === 'cardConfirm') { confirmCardPreview(); return; }
      if (act === 'equipConfirm') {
        actionLock = true;
        if (send({ type: 'action', action: { type: 'equip', cardId: EQUIP_CARD_ID } })) closeSheet();
        else actionLock = false;
        return;
      }
      if (act === 'hajimeConfirm') {
        if (HAJIME_OWN.length !== 2 || HAJIME_TARGET == null) return;
        actionLock = true;
        if (send({ type: 'action', action: { type: 'hajimeSwap', ownIds: HAJIME_OWN.slice(), target: HAJIME_TARGET } })) closeSheet();
        else actionLock = false;
        return;
      }
      if (act === 'close') { closeSheet(); return; }
      if (act === 'room') { closeSheet(); openRoomSheet(); return; }
      if (act === 'library') { showCharLibrary(); return; }
      if (act === 'roster') { showRoster(); return; }
      if (act === 'pickchar') { pickCharacter(b.dataset.char); return; }
      if (act === 'copy') { if (NET.code) copyText(NET.code); return; }
      if (act === 'invite') { if (NET.code) copyText(inviteLink()); return; }
      if (act === 'sendchat') { sendSheetChat(); return; }
      if (act === 'rematch') { send({ type: 'rematch' }); return; }
      if (act === 'reload') { location.reload(); return; }
      if (act === 'leave') {
        if (NET.room && NET.room.phase === 'over') {
          if (!window.confirm('确定离开房间？')) return;
          leaveCurrent();
        } else {
          if (!window.confirm('牌局中离开，座位会保留到本局结束。确定离开？')) return;
          leaveCurrent();
        }
        return;
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (EL.overlay.classList.contains('show')) { closeSheet(); return; }
        if (targeting) { targeting = null; render(); }
        if (DELUSION_PICK) { DELUSION_PICK = null; render(); }
        if (WUXIANG_PICK) { WUXIANG_PICK = null; render(); }
      }
    });

    window.addEventListener('beforeunload', function () {
      if (NET.ws && NET.ws.readyState === 1) {
        try { NET.ws.send(JSON.stringify({ type: 'ping', t: Date.now() })); } catch (err) { /* ignore */ }
      }
    });
  }

  /* =========================================================================
     计时器 / 启动
     ========================================================================= */
  setInterval(function () {
    var el = $('turnClock');
    if (!el || !NET.deadlineAt || !S || S.over) return;
    var remain = Math.max(0, Math.ceil((NET.deadlineAt - Date.now()) / 1000));
    el.textContent = '⏳ ' + remain + ' 秒';
    el.classList.toggle('hot', remain <= 10);
  }, 500);

  function init() {
    E; // 确保引擎已加载
    var savedName = storeGet(STORE_NAME);
    var savedChar = storeGet(STORE_CHAR);
    if (savedChar && META[savedChar]) PREF_CHAR = savedChar;
    MY_CHAR = PREF_CHAR;
    EL.playerName.value = savedName || ('玩家' + (1000 + Math.floor(Math.random() * 9000)));
    buildHomeChars();
    setBoardArt(PREF_CHAR);

    var qp = new URLSearchParams(location.search);
    var inviteCode = (qp.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    if (inviteCode) {
      INVITE_CODE = inviteCode;
      EL.joinCode.value = inviteCode;
      setHomeStatus('输入昵称后点「加入」，即可进入房间 ' + inviteCode + '。', false);
    }

    bindEvents();
    showLobby(true);
    renderLobby();

    if (location.protocol === 'file:') {
      setHomeStatus('这是联机版，不能直接双击打开。请运行 node server.js，然后访问 http://localhost:8787。', true);
      EL.btnCreate.disabled = true;
      EL.btnJoin.disabled = true;
      return;
    }
    connect();
  }

  init();
})();

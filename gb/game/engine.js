/* 鸡三国杀 · 游戏引擎（纯逻辑，不依赖 DOM，可在 Node 中测试）
 *
 * 卡牌
 *   鸡   —— 对一名玩家造成 1 点伤害；对方可出【米】规避。
 *   米   —— 被【鸡】攻击时打出，规避伤害；被飞雷的两张鸡/【若陀鸡王】攻击时打出，少受 1 点。
 *   蛋   —— 自己回合主动打出回复 1 点；任何人（含自己）濒死时可打出救回 1 点。
 *   功能牌：
 *     天动万象 —— 其他所有玩家需打出【鸡】闪避，否则受到 2 点伤害。
 *     盗宝鼬   —— 盲抽一名玩家最多 2 张手牌加入自己手牌。
 *     无想的一刀 —— 指定除自己以外 1–2 名玩家，各受 1 点伤害。
 *     若陀鸡王 —— 对一名玩家造成 2 点伤害，每张【米】减 1 点。
 *
 * 人物（新增）
 *   普通 —— 4 血，无技能。
 *   塞   —— 5 血，手牌上限 4。
 *           技能一：每累计受到 3 点伤害，立刻摸 1 张牌（不受时机限制，可在别人回合触发）。
 *           技能二：每累计受到 4 次"造成生命损失"的攻击，获得 1 张【蛋】。
 *   乔子 —— 4 血。
 *           技能一：手里的【鸡】可当【米】用，【米】可当【鸡】用。
 *           技能二：摸牌阶段多摸 1 张；手牌上限 5（其他角色上限 = 体力上限）。
 *   庄周 —— 4 血，手牌上限 4。
 *           梦蝶：出牌回合结束时可弃任意张手牌，下次自己回合额外摸弃牌数+1张。
 *           濠梁之辩：自己回合开始点击六面骰子，1–3 额外摸 1 张，4–6 不额外摸。
 *   杨过 —— 4 血，手牌上限 4。
 *           独臂大侠：自己回合摸牌时若生命 ≤2，额外摸 2 张。
 *           黯然销魂掌：每回合【鸡】上限为 3 张；每主动打出 2 张【鸡】，获得 1 张【鸡】。
 *   红毛 —— 4 血，手牌上限 4。
 *           恶魔契约：自己回合摸牌前可扣 1 血获得 1 张鸡（生命>1）。
 *           准神：累计每 2 张造成伤害的鸡，摸 1 张牌。
 *   鼠天帝 —— 4 血，手牌上限 3。
 *           屯屯屯：保险箱最多 2 张，不计手牌上限、不受其他牌影响。
 *           低压高爆：每次扣血后可点击骰子，1–2 摸 1 张。
 *   喔鸭丝咪 —— 3 血，手牌上限 3。
 *           急停跳投：结束回合时若手中没有鸡，摸 2 张。
 *           and one：每回合第一张鸡可指定 1–2 名目标。
 *   小轩 —— 4 血，手牌上限 3。
 *           技术性人才：自己回合可复制 1 张手牌（每回合 1 次）。
 *           点根蚊香：自己回合可抛硬币，正面回 1 血（每回合 1 次）。
 *   喜多郁代 —— 4 血，手牌上限 4。
 *           归去来兮：累计每失去 3 张牌，获得 1 张牌。
 *           甜妹风：第一次生命归零时满血复活。
 *
 * 其他约定：开局摸 4 张；每回合最多 2 张【鸡】；牌堆空了洗弃牌堆。
 *          生命归零进入濒死，从濒死者开始按座位顺序问有【蛋】的人，无人救则出局；最后存活者胜。
 */
(function (global) {
  'use strict';

  var CONFIG = {
    handStart: 4,
    drawPerTurn: 2,
    jiPerTurn: 2,
    jiwangPerTurn: 1,
    deck: { ji: 22, mi: 15, dan: 9, tiandong: 2, daobao: 2, wuxiang: 1, ruotuo: 1, anemo: 2, kokomi: 1, delusion: 1, vision: 2, statue: 1, aranara: 1, moon: 1, mistsplitter: 1, zhongli: 1, dog: 1, six48: 1, thunder: 1, grass: 1, mai: 1, nicole: 1, penguin: 1, canggu: 1, zhongmo: 1, songlai: 1 }
  };

  var CHARS = {
    plain: {
      key: 'plain', name: '派蒙', hp: 4, handLimit: 4,
      skills: ['应急食品 · 无技能（但会一路吵你）']
    },
    sai: {
      key: 'sai', name: '纳西妲', hp: 5, handLimit: 4,
      skills: ['净善摄受 · 每累计受到 3 点伤害，立刻摸 1 张牌（任何时机都能触发）',
        '所闻遍计 · 每累计受到 4 次有效攻击（造成生命损失的牌），获得 1 张【蛋】']
    },
    qiaozi: {
      key: 'qiaozi', name: '宵宫', hp: 4, handLimit: 5,
      skills: ['焰硝庭火舞 · 手中的【鸡】可当【米】用，【米】可当【鸡】用',
        '琉金云间草 · 摸牌阶段多摸 1 张；手牌上限 5']
    },
    zhuangzi: {
      key: 'zhuangzi', name: '庄周', hp: 4, handLimit: 4,
      skills: ['梦蝶 · 出牌回合结束时，可弃置任意张手牌；下次轮到自己时额外摸「弃牌数+1」张',
        '濠梁之辩 · 自己回合开始时点击中央六面骰子：1–3 额外摸 1 张，4–6 不额外摸牌']
    },
    yangguo: {
      key: 'yangguo', name: '杨过', hp: 4, handLimit: 4,
      skills: ['独臂大侠 · 自己回合摸牌时若生命 ≤2，可以额外摸 2 张',
        '黯然销魂掌 · 每回合可打出的【鸡】上限为 3 张；每主动打出 2 张【鸡】，获得 1 张【鸡】']
    },
    hongmao: {
      key: 'hongmao', name: '红毛', hp: 4, handLimit: 4,
      skills: ['恶魔契约 · 自己回合摸牌前，可扣除 1 点生命获得 1 张【鸡】（生命 >1 时）',
        '准神 · 累计每打出 2 张造成伤害的【鸡】，立刻摸 1 张牌']
    },
    shudi: {
      key: 'shudi', name: '鼠天帝', hp: 4, handLimit: 3,
      skills: ['屯屯屯 · 自己回合可把最多 2 张手牌存入保险箱或取出；保险箱不计手牌上限，不受其他牌影响',
        '低压高爆 · 每次扣除生命值后，可点击骰子：1–2 摸 1 张，3–6 无效果']
    },
    oyasumi: {
      key: 'oyasumi', name: '喔鸭丝咪', hp: 3, handLimit: 3,
      skills: ['急停跳投 · 结束回合时若手中没有【鸡】，摸 2 张牌',
        'and one · 每回合打出的第一张【鸡】可以指定 1–2 名目标']
    },
    xiaoxuan: {
      key: 'xiaoxuan', name: '小轩', hp: 4, handLimit: 3,
      skills: ['技术性人才 · 自己回合可复制任意 1 张手牌，复制品进手牌（每回合 1 次）',
        '点根蚊香 · 自己回合可点击实体硬币投掷：正面回 1 血，反面无事；满血不生效（每回合 1 次）']
    },
    kido: {
      key: 'kido', name: '喜多郁代', hp: 4, handLimit: 4,
      skills: ['归去来兮 · 累计每失去 3 张牌，立刻获得 1 张牌',
        '甜妹风 · 第一次生命值归零时，满血复活（仅一次）']
    },
    naiwa: {
      key: 'naiwa', name: '奶娃', hp: 4, handLimit: 4,
      skills: ['唐笑 · 每两个自己的出牌回合，回合开始时选择一名玩家：本回合双方不能互相攻击；双方的全屏/范围伤害对彼此无效',
        '谁是奶龙 · 全场一次，指定一名玩家，使其角色随机一项技能失效；奶娃生命归零时恢复']
    },
    bocchi: {
      key: 'bocchi', name: '后藤一里', hp: 4, handLimit: 4,
      skills: ['社恐患者 · 奇数轮次最多承受 2 次伤害，达到 2 次后本轮所有伤害牌对她无效；偶数轮次失效，如此交替',
        '吉他英雄 · 生命值为 1 时，自己所有造成伤害的牌结算时伤害 +1']
    },
    hajime: {
      key: 'hajime', name: '哈基鸣', hp: 4, handLimit: 4,
      skills: ['自由人 · 每个自己的出牌阶段可弃掉自己 2 张手牌，与一名玩家随机 2 张手牌交换；也可以不换',
        '机会主义者 · 每第 3 个自己的出牌阶段多摸 2 张牌']
    },
    mimic: {
      key: 'mimic', name: '模仿者', hp: 4, handLimit: 4,
      skills: ['模仿 · 每场游戏开始时，随机复制本场另外两名角色各一个技能（不会复制相同技能）',
        '复制技能 · 复制到的技能会替换本行显示，并随对局正常生效']
    },
    nikola: {
      key: 'nikola', name: '尼古拉科维奇', hp: 4, handLimit: 4,
      skills: ['Not today · 累计每 3 张造成伤害的牌没有造成实际伤害，生成 1 张使用后直接消失的【若陀鸡王】',
        'But one day · 累计损失 16 点生命值后，生命上限 +1、回复 2 点，之后每个回合多摸 1 张']
    },
    jimmy: {
      key: 'jimmy', name: '吉米猴', hp: 5, handLimit: 4,
      skills: ['踏重云 · 出牌阶段每打出两张相同牌，立刻摸 1 张牌',
        '与天齐 · 亲手击杀一名玩家后晋升齐天大圣；此后每两个自己的出牌回合获得 1 张伤害功能牌']
    }
  };

  var KIND = {
    JI: 'ji', MI: 'mi', DAN: 'dan', JIWANG: 'jiwang',
    TIANDONG: 'tiandong', DAOBAO: 'daobao', WUXIANG: 'wuxiang', RUOTUO: 'ruotuo',
    ANEMO: 'anemo', KOKOMI: 'kokomi', DELUSION: 'delusion', VISION: 'vision',
    STATUE: 'statue', ARANARA: 'aranara', MOON: 'moon',
    MISTSPLITTER: 'mistsplitter', ZHONGLI: 'zhongli', DOG: 'dog', SIX48: 'six48',
    THUNDER: 'thunder', GRASS: 'grass', MAI: 'mai', NICOLE: 'nicole', PENGUIN: 'penguin',
    CANGGU: 'canggu', ZHONGMO: 'zhongmo', SONGLAI: 'songlai'
  };
  var NAME = {
    ji: '鸡', mi: '米', dan: '蛋', jiwang: '鸡王',
    tiandong: '天动万象', daobao: '盗宝鼬', wuxiang: '无想的一刀', ruotuo: '若陀鸡王',
    anemo: '风神的祝福', kokomi: '心海的妙计', delusion: '邪眼', vision: '眼狩令',
    statue: '七天神像', aranara: '兰那罗的馈赠', moon: '月神的祝福',
    mistsplitter: '雾切之回光', zhongli: '钟离', dog: '狗哥', six48: '648',
    thunder: '飞雷之弦振', grass: '薙草之稻光', mai: '樱岛麻衣', nicole: '尼可莱恩', penguin: '企鹅高松灯',
    canggu: '苍古自由之誓', zhongmo: '终末嗟叹之诗', songlai: '松籁响起之时'
  };
  var DESC = {
    ji: '攻击一名玩家，造成 1 点伤害；对方可打出【米】规避。',
    mi: '被【鸡】攻击时打出，规避伤害；被飞雷的两张鸡/【若陀鸡王】攻击时打出，少受 1 点。',
    dan: '自己回合可主动打出回复 1 点；任何人濒死时可打出救回 1 点。',
    jiwang: '攻击一名玩家，造成 2 点伤害；对方每打出 1 张【米】少扣 1 点。',
    tiandong: '其他所有玩家需打出一张【鸡】闪避，否则受到 2 点伤害。',
    daobao: '指定一名玩家，盲抽其最多 2 张手牌加入自己手牌。',
    wuxiang: '其他所有玩家各受到 2 点伤害，无法规避。',
    ruotuo: '对一名玩家造成 2 点伤害；对方每打出 1 张【米】少扣 1 点。',
    anemo: '所有人立刻从牌堆摸 1 张牌，出牌人先摸。',
    kokomi: '自己立刻从牌堆摸 2 张牌。',
    delusion: '指定一名玩家对另一名玩家打出一张【鸡】；若其没有【鸡】，扣 1 点生命。',
    vision: '指定一名玩家，选择其装备栏中的 1 张装备牌摧毁并送入弃牌堆。',
    statue: '自己或别人生命归零时打出，使其回复到生命上限。',
    aranara: '指定场上任意一名玩家，令其立刻摸 2 张牌。',
    moon: '立刻随机获得 1 张其他功能牌，并获得 1 张【鸡】。',
    mistsplitter: '武器：装备后，你每张造成生命损失的【鸡】伤害 +1。',
    zhongli: '辅助：装备时生命上限 +1 并回复 1 点；每个自己回合开始回复 1 点。',
    dog: '特殊：每轮无视你遇到的第一张会使你扣除生命值的牌。',
    six48: '特殊：装备后，每个自己回合的摸牌数量 +1。',
    thunder: '武器：每个出牌回合打出的第一张【鸡】视为 2 张【鸡】，目标每打出 1 张【米】少扣 1 点。',
    canggu: '武器：每个出牌回合第一张功能牌打出后转动转盘。25% 红色区域：将该牌收回手牌；75% 黄色区域：不收回。',
    zhongmo: '武器：每个出牌回合第一张成功造成伤害的牌结算后转动转盘。30% 红色区域：将该牌收回手牌；70% 黄色区域：不收回。',
    songlai: '武器：每个出牌回合每张造成伤害的牌转动转盘。10% 红色区域：该牌伤害 +1；90% 黄色区域：不加伤。',
    grass: '武器：装备后累计对其他玩家造成 5 点生命损失，获得 1 张【无想的一刀】。',
    mai: '辅助：装备后，每个出牌回合可打出的【鸡】数量 +1。',
    nicole: '辅助：每个自己回合摸牌后可弃置任意张本回合摸到的牌，再摸等量牌。',
    penguin: '特殊：生命归零时回复 1 点并进入冷却，下下一个自己回合再次生效。'
  };
  var EQUIP_TYPE = {
    mistsplitter: 'weapon', zhongli: 'support', dog: 'special', six48: 'special',
    thunder: 'weapon', grass: 'weapon', mai: 'support', nicole: 'support', penguin: 'special',
    canggu: 'weapon', zhongmo: 'weapon', songlai: 'weapon'
  };
  var FUNCTION_KINDS = [
    KIND.TIANDONG, KIND.DAOBAO, KIND.WUXIANG, KIND.RUOTUO,
    KIND.ANEMO, KIND.KOKOMI, KIND.DELUSION, KIND.VISION, KIND.STATUE, KIND.ARANARA
  ];
  var ROLE_INFO = {
    boss: { name: '老板', side: 'boss', color: '#f0cf6a' },
    escort: { name: '护航', side: 'boss', color: '#8fd5b0' },
    gear: { name: '全装哥', side: 'gear', color: '#ff9a7a' },
    nameless: { name: '无名', side: 'nameless', color: '#bda4e8' },
    backstabber: { name: '背刺鼠', side: 'backstabber', color: '#e88fa8' }
  };
  function firezoneRoleList(n) {
    if (n === 4) return ['boss', 'escort', 'gear', 'gear'];
    if (n === 5) return ['boss', 'escort', 'gear', 'gear', 'nameless'];
    if (n === 6) return ['boss', 'escort', 'gear', 'gear', 'nameless', 'backstabber'];
    if (n === 7) return ['boss', 'escort', 'gear', 'gear', 'gear', 'nameless', 'backstabber'];
    if (n === 8) return ['boss', 'escort', 'escort', 'gear', 'gear', 'gear', 'nameless', 'backstabber'];
    return [];
  }
  function handLimitOf(p) {
    var base = p.char.handLimit;
    if (hasCharSkill(p, 'qiaozi', 1)) base = Math.max(base, 5);
    return base + (p.extraHandLimit || 0);
  }
  function hasSkill(p, index) {
    return !!(p && p.char && p.char.skills && p.char.skills[index] &&
      !(p.disabledSkills && p.disabledSkills[index]));
  }
  function hasCharSkill(p, key, index) {
    if (!p) return false;
    if (p.char.key === key) return hasSkill(p, index);
    return !!(p.copiedSkills && p.copiedSkills.some(function (c) {
      return c.key === key && c.idx === index && !c.disabled;
    }));
  }
  function linkedPair(state, a, b) {
    var l = state.tangxiao;
    return !!(l && ((l.from === a && l.to === b) || (l.from === b && l.to === a)));
  }
  function returnCardFromDiscard(state, player, cardId) {
    for (var i = 0; i < state.discard.length; i++) {
      if (state.discard[i].id === cardId) {
        var c = state.discard.splice(i, 1)[0];
        player.hand.push(c);
        return c;
      }
    }
    return null;
  }
  function rollWheel(state, owner, chance, type, title, card, detail) {
    var success = state.rng() * 100 < chance;
    state.wheelSeq++;
    state.wheel = {
      seq: state.wheelSeq, owner: owner, chance: chance, type: type,
      title: title, success: success,
      cardKind: card ? card.kind : null, cardName: card ? NAME[card.kind] : '',
      detail: detail || ''
    };
    log(state, '🎡 ' + state.players[owner].name + ' 转动「' + title + '」转盘：' +
      chance + '% 红色 / ' + (100 - chance) + '% 黄色 → ' + (success ? '红色，触发！' : '黄色，未触发。'));
    return success;
  }

  function maybeCanggu(state, me, card) {
    if (!hasEquip(me, 'weapon', KIND.CANGGU) || me.cangguUsed) return;
    if (!card || FUNCTION_KINDS.indexOf(card.kind) < 0) return;
    me.cangguUsed = 1;
    var success = rollWheel(state, me.i, 25, 'canggu', '苍古自由之誓', card, '收回本回合第一张功能牌');
    if (success) {
      var got = returnCardFromDiscard(state, me, card.id);
      if (got) log(state, '🎐 苍古自由之誓命中红色区域：【' + NAME[card.kind] + '】收回手牌。');
    }
  }

  function songlaiBonus(state, source, card, dmg) {
    if (source == null || !card || dmg <= 0) return 0;
    var p = state.players[source];
    if (!p || !hasEquip(p, 'weapon', KIND.SONGLAI)) return 0;
    if (p.songlaiRolled[card.id] !== undefined) return p.songlaiRolled[card.id] ? 1 : 0;
    var success = rollWheel(state, source, 10, 'songlai', '松籁响起之时', card, '本张伤害牌 +1');
    p.songlaiRolled[card.id] = success;
    return success ? 1 : 0;
  }

  function afterDamageWeapons(state, source, card) {
    if (source == null || !card) return;
    var p = state.players[source];
    if (!p || !hasEquip(p, 'weapon', KIND.ZHONGMO) || p.zhongmoUsed) return;
    p.zhongmoUsed = 1;
    var success = rollWheel(state, source, 30, 'zhongmo', '终末嗟叹之诗', card, '收回本回合第一张伤害牌');
    if (success) {
      var got = returnCardFromDiscard(state, p, card.id);
      if (got) log(state, '🏹 终末嗟叹之诗命中红色区域：【' + NAME[card.kind] + '】收回手牌。');
    }
  }

  /* ---------- 随机数 ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(state, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(state.rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------- 基础 ---------- */
  var uid = 0;
  function makeCard(kind) { return { id: 'c' + (++uid), kind: kind }; }
  function log(state, text) { state.log.push(text); }
  function cur(state) { return state.players[state.current]; }
  function alive(state) { return state.players.filter(function (p) { return p.alive; }); }
  function countKind(player, kind) {
    return player.hand.filter(function (c) { return c.kind === kind; }).length;
  }
  function firstOf(state, player, kind) {
    for (var i = 0; i < player.hand.length; i++) if (player.hand[i].kind === kind) return player.hand[i];
    return null;
  }
  function removeCard(state, player, cardId) {
    for (var i = 0; i < player.hand.length; i++) {
      if (player.hand[i].id === cardId) {
        var c = player.hand.splice(i, 1)[0];
        state.discard.push(c);
        noteCardLost(state, player);
        return c;
      }
    }
    return null;
  }
  function noteCardLost(state, p) {
    if (!p || !p.alive || !hasCharSkill(p, 'kido', 0)) return;
    p.cardsLost++;
    if (p.cardsLost >= 3) {
      p.cardsLost -= 3;
      var got = draw(state, p, 1);
      if (got) log(state, '🌸 ' + p.name + ' 发动归去来兮（累计失去 3 张牌），获得 1 张牌。');
    }
  }
  function tryRevive(state, p) {
    if (p.hp <= 0 && hasCharSkill(p, 'kido', 1) && !p.revived) {
      p.revived = true;
      p.hp = p.maxHp;
      p.killedBy = null;
      log(state, '🌸 ' + p.name + ' 发动甜妹风，第一次生命归零，满血复活！');
      return true;
    }
    return false;
  }
  function noteNikolaNoDamage(state, from, card, didDamage) {
    var p = state.players[from];
    if (!p || didDamage || !card || !hasCharSkill(p, 'nikola', 0)) return;
    var damageKinds = [KIND.JI, KIND.MI, KIND.TIANDONG, KIND.WUXIANG, KIND.RUOTUO, KIND.DELUSION];
    if (damageKinds.indexOf(card.kind) < 0) return;
    p.nikolaFail++;
    if (p.nikolaFail >= 3) {
      p.nikolaFail -= 3;
      var c = makeCard(KIND.RUOTUO);
      c.ephemeral = true;
      p.hand.push(c);
      log(state, '🐔 尼古拉科维奇发动 Not today：3 张伤害牌未造成伤害，生成 1 张【若陀鸡王】（使用后消失）。');
    }
  }

  function noteNikolaLifeLoss(state, p, amount) {
    if (!p || amount <= 0 || !hasCharSkill(p, 'nikola', 1)) return;
    p.nikolaLifeLost += amount;
    if (!p.nikolaBoost && p.nikolaLifeLost >= 16) {
      p.nikolaBoost = 1;
      p.maxHp += 1;
      p.hp = Math.min(p.maxHp, p.hp + 2);
      log(state, '📈 尼古拉科维奇累计损失 16 点生命，生命上限 +1、回复 2 点，此后每回合多摸 1 张。');
    }
  }

  function noteJimmyPair(state, p, card) {
    if (!p || !card || !hasCharSkill(p, 'jimmy', 0)) return;
    var kind = card.kind;
    p.jimmyCounts[kind] = (p.jimmyCounts[kind] || 0) + 1;
    if (p.jimmyCounts[kind] % 2 === 0) {
      var got = draw(state, p, 1);
      if (got) log(state, '🐒 吉米猴踏重云：累计打出 2 张【' + NAME[kind] + '】，摸 1 张牌。');
    }
  }

  function maybeJimmyPromote(state, killerId) {
    var p = state.players[killerId];
    if (!p || p.monkeyKing || !hasCharSkill(p, 'jimmy', 1)) return;
    p.monkeyKing = 1;
    p.kingStartOwnTurn = p.ownTurns;
    p.kingNextCardTurn = p.ownTurns + 2;
    log(state, '🐒 ' + p.name + ' 亲手击杀一名角色，晋升为齐天大圣！');
  }

  function maybeJimmyKingCard(state, p) {
    if (!p.monkeyKing || !hasCharSkill(p, 'jimmy', 1)) return;
    if (p.ownTurns < p.kingNextCardTurn) return;
    p.kingNextCardTurn = p.ownTurns + 2;
    var pool = [KIND.TIANDONG, KIND.WUXIANG, KIND.RUOTUO];
    var kind = pool[Math.floor(state.rng() * pool.length)];
    p.hand.push(makeCard(kind));
    log(state, '🐒 齐天大圣状态：获得 1 张【' + NAME[kind] + '】。');
  }
  function noteHpLoss(state, p) {
    if (!p || !p.alive || !hasCharSkill(p, 'shudi', 1)) return;
    p.ratRollsOwed++;
    if (p.isAI) {
      autoRatDice(state, p);
    } else {
      log(state, '🐝 ' + p.name + ' 失去生命，低压高爆可以点击骰子。');
    }
  }
  function autoRatDice(state, p) {
    if (p.ratRollsOwed <= 0) return;
    p.ratRollsOwed--;
    p.ratLastRoll = Math.floor(state.rng() * 6) + 1;
    if (p.ratLastRoll <= 2) {
      draw(state, p, 1);
      log(state, '🎲 ' + p.name + ' 低压高爆掷出 ' + p.ratLastRoll + '，摸 1 张牌。');
    } else {
      log(state, '🎲 ' + p.name + ' 低压高爆掷出 ' + p.ratLastRoll + '，没有摸牌。');
    }
  }
  function loseHp(state, target, n, reason) {
    if (n <= 0) return false;
    var p = state.players[target];
    if (!p.alive) return false;
    var bonusLoss = Math.min(p.bonusHp || 0, n);
    p.bonusHp = Math.max(0, (p.bonusHp || 0) - bonusLoss);
    var hpLoss = n - bonusLoss;
    p.hp = Math.max(0, p.hp - hpLoss);
    p.killedBy = null;
    log(state, p.name + (reason ? ' ' + reason : '') + ' 扣除 ' + n + ' 点生命' +
      (bonusLoss ? '（额外生命 -' + bonusLoss + '）' : '') +
      '，剩 ' + p.hp + '/' + p.maxHp + ' 血。');
    noteHpLoss(state, p);
    noteNikolaLifeLoss(state, p, hpLoss);
    if (p.hp <= 0 && hasEquip(p, 'special', KIND.PENGUIN) && p.penguinCd === 0) {
      p.hp = 1;
      p.penguinCd = 2;
      p.killedBy = null;
      log(state, '🐧 ' + p.name + ' 的企鹅高松灯触发，生命从 0 回复到 1；进入冷却，下下一个自己回合再次生效。');
      return false;
    }
    if (p.hp <= 0) {
      if (tryRevive(state, p)) return false;
      startDying(state, target);
      return true;
    }
    return false;
  }
  function isFlex(p) { return hasCharSkill(p, 'qiaozi', 0); }
  function hasEquip(p, slot, kind) {
    return !!(p && p.equipment && p.equipment[slot] && p.equipment[slot].kind === kind);
  }
  function jiDamage(p) {
    return 1 + (hasEquip(p, 'weapon', KIND.MISTSPLITTER) ? 1 : 0);
  }
  function jiLimit(p) {
    return (hasCharSkill(p, 'yangguo', 1) ? 3 : CONFIG.jiPerTurn) + (hasEquip(p, 'support', KIND.MAI) ? 1 : 0);
  }
  function hasWeapon(p) {
    return !!(p && p.equipment && p.equipment.weapon);
  }
  function jiReachable(state, who, target) {
    if (target === who) return false;
    var tp = state.players[target];
    if (!tp || !tp.alive) return false;
    if (hasWeapon(state.players[who])) return true;
    var aliveOrder = [];
    for (var i = 0; i < state.players.length; i++) if (state.players[i].alive) aliveOrder.push(i);
    if (aliveOrder.length <= 2) return true;
    var pos = aliveOrder.indexOf(who);
    if (pos < 0) return false;
    var left = aliveOrder[(pos - 1 + aliveOrder.length) % aliveOrder.length];
    var right = aliveOrder[(pos + 1) % aliveOrder.length];
    return target === left || target === right;
  }
  function discardEquipment(state, p) {
    if (!p || !p.equipment) return;
    ['weapon', 'support', 'special'].forEach(function (slot) {
      if (p.equipment[slot]) {
        state.discard.push(p.equipment[slot]);
        p.equipment[slot] = null;
      }
    });
  }
  function canDodge(p) {
    return countKind(p, KIND.MI) > 0 || (isFlex(p) && countKind(p, KIND.JI) > 0);
  }
  function canPlayJi(p) {
    return countKind(p, KIND.JI) > 0 || (isFlex(p) && countKind(p, KIND.MI) > 0);
  }

  function buildDeck(state) {
    state.deck = [];
    Object.keys(CONFIG.deck).forEach(function (kind) {
      for (var i = 0; i < CONFIG.deck[kind]; i++) state.deck.push(makeCard(kind));
    });
    shuffle(state, state.deck);
  }

  function draw(state, player, n) {
    var got = 0;
    for (var i = 0; i < n; i++) {
      if (!state.deck.length) {
        if (!state.discard.length) break;
        state.deck = shuffle(state, state.discard.slice());
        state.discard = [];
        log(state, '牌堆已空，弃牌堆洗回牌堆。');
      }
      player.hand.push(state.deck.pop());
      if (state.current === player.i) player.drawnThisTurn.push(player.hand[player.hand.length - 1].id);
      got++;
    }
    return got;
  }

  /* ---------- 创建 ---------- */
  function setupMimicPlayers(state) {
    state.players.forEach(function (p) {
      if (p.char.key !== 'mimic') return;
      var pool = state.players.filter(function (q) {
        return q.i !== p.i && q.char && q.char.key !== 'mimic' && q.char.key !== 'plain' && q.char.skills && q.char.skills.length;
      });
      pool = shuffle(state, pool.slice());
      var picked = [];
      var used = {};
      for (var i = 0; i < pool.length && picked.length < 2; i++) {
        var q = pool[i];
        var choices = [];
        for (var si = 0; si < q.char.skills.length; si++) {
          if (!used[q.char.key + ':' + si]) choices.push(si);
        }
        if (!choices.length) continue;
        var chosen = choices[Math.floor(state.rng() * choices.length)];
        used[q.char.key + ':' + chosen] = true;
        picked.push({ key: q.char.key, idx: chosen, disabled: false });
      }
      // 2 人局只有一名其他角色时，可从同一角色补第二个不同技能
      if (picked.length < 2 && pool.length) {
        var only = pool[0];
        for (var sk = 0; sk < only.char.skills.length && picked.length < 2; sk++) {
          if (!used[only.char.key + ':' + sk]) {
            used[only.char.key + ':' + sk] = true;
            picked.push({ key: only.char.key, idx: sk, disabled: false });
          }
        }
      }
      p.copiedSkills = picked;
      if (picked.length) {
        state.log.push('🎭 ' + p.name + ' 复制技能：' + picked.map(function (c) {
          return CHARS[c.key].skills[c.idx].split(' · ')[0];
        }).join(' / '));
      }
    });
  }

  function createGame(opts) {
    opts = opts || {};
    var names = opts.names || ['你', '电脑·甲', '电脑·乙', '电脑·丙'];
    var charKeys = opts.chars || ['plain', 'plain', 'plain', 'plain'];
    var state = {
      rng: mulberry32(opts.seed !== undefined ? opts.seed : (Math.random() * 1e9) | 0),
      players: [], deck: [], discard: [], log: [],
      current: 0, phase: 'play', pending: null,
      jiPlayed: 0, jiwangPlayed: 0, turnCount: 1, round: 1,
      mode: opts.mode === 'firezone' ? 'firezone' : 'battle',
      rolesAssigned: false, draftPool: [], draftQueue: [],
      wheelSeq: 0, wheel: null, tangxiao: null, milkDragon: null, milkDragonUsed: false,
      over: false, winner: null, winnerSide: null, winners: [], lastPlay: null, lastDamageApplied: false
    };
    names.forEach(function (n, i) {
      var ch = CHARS[charKeys[i]] || CHARS.plain;
      state.players.push({
        i: i, name: n, char: ch,
        hp: ch.hp, maxHp: ch.hp, bonusHp: 1,
        hand: [], alive: true,
        dmgAcc: 0, hitAcc: 0,       // 塞的累计器
        dreamBonus: 0, lastRoll: 0, yangJiPlayed: 0,
        safe: [], ratRollsOwed: 0, ratLastRoll: 0,
        quasiHits: 0, cardsLost: 0, revived: false,
        firstJiUsed: 0, copiedThisTurn: 0, coinUsedThisTurn: 0, lastCoin: 0,
        equipment: { weapon: null, support: null, special: null }, dogGuardRound: 0,
        thunderFirstUsed: 0, grassDamage: 0, drawnThisTurn: [], mulliganDone: 0, penguinCd: 0,
        role: null, roleRevealed: false, killCount: 0, killGoal: 0, killedBy: null, extraHandLimit: 0,
        disabledSkills: {}, ownTurns: 0, tangxiaoNextTurn: 1,
        cangguUsed: 0, zhongmoUsed: 0, songlaiRolled: {},
        copiedSkills: [], bocchiHits: 0, bocchiRound: 0,
        hajimeUsed: 0, nikolaFail: 0, nikolaLifeLost: 0, nikolaBoost: 0,
        jimmyCounts: {}, monkeyKing: 0, kingStartOwnTurn: 0, kingNextCardTurn: 0,
        isAI: opts.ai ? opts.ai[i] !== false : i > 0
      });
    });
    setupMimicPlayers(state);
    buildDeck(state);
    state.current = Math.floor(state.rng() * state.players.length);
    state.roundStart = state.current;
    if (state.mode === 'firezone') {
      state.draftPool = shuffle(state, firezoneRoleList(state.players.length));
      state.draftQueue = [];
      for (var dq = 0; dq < state.players.length; dq++) {
        state.draftQueue.push((state.current + dq) % state.players.length);
      }
      state.phase = 'draft';
      state.pending = {
        type: 'identityDraft', decider: state.current, pos: 0,
        queue: state.draftQueue.slice(), poolCount: state.draftPool.length
      };
      log(state, '🔥 烽火地带开始：' + state.players.length + ' 名玩家按出牌顺序盲选身份牌。');
      log(state, '抽签决定先手：' + state.players[state.current].name + ' 先选身份并先出牌。');
      return state;
    }
    state.players.forEach(function (p) { draw(state, p, CONFIG.handStart); });
    log(state, '牌局开始：' + state.players.map(function (p) { return p.name + '（' + p.char.name + '·' + p.maxHp + '血）'; }).join('、') +
      '，各摸 ' + CONFIG.handStart + ' 张牌。');
    log(state, '抽签决定先手：' + state.players[state.current].name + ' 先出牌。');
    beginTurn(state);
    return state;
  }

  function drawAndAnnounce(state, p, n) {
    draw(state, p, n);
    log(state, '—— 第 ' + state.turnCount + ' 回合 · ' + p.name + (p.char.key === 'qiaozi' ? '（乔子额外摸牌）' : '') +
      ' 摸 ' + n + ' 张，当前 ' + p.hp + '/' + p.maxHp + ' 血 ——');
  }

  function maybeMulligan(state, p) {
    if (!hasEquip(p, 'support', KIND.NICOLE) || p.mulliganDone || !p.drawnThisTurn.length) return false;
    var ids = p.drawnThisTurn.filter(function (id) {
      return p.hand.some(function (c) { return c.id === id; });
    });
    if (!ids.length) return false;
    p.mulliganDone = 1;
    state.pending = { type: 'mulligan', from: p.i, decider: p.i, cards: ids };
    state.phase = 'mulligan';
    log(state, '🔁 ' + p.name + ' 的尼可莱恩生效：可以弃置本回合摸到的牌并重摸。');
    return true;
  }

  function finishFirezoneDraft(state) {
    state.pending = null;
    state.rolesAssigned = true;
    state.phase = 'play';
    state.draftPool = [];
    state.players.forEach(function (p) { draw(state, p, CONFIG.handStart); });
    log(state, '身份盲选完成，各摸 ' + CONFIG.handStart + ' 张牌。老板：' +
      state.players.filter(function (p) { return p.role === 'boss'; }).map(function (p) { return p.name; }).join('、') + '（公开）。');
    beginTurn(state);
  }

  function resolveIdentityPick(state, index) {
    var pd = state.pending;
    if (!pd || pd.type !== 'identityDraft') {
      return { ok: false, error: '现在不是身份盲选时机。' };
    }
    if (!Number.isInteger(index) || index < 0 || index >= state.draftPool.length) {
      return { ok: false, error: '请选择桌面上的一张身份牌。' };
    }
    var p = state.players[pd.decider];
    var role = state.draftPool.splice(index, 1)[0];
    p.role = role;
    p.roleRevealed = role === 'boss';
    p.killGoal = role === 'backstabber' ? (state.players.length >= 7 ? 3 : 2) : 0;
    if (role === 'boss') {
      p.maxHp += 1;
      p.hp += 1;
      p.extraHandLimit = 1;
      log(state, '👑 ' + p.name + ' 翻开身份：【老板】（公开）。生命上限 +1，手牌上限 +1。');
    } else {
      log(state, '🂠 ' + p.name + ' 选择了一张身份牌（身份保密）。');
    }
    pd.pos++;
    if (pd.pos >= pd.queue.length) {
      finishFirezoneDraft(state);
      return { ok: true };
    }
    pd.decider = pd.queue[pd.pos];
    pd.poolCount = state.draftPool.length;
    return { ok: true };
  }

  function beginTurn(state) {
    var p = cur(state);
    state.phase = 'play';
    state.jiPlayed = 0;
    state.jiwangPlayed = 0;
    state.pending = null;
    p.lastRoll = 0;
    p.lastCoin = 0;
    p.firstJiUsed = 0;
    p.copiedThisTurn = 0;
    p.coinUsedThisTurn = 0;
    p.thunderFirstUsed = 0;
    p.drawnThisTurn = [];
    p.mulliganDone = 0;
    p.ownTurns = (p.ownTurns || 0) + 1;
    p.cangguUsed = 0;
    p.zhongmoUsed = 0;
    p.songlaiRolled = {};
    p.hajimeUsed = 0;
    p.jimmyCounts = {};
    if (hasEquip(p, 'special', KIND.PENGUIN) && p.penguinCd > 0) {
      p.penguinCd--;
      if (p.penguinCd === 0) log(state, '🐧 ' + p.name + ' 的企鹅高松灯冷却结束，再次生效。');
    }

    if (hasEquip(p, 'support', KIND.ZHONGLI) && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + 1);
      log(state, '🪨 ' + p.name + ' 的钟离生效，回合开始回复 1 点生命（' + p.hp + '/' + p.maxHp + '）。');
    }

    continueStartTurn(state);
  }

  function continueStartTurn(state) {
    var p = cur(state);
    state.phase = 'play';
    if (hasCharSkill(p, 'naiwa', 1) && !state.milkDragonUsed) {
      state.phase = 'milkDragon';
      state.pending = { type: 'milkDragonPick', from: p.i, decider: p.i };
      log(state, '—— 第 ' + state.turnCount + ' 回合 · 奶娃 的回合，选择「谁是奶龙」目标 ——');
      return;
    }
    if (hasCharSkill(p, 'naiwa', 0) && p.ownTurns >= p.tangxiaoNextTurn) {
      state.phase = 'tangxiao';
      state.pending = { type: 'tangxiaoPick', from: p.i, decider: p.i };
      log(state, '—— 第 ' + state.turnCount + ' 回合 · 奶娃 的回合，选择「唐笑」目标 ——');
      return;
    }
    if (hasCharSkill(p, 'hongmao', 0) && p.hp > 1) {
      state.phase = 'contract';
      state.pending = { type: 'contract', from: p.i, decider: p.i };
      log(state, '—— 第 ' + state.turnCount + ' 回合 · 红毛 的回合，等待恶魔契约选择 ——');
      return;
    }
    if (hasCharSkill(p, 'zhuangzi', 1)) {
      /* 庄周先不摸牌：等待玩家点击骰子，再判定濠梁之辩 */
      state.phase = 'roll';
      state.pending = { type: 'rollDice', from: p.i, decider: p.i };
      log(state, '—— 第 ' + state.turnCount + ' 回合 · 庄周 的回合，等待掷骰（濠梁之辩） ——');
      return;
    }

    var n = CONFIG.drawPerTurn + (hasCharSkill(p, 'qiaozi', 1) ? 1 : 0) +
      (hasEquip(p, 'special', KIND.SIX48) ? 1 : 0) +
      (hasCharSkill(p, 'hajime', 1) && p.ownTurns % 3 === 0 ? 2 : 0) +
      (p.nikolaBoost ? 1 : 0);
    if (hasCharSkill(p, 'yangguo', 0)) {
      if (p.hp <= 2) {
        n += 2;
        log(state, '🗡 ' + p.name + ' 发动独臂大侠（生命 ≤2），额外摸 2 张。');
      }
    }
    maybeJimmyKingCard(state, p);
    drawAndAnnounce(state, p, n);
    maybeMulligan(state, p);
  }

  function resolveMilkDragon(state, target) {
    var pd = state.pending;
    var p = state.players[pd.from];
    if (!pd || pd.type !== 'milkDragonPick' || pd.decider !== p.i) {
      return { ok: false, error: '现在不需要选择奶龙。' };
    }
    if (target === p.i || !state.players[target] || !state.players[target].alive) {
      return { ok: false, error: '请选择另一名存活玩家。' };
    }
    var victim = state.players[target];
    state.milkDragonUsed = true;
    var skillIndex = 0;
    var copiedKey = null;
    var copiedIdx = null;
    var sealedName = '角色技能';
    if (victim.char.key === 'mimic' && victim.copiedSkills && victim.copiedSkills.length) {
      var ci = Math.floor(state.rng() * victim.copiedSkills.length);
      var cc = victim.copiedSkills[ci];
      cc.disabled = true;
      copiedKey = cc.key;
      copiedIdx = cc.idx;
      sealedName = CHARS[cc.key].skills[cc.idx].split(' · ')[0];
    } else {
      skillIndex = victim.char.skills.length ? Math.floor(state.rng() * victim.char.skills.length) : 0;
      victim.disabledSkills[skillIndex] = true;
      sealedName = victim.char.skills[skillIndex] ? victim.char.skills[skillIndex].split(' · ')[0] : '角色技能';
    }
    state.milkDragon = { from: p.i, to: target, skillIndex: skillIndex, copiedKey: copiedKey, copiedIdx: copiedIdx, active: true };
    state.pending = null;
    log(state, '🐉 ' + p.name + ' 指定 ' + victim.name + ' 为本局「奶龙」：随机封印「' + sealedName + '」。');
    continueStartTurn(state);
    return { ok: true };
  }

  function resolveTangxiao(state, target) {
    var pd = state.pending;
    var p = state.players[pd.from];
    if (!pd || pd.type !== 'tangxiaoPick' || pd.decider !== p.i) {
      return { ok: false, error: '现在不需要选择唐笑目标。' };
    }
    if (target === p.i || !state.players[target] || !state.players[target].alive) {
      return { ok: false, error: '请选择另一名存活玩家。' };
    }
    state.tangxiao = { from: p.i, to: target, createdTurn: state.turnCount };
    p.tangxiaoNextTurn = p.ownTurns + 2;
    state.pending = null;
    log(state, '😊 ' + p.name + ' 对 ' + state.players[target].name +
      ' 发动唐笑：本回合双方不能互相攻击，全屏/范围伤害对彼此无效。');
    continueStartTurn(state);
    return { ok: true };
  }

  function resolveContract(state, use) {
    var p = cur(state);
    var pd = state.pending;
    if (!pd || pd.type !== 'contract' || pd.decider !== p.i) {
      return { ok: false, error: '现在不需要选择恶魔契约。' };
    }
    if (use) {
      if (p.hp <= 1) return { ok: false, error: '生命值必须大于 1 才能签订契约。' };
      loseHp(state, p.i, 1, '发动恶魔契约');
      p.hand.push(makeCard(KIND.JI));
      log(state, '😈 ' + p.name + ' 与恶魔签订契约，获得 1 张【鸡】。');
    } else {
      log(state, p.name + ' 放弃发动恶魔契约。');
    }
    state.pending = null;
    state.phase = 'play';
    drawAndAnnounce(state, p, CONFIG.drawPerTurn + (hasEquip(p, 'special', KIND.SIX48) ? 1 : 0));
    maybeMulligan(state, p);
    return { ok: true };
  }

  function resolveMulligan(state, skip, discardIds) {
    var p = cur(state);
    var pd = state.pending;
    if (!pd || pd.type !== 'mulligan' || pd.decider !== p.i) {
      return { ok: false, error: '现在不需要重摸。' };
    }
    if (skip) {
      state.pending = null;
      state.phase = 'play';
      log(state, p.name + ' 放弃尼可莱恩的重摸。');
      return { ok: true };
    }
    var ids = Array.isArray(discardIds) ? discardIds.slice() : [];
    var seen = {};
    for (var i = 0; i < ids.length; i++) {
      if (typeof ids[i] !== 'string' || seen[ids[i]] || pd.cards.indexOf(ids[i]) < 0) {
        return { ok: false, error: '只能弃置本回合刚摸到的牌。' };
      }
      seen[ids[i]] = true;
      if (!p.hand.some(function (c) { return c.id === ids[i]; })) {
        return { ok: false, error: '这张牌已经不在手里。' };
      }
    }
    p.drawnThisTurn = [];
    ids.forEach(function (id) {
      var card = p.hand.filter(function (c) { return c.id === id; })[0];
      if (card) removeCard(state, p, card.id);
    });
    state.pending = null;
    state.phase = 'play';
    p.drawnThisTurn = [];
    if (ids.length) {
      draw(state, p, ids.length);
      p.drawnThisTurn = [];
      log(state, '🔁 ' + p.name + ' 弃置 ' + ids.length + ' 张本回合摸到的牌，重摸 ' + ids.length + ' 张。');
    } else {
      log(state, p.name + ' 没有选择任何牌重摸。');
    }
    return { ok: true };
  }

  function resolveRoll(state) {
    var p = cur(state);
    var pd = state.pending;
    if (!pd || pd.type !== 'rollDice' || pd.decider !== p.i) {
      return { ok: false, error: '现在不需要掷骰。' };
    }
    p.lastRoll = Math.floor(state.rng() * 6) + 1;
    var diceBonus = p.lastRoll <= 3 ? 1 : 0;
    var dream = p.dreamBonus || 0;
    p.dreamBonus = 0;

    log(state, '🎲 ' + p.name + ' 掷出 ' + p.lastRoll +
      (diceBonus ? '（1–3）→ 触发濠梁之辩，额外摸 1 张。' : '（4–6）→ 未触发濠梁之辩。'));
    if (dream > 0) log(state, '🦋 ' + p.name + ' 的梦蝶生效，额外摸 ' + dream + ' 张。');

    var n = CONFIG.drawPerTurn + diceBonus + dream + (hasEquip(p, 'special', KIND.SIX48) ? 1 : 0);
    state.phase = 'play';
    state.pending = null;
    drawAndAnnounce(state, p, n);
    maybeMulligan(state, p);
    return { ok: true };
  }

  /* ---------- 行动者 ---------- */
  function actor(state) {
    if (state.over) return null;
    if (state.pending) return state.pending.decider;
    return state.current;
  }
  function needInput(state) {
    var a = actor(state);
    return a !== null && !state.players[a].isAI;
  }

  /* ---------- 濒死 ---------- */
  function startDying(state, who, more) {
    var queue = [];
    for (var k = 0; k < state.players.length; k++) {
      var q = state.players[(who + k) % state.players.length];
      if (q.alive && (q.hp > 0 || q.i === who) && countKind(q, KIND.STATUE) > 0) queue.push(q.i);
    }
    if (queue.length) {
      state.pending = {
        type: 'statueSave', who: who, queue: queue, pos: 0,
        decider: queue[0], more: more || []
      };
      log(state, '🗿 ' + state.players[who].name + ' 生命归零，等待【七天神像】响应。');
      return;
    }
    startDyingCore(state, who, more);
  }

  function respondStatue(state, use) {
    var pd = state.pending;
    var p = state.players[pd.decider];
    if (use) {
      var card = firstOf(state, p, KIND.STATUE);
      if (!card) return { ok: false, error: '你手里没有【七天神像】。' };
      removeCard(state, p, card.id);
      var target = state.players[pd.who];
      target.hp = target.maxHp;
      target.killedBy = null;
      state.pending = null;
      log(state, '🗿 ' + p.name + ' 打出【七天神像】，' + target.name + ' 回复到生命上限（' +
        target.maxHp + ' 点）。');
      if (pd.more && pd.more.length) startDyingBatch(state, pd.more);
      return { ok: true };
    }
    pd.pos++;
    if (pd.pos < pd.queue.length) {
      pd.decider = pd.queue[pd.pos];
      return { ok: true };
    }
    state.pending = null;
    startDyingCore(state, pd.who, pd.more);
    return { ok: true };
  }

  function startDyingCore(state, who, more) {
    var queue = [];
    var p = state.players[who];
    for (var k = 0; k < state.players.length; k++) {
      var q = state.players[(who + k) % state.players.length];
      /* 正在等待自己濒死结算的玩家，不能先去救同一批里的另一个人 */
      if (q.alive && (q.hp > 0 || q.i === who) && countKind(q, KIND.DAN) > 0) queue.push(q.i);
    }
    log(state, '⚠ ' + p.name + ' 生命归零，进入濒死！');
    state.pending = {
      type: 'dying', who: who, queue: queue, pos: 0,
      decider: queue.length ? queue[0] : -1, more: more || []
    };
    if (!queue.length) resolveDyingExhausted(state);
  }

  function startDyingBatch(state, list) {
    var pendingList = (list || []).slice();
    while (pendingList.length) {
      var who = pendingList.shift();
      var p = state.players[who];
      if (!p || !p.alive || p.hp > 0) continue;
      startDying(state, who, pendingList);
      return;
    }
    state.pending = null;
  }

  function advanceDying(state) {
    var pd = state.pending;
    pd.pos++;
    if (pd.pos < pd.queue.length) pd.decider = pd.queue[pd.pos];
    else resolveDyingExhausted(state);
  }

  function firezoneWinners(state, side) {
    if (side === 'boss') return state.players.filter(function (p) { return p.role === 'boss' || p.role === 'escort'; }).map(function (p) { return p.i; });
    if (side === 'gear') return state.players.filter(function (p) { return p.role === 'gear'; }).map(function (p) { return p.i; });
    if (side === 'nameless') return state.players.filter(function (p) { return p.role === 'nameless'; }).map(function (p) { return p.i; });
    if (side === 'backstabber') return state.players.filter(function (p) { return p.role === 'backstabber'; }).map(function (p) { return p.i; });
    return [];
  }

  function endFirezone(state, side) {
    state.over = true;
    state.winnerSide = side;
    state.winners = firezoneWinners(state, side);
    state.winner = state.winners.length ? state.winners[0] : null;
    state.players.forEach(function (p) { if (p.role) p.roleRevealed = true; });
    var label = side === 'boss' ? '老板 / 护航阵营' : side === 'gear' ? '全装哥阵营' :
      side === 'nameless' ? '无名' : side === 'backstabber' ? '背刺鼠' : '无阵营';
    log(state, '🏆 烽火地带结束：' + label + '获胜！所有身份公开。');
    return true;
  }

  function checkFirezoneWin(state) {
    if (state.mode !== 'firezone' || !state.rolesAssigned || state.over) return false;
    var live = state.players.filter(function (p) { return p.alive; });
    var back = live.filter(function (p) {
      return p.role === 'backstabber' && p.killCount >= p.killGoal;
    })[0];
    if (back) return endFirezone(state, 'backstabber');
    if (live.length === 1 && live[0].role === 'backstabber' && state.players.length >= 6) {
      return endFirezone(state, 'backstabber');
    }
    if (live.length === 1 && live[0].role === 'nameless') return endFirezone(state, 'nameless');
    var boss = state.players.filter(function (p) { return p.role === 'boss'; })[0];
    var gearAlive = live.some(function (p) { return p.role === 'gear'; });
    if (boss && !boss.alive && gearAlive) return endFirezone(state, 'gear');
    var outsiders = live.filter(function (p) { return p.role !== 'boss' && p.role !== 'escort'; });
    var bossSideAlive = live.some(function (p) { return p.role === 'boss' || p.role === 'escort'; });
    if (!outsiders.length && bossSideAlive) return endFirezone(state, 'boss');
    return false;
  }


  function resolveDyingExhausted(state) {
    var pd = state.pending;
    var who = pd.who;
    var more = (pd.more || []).slice();
    var p = state.players[who];
    state.pending = null;
    p.alive = false;
    p.hp = 0;
    state.discard = state.discard.concat(p.hand);
    p.hand = [];
    if (p.safe && p.safe.length) {
      state.discard = state.discard.concat(p.safe);
      p.safe = [];
    }
    discardEquipment(state, p);
    log(state, '☠ ' + p.name + ' 无人施救，出局。');
    if (p.killedBy != null && p.killedBy !== who && state.players[p.killedBy]) {
      maybeJimmyPromote(state, p.killedBy);
    }
    if (state.tangxiao && (state.tangxiao.from === p.i || state.tangxiao.to === p.i)) {
      log(state, '😊 唐笑的对象离场，相互攻击限制解除。');
      state.tangxiao = null;
    }
    if (state.milkDragon && state.milkDragon.active && state.milkDragon.from === p.i) {
      var md = state.players[state.milkDragon.to];
      if (md) {
        if (state.milkDragon.copiedKey && md.copiedSkills) {
          md.copiedSkills.forEach(function (c) {
            if (c.key === state.milkDragon.copiedKey && c.idx === state.milkDragon.copiedIdx) c.disabled = false;
          });
        } else {
          md.disabledSkills[state.milkDragon.skillIndex] = false;
        }
        log(state, '🐉 奶娃生命彻底归零，「谁是奶龙」失效，' + md.name + ' 被封印的技能恢复。');
      }
      state.milkDragon.active = false;
    }
    if (state.mode === 'firezone' && state.rolesAssigned) {
      var killer = p.killedBy;
      if (killer != null && killer !== who && state.players[killer]) {
        state.players[killer].killCount = (state.players[killer].killCount || 0) + 1;
        log(state, '🗡 ' + state.players[killer].name + ' 亲手使 ' + p.name + ' 生命归零（击杀 ' +
          state.players[killer].killCount + (state.players[killer].role === 'backstabber' ? '/' + state.players[killer].killGoal : '') + '）。');
      }
      if (p.role) {
        p.roleRevealed = true;
        log(state, '🂠 ' + p.name + ' 身份公开：' + ROLE_INFO[p.role].name + '。');
      }
      if (checkFirezoneWin(state)) return;
      var fzLeft = alive(state);
      if (fzLeft.length <= 1) { endFirezone(state, null); return; }
      if (more.length) { startDyingBatch(state, more); return; }
      if (state.current === who) nextTurn(state);
      return;
    }
    var left = alive(state);
    if (left.length <= 1) {
      state.over = true;
      state.winner = left.length ? left[0].i : null;
      /* 同一批伤害中已经归零、但还没轮到的玩家也一并结算出局 */
      state.players.forEach(function (q) {
        if (q.alive && q.hp <= 0 && q.i !== state.winner) {
          q.alive = false;
          q.hp = 0;
          state.discard = state.discard.concat(q.hand);
          q.hand = [];
          if (q.safe && q.safe.length) {
            state.discard = state.discard.concat(q.safe);
            q.safe = [];
          }
          discardEquipment(state, q);
        }
      });
      log(state, '🏆 游戏结束：' + (left.length ? left[0].name + ' 获胜！' : '无人生还。'));
      return;
    }
    if (more.length) { startDyingBatch(state, more); return; }
    if (state.current === who) nextTurn(state);
  }

  /* ---------- 伤害（含人物技能） ---------- */
  function applyDamage(state, target, dmg, countAsHit, deferDying, source, sourceCard) {
    state.lastDamageApplied = false;
    if (dmg <= 0) return false;
    var p = state.players[target];
    if (source != null && linkedPair(state, source, target)) {
      log(state, '😊 唐笑生效：' + state.players[source].name + ' 对 ' + p.name + ' 的伤害被无视。');
      return false;
    }
    if (hasCharSkill(p, 'bocchi', 0)) {
      if (p.bocchiRound !== state.round) {
        p.bocchiRound = state.round;
        p.bocchiHits = 0;
      }
      if (state.round % 2 === 1 && p.bocchiHits >= 2) {
        log(state, '🎸 后藤一里的社恐患者生效：本轮已承受 2 次伤害，本次伤害无效。');
        return false;
      }
    }
    if (source != null && sourceCard && hasCharSkill(state.players[source], 'bocchi', 1) && state.players[source].hp === 1) {
      dmg += 1;
      log(state, '🎸 后藤一里生命为 1，吉他英雄令本次伤害 +1。');
    }
    var songBonus = songlaiBonus(state, source, sourceCard, dmg);
    if (songBonus) {
      dmg += 1;
      log(state, '🎵 松籁响起之时命中红色区域：本张伤害牌 +1。');
    }
    if (hasEquip(p, 'special', KIND.DOG) && p.dogGuardRound !== state.round) {
      p.dogGuardRound = state.round;
      log(state, '🐶 ' + p.name + ' 的狗哥效果生效，无视了本次生命损失。');
      return false;
    }
    var bonusLoss = Math.min(p.bonusHp || 0, dmg);
    p.bonusHp = Math.max(0, (p.bonusHp || 0) - bonusLoss);
    var hpLoss = dmg - bonusLoss;
    p.hp = Math.max(0, p.hp - hpLoss);
    p.killedBy = p.hp <= 0 ? (source != null ? source : null) : null;
    state.lastDamageApplied = true;
    if (hasCharSkill(p, 'bocchi', 0) && state.round % 2 === 1) p.bocchiHits++;
    afterDamageWeapons(state, source, sourceCard);
    if (bonusLoss && hpLoss) {
      log(state, p.name + ' 受到 ' + dmg + ' 点伤害：额外生命 -' + bonusLoss + '，生命 -' + hpLoss +
        '，剩 ' + p.hp + '/' + p.maxHp + ' 血。');
    } else if (bonusLoss) {
      log(state, p.name + ' 受到 ' + dmg + ' 点伤害，由额外生命承受，额外生命剩 ' + p.bonusHp + '。');
    } else {
      log(state, p.name + ' 受到 ' + dmg + ' 点伤害，剩 ' + p.hp + '/' + p.maxHp + ' 血。');
    }
    noteHpLoss(state, p);
    noteNikolaLifeLoss(state, p, hpLoss);

    if (source !== undefined && source !== null && source !== target) {
      var src = state.players[source];
      if (src && hasEquip(src, 'weapon', KIND.GRASS)) {
        src.grassDamage = (src.grassDamage || 0) + dmg;
        while (src.grassDamage >= 5) {
          src.grassDamage -= 5;
          src.hand.push(makeCard(KIND.WUXIANG));
          log(state, '🌾 ' + src.name + ' 的薙草之稻光累计造成 5 点生命损失，获得 1 张【无想的一刀】。');
        }
      }
    }

    // 塞 · 技能一：每累计 2 点伤害立刻摸 1 张
    if (hasCharSkill(p, 'sai', 0)) {
      p.dmgAcc += dmg;
      while (p.dmgAcc >= 3) {
        p.dmgAcc -= 3;
        var got = draw(state, p, 1);
        if (got) log(state, '『塞』受伤累计 3 点 → 摸 1 张牌。');
      }
    }
    // 塞 · 技能二：每累计 4 次有效攻击获得 1 张【蛋】
    var hitCount = countAsHit === true ? 1 : (Number(countAsHit) || 0);
    if (hasCharSkill(p, 'sai', 1) && hitCount > 0) {
      p.hitAcc += hitCount;
      while (p.hitAcc >= 4) {
        p.hitAcc -= 4;
        p.hand.push(makeCard(KIND.DAN));
        log(state, '『塞』累计受到 4 次攻击 → 获得 1 张【蛋】。');
      }
    }

    if (p.hp <= 0 && hasEquip(p, 'special', KIND.PENGUIN) && p.penguinCd === 0) {
      p.hp = 1;
      p.penguinCd = 2;
      p.killedBy = null;
      log(state, '🐧 ' + p.name + ' 的企鹅高松灯触发，生命从 0 回复到 1；进入冷却，下下一个自己回合再次生效。');
      return false;
    }
    if (p.hp <= 0) {
      if (tryRevive(state, p)) return false;
      if (deferDying) return true;
      startDying(state, target);
      return true;
    }
    return false;
  }

  function finishAttack(state) {
    if (state.over) return;
    state.pending = null;
  }

  /* ---------- 出牌 ---------- */
  function playJi(state, me, card, target, asMi) {
    removeCard(state, me, card.id);
    var firstJi = state.jiPlayed === 0;
    var thunder = hasEquip(me, 'weapon', KIND.THUNDER) && firstJi;
    state.jiPlayed += thunder ? 2 : 1;
    if (firstJi) me.thunderFirstUsed = 1;
    log(state, me.name + (asMi ? ' 把【米】当【鸡】打出 → ' : ' 打出【鸡】→ ') + state.players[target].name +
      (thunder ? '（飞雷之弦振：本回合第一张【鸡】视为 2 张【鸡】）' : ''));
    if (!asMi && hasCharSkill(me, 'yangguo', 1)) {
      me.yangJiPlayed += thunder ? 2 : 1;
      while (me.yangJiPlayed >= 2) {
        me.yangJiPlayed -= 2;
        me.hand.push(makeCard(KIND.JI));
        log(state, '🗡 ' + me.name + ' 每主动打出 2 张【鸡】，获得 1 张【鸡】。');
      }
    }
    if (thunder) {
      state.lastPlay = { kind: KIND.JI, from: me.i, to: target, asJiwang: true };
      state.pending = { type: 'jiwangMi', from: me.i, to: target, miUsed: 0, decider: target, thunder: true, card: card };
    } else {
      state.lastPlay = { kind: KIND.JI, from: me.i, to: target };
      state.pending = { type: 'mi', kind: KIND.JI, from: me.i, to: target, decider: target, card: card };
    }
  }

  function playJiMulti(state, me, card, targets) {
    removeCard(state, me, card.id);
    var firstJi = state.jiPlayed === 0;
    var thunder = hasEquip(me, 'weapon', KIND.THUNDER) && firstJi;
    state.jiPlayed += thunder ? 2 : 1;
    if (firstJi) me.thunderFirstUsed = 1;
    log(state, me.name + ' 打出【鸡】→ ' + targets.map(function (i) { return state.players[i].name; }).join('、') +
      (thunder ? '（飞雷之弦振：本回合第一张【鸡】视为 2 张【鸡】）' : ''));
    if (thunder) {
      state.lastPlay = { kind: KIND.JI, from: me.i, to: targets[0], targets: targets, asJiwang: true };
      state.pending = {
        type: 'jiMulti', kind: KIND.JI, from: me.i, to: targets[0],
        targets: targets, pos: 0, decider: targets[0],
        jiwang: true, thunder: true, miUsed: 0, damageList: [], card: card
      };
    } else {
      state.lastPlay = { kind: KIND.JI, from: me.i, to: targets[0], targets: targets };
      state.pending = {
        type: 'jiMulti', kind: KIND.JI, from: me.i, to: targets[0],
        targets: targets, hits: [], pos: 0, decider: targets[0], card: card
      };
    }
  }

  function advanceJiMulti(state, pd) {
    pd.pos++;
    pd.miUsed = 0;
    if (pd.pos < pd.targets.length) {
      pd.decider = pd.targets[pd.pos];
      return;
    }
    var attacker = state.players[pd.from];
    state.pending = null;
    var dying = [];
    var didDamage = false;
    pd.targets.forEach(function (t, idx) {
      var dmg = pd.jiwang ? (pd.damageList[idx] || 0) : jiDamage(attacker);
      if (dmg > 0 && applyDamage(state, t, dmg, pd.thunder ? 2 : true, true, pd.from, pd.card)) dying.push(t);
      if (state.lastDamageApplied) didDamage = true;
    });
    noteNikolaNoDamage(state, pd.from, pd.card, didDamage);
    if (dying.length) startDyingBatch(state, dying);
  }

  function respondJiMulti(state, use) {
    var pd = state.pending;
    var p = state.players[pd.decider];
    if (pd.jiwang) {
      if (use) {
        var pickedJ = takeDodgeCard(state, p);
        if (!pickedJ) return { ok: false, error: '你没有【米】（乔可用【鸡】代替）。' };
        removeCard(state, p, pickedJ.card.id);
        pd.miUsed++;
        log(state, p.name + ' ' + (pickedJ.asMi ? '把【鸡】当【米】打出' : '打出【米】') +
          '，对飞雷的两张鸡伤害 -1（第 ' + pd.miUsed + ' 张）。');
        if (pd.miUsed >= 2) {
          pd.damageList.push(0);
          log(state, p.name + ' 完全挡住了这次飞雷的两张鸡。');
          advanceJiMulti(state, pd);
          return { ok: true };
        }
        if (!canDodge(p)) {
          pd.damageList.push(2 - pd.miUsed);
          advanceJiMulti(state, pd);
          return { ok: true };
        }
        return { ok: true };
      }
      pd.damageList.push(2 - pd.miUsed);
      advanceJiMulti(state, pd);
      return { ok: true };
    }

    if (use) {
      var picked = takeDodgeCard(state, p);
      if (!picked) return { ok: false, error: '你没有【米】（乔可用【鸡】代替）。' };
      removeCard(state, p, picked.card.id);
      log(state, p.name + ' ' + (picked.asMi ? '把【鸡】当【米】打出' : '打出【米】') + '，规避了双目标鸡。');
    } else {
      pd.hits.push(p.i);
      log(state, p.name + ' 没有躲开双目标鸡。');
    }
    pd.pos++;
    if (pd.pos < pd.targets.length) {
      pd.decider = pd.targets[pd.pos];
      return { ok: true };
    }
    var hits = pd.hits.slice();
    state.pending = null;
    var dying = [];
    hits.forEach(function (t) {
      if (applyDamage(state, t, jiDamage(state.players[pd.from]), true, true, pd.from, pd.card)) dying.push(t);
    });
    if (dying.length) startDyingBatch(state, dying);
    return { ok: true };
  }

  function playJiwang(state, me, card, target) {
    removeCard(state, me, card.id);
    state.jiwangPlayed++;
    log(state, me.name + ' 打出【鸡王】→ ' + state.players[target].name + '（可出【米】减伤）');
    state.lastPlay = { kind: KIND.JIWANG, from: me.i, to: target };
    state.pending = { type: 'jiwangMi', from: me.i, to: target, miUsed: 0, decider: target };
  }

  function playDan(state, me, card) {
    removeCard(state, me, card.id);
    var before = me.hp;
    me.hp = Math.min(me.maxHp, me.hp + 1);
    me.killedBy = null;
    log(state, me.name + ' 打出【蛋】，回复 ' + (me.hp - before) + ' 点生命（' + me.hp + '/' + me.maxHp + '）。');
    state.lastPlay = { kind: KIND.DAN, from: me.i, to: me.i };
  }

  function otherAliveInOrder(state, me) {
    var out = [];
    for (var k = 1; k < state.players.length; k++) {
      var idx = (me.i + k) % state.players.length;
      if (state.players[idx].alive) out.push(idx);
    }
    return out;
  }

  /* ---------- 功能牌 ---------- */
  function playTiandong(state, me, card) {
    removeCard(state, me, card.id);
    var targets = otherAliveInOrder(state, me);
    var queue = targets.filter(function (i) { return canPlayJi(state.players[i]); });
    log(state, me.name + ' 打出【天动万象】—— 其他所有玩家需打出【鸡】闪避，否则受到 2 点伤害！');
    state.lastPlay = { kind: KIND.TIANDONG, from: me.i, to: null, targets: targets };
    if (!targets.length) return;
    state.pending = {
      type: 'tiandong', from: me.i, targets: targets, queue: queue,
      pos: 0, decider: queue.length ? queue[0] : -1, avoided: [], card: card
    };
    if (!queue.length) resolveTiandong(state);
  }

  function resolveTiandong(state) {
    var pd = state.pending;
    var targets = pd.targets.slice();
    var avoided = pd.avoided.slice();
    state.pending = null;
    var dying = [];
    var didDamage = false;
    targets.forEach(function (t) {
      if (avoided.indexOf(t) >= 0) return;
      var p = state.players[t];
      if (!p.alive) return;
      log(state, p.name + ' 未能闪避天动万象。');
      if (applyDamage(state, t, 2, true, true, pd.from, pd.card)) dying.push(t);
      if (state.lastDamageApplied) didDamage = true;
    });
    noteNikolaNoDamage(state, pd.from, pd.card, didDamage);
    if (dying.length) startDyingBatch(state, dying);
  }

  function playWuxiang(state, me, card, targets) {
    removeCard(state, me, card.id);
    log(state, me.name + ' 打出【无想的一刀】→ ' +
      targets.map(function (t) { return state.players[t].name; }).join('、') + '，各受 1 点伤害。');
    state.lastPlay = { kind: KIND.WUXIANG, from: me.i, to: targets[0], targets: targets };
    var dying = [];
    var didDamage = false;
    targets.forEach(function (t) {
      if (applyDamage(state, t, 1, true, true, me.i, card)) dying.push(t);
      if (state.lastDamageApplied) didDamage = true;
    });
    noteNikolaNoDamage(state, me.i, card, didDamage);
    if (dying.length) startDyingBatch(state, dying);
  }

  function playAnemo(state, me, card) {
    removeCard(state, me, card.id);
    state.lastPlay = { kind: KIND.ANEMO, from: me.i, to: null };
    log(state, '🌪 ' + me.name + ' 打出【风神的祝福】：所有人立刻摸 1 张牌（出牌人先摸）。');
    for (var k = 0; k < state.players.length; k++) {
      var q = state.players[(me.i + k) % state.players.length];
      if (!q.alive) continue;
      var got = draw(state, q, 1);
      if (got) log(state, '🌪 ' + q.name + ' 摸 1 张。');
    }
  }

  function playKokomi(state, me, card) {
    removeCard(state, me, card.id);
    state.lastPlay = { kind: KIND.KOKOMI, from: me.i, to: me.i };
    var got = draw(state, me, 2);
    log(state, '🌊 ' + me.name + ' 打出【心海的妙计】，摸 ' + got + ' 张牌。');
  }

  function playAranara(state, me, card, target) {
    removeCard(state, me, card.id);
    var p = state.players[target];
    state.lastPlay = { kind: KIND.ARANARA, from: me.i, to: target };
    var got = draw(state, p, 2);
    log(state, '🌱 ' + me.name + ' 打出【兰那罗的馈赠】，' + p.name + ' 立刻摸 ' + got + ' 张牌。');
  }

  function playMoon(state, me, card) {
    removeCard(state, me, card.id);
    var pool = FUNCTION_KINDS.filter(function (k) { return k !== KIND.MOON; });
    var kind = pool[Math.floor(state.rng() * pool.length)];
    var bonus = makeCard(kind);
    me.hand.push(bonus);
    me.hand.push(makeCard(KIND.JI));
    state.lastPlay = { kind: KIND.MOON, from: me.i, to: me.i };
    log(state, '🌙 ' + me.name + ' 打出【月神的祝福】，获得 1 张【' + NAME[kind] + '】和 1 张【鸡】。');
  }

  function playDelusion(state, me, card, attacker, target) {
    removeCard(state, me, card.id);
    var a = state.players[attacker];
    var b = state.players[target];
    state.lastPlay = { kind: KIND.DELUSION, from: me.i, to: target, targets: [attacker, target] };
    var ji = firstOf(state, a, KIND.JI);
    if (!ji && isFlex(a)) ji = firstOf(state, a, KIND.MI);
    if (!ji) {
      log(state, '👁 ' + me.name + ' 打出【邪眼】，指定 ' + a.name + ' 对 ' + b.name + ' 出【鸡】；' +
        a.name + ' 没有【鸡】，扣除 1 点生命。');
      loseHp(state, a.i, 1, '邪眼：无法打出【鸡】');
      return;
    }
    var asMi = ji.kind === KIND.MI;
    removeCard(state, a, ji.id);
    log(state, '👁 ' + me.name + ' 打出【邪眼】，指定 ' + a.name + ' 对 ' + b.name + ' 打出一张' +
      (asMi ? '【米】（乔子视为鸡）' : '【鸡】') + '。');
    state.lastPlay = { kind: KIND.JI, from: a.i, to: b.i, delusionBy: me.i };
    state.pending = { type: 'mi', kind: KIND.JI, from: a.i, to: b.i, decider: b.i, delusionBy: me.i };
  }

  function destroyEquipment(state, p, slot) {
    if (!p.equipment || !p.equipment[slot]) return null;
    var card = p.equipment[slot];
    p.equipment[slot] = null;
    state.discard.push(card);
    if (card.kind === KIND.ZHONGLI) {
      p.maxHp = Math.max(1, p.maxHp - 1);
      p.hp = Math.min(p.hp, p.maxHp);
    }
    if (card.kind === KIND.GRASS) p.grassDamage = 0;
    if (card.kind === KIND.PENGUIN) p.penguinCd = 0;
    log(state, '👁 ' + p.name + ' 的【' + NAME[card.kind] + '】被摧毁，进入弃牌堆。');
    return card;
  }

  function playVision(state, me, card, target) {
    var p = state.players[target];
    var slots = ['weapon', 'support', 'special'].filter(function (slot) {
      return p.equipment && p.equipment[slot];
    });
    if (!slots.length) return { ok: false, error: '目标没有可以摧毁的装备。' };
    removeCard(state, me, card.id);
    state.lastPlay = { kind: KIND.VISION, from: me.i, to: target };
    state.pending = { type: 'visionPick', from: me.i, to: target, slots: slots, decider: me.i };
    log(state, '👁 ' + me.name + ' 打出【眼狩令】，指定 ' + p.name + '，选择一件装备摧毁。');
    return { ok: true };
  }

  function resolveVisionPick(state, slot) {
    var pd = state.pending;
    var p = state.players[pd.to];
    if (!pd.slots || pd.slots.indexOf(slot) < 0) return { ok: false, error: '请选择目标已有装备的栏位。' };
    state.pending = null;
    destroyEquipment(state, p, slot);
    return { ok: true };
  }


  function playDaobao(state, me, card, target) {
    removeCard(state, me, card.id);
    var victim = state.players[target];
    log(state, me.name + ' 打出【盗宝鼬】→ ' + victim.name);
    state.lastPlay = { kind: KIND.DAOBAO, from: me.i, to: target };
    if (victim.hand.length <= 2) {
      var all = victim.hand.splice(0, victim.hand.length);
      for (var k = 0; k < all.length; k++) me.hand.push(all[k]);
      for (var kl = 0; kl < all.length; kl++) noteCardLost(state, victim);
      log(state, me.name + ' 从 ' + victim.name + ' 的手牌中盲抽走 ' + all.length + ' 张。');
      return;
    }
    state.pending = {
      type: 'daobaoPick', from: me.i, to: target, count: 2,
      decider: me.i, handSize: victim.hand.length
    };
  }

  function respondDaobaoPick(state, indices) {
    var pd = state.pending;
    var me = state.players[pd.from];
    var victim = state.players[pd.to];
    var need = Math.min(pd.count, victim.hand.length);
    if (!Array.isArray(indices) || indices.length !== need) {
      return { ok: false, error: '请选择 ' + need + ' 张手牌。' };
    }
    var seen = {}, cards = [];
    for (var i = 0; i < indices.length; i++) {
      var idx = indices[i];
      if (typeof idx !== 'number' || !isFinite(idx) || Math.floor(idx) !== idx ||
          idx < 0 || idx >= victim.hand.length || seen[idx]) {
        return { ok: false, error: '盲选位置无效。' };
      }
      seen[idx] = true;
    }
    var sorted = indices.slice().sort(function (a, b) { return b - a; });
    for (var k = 0; k < sorted.length; k++) cards.push(victim.hand.splice(sorted[k], 1)[0]);
    for (var m = 0; m < cards.length; m++) me.hand.push(cards[m]);
    for (var cl = 0; cl < cards.length; cl++) noteCardLost(state, victim);
    state.pending = null;
    log(state, me.name + ' 从 ' + victim.name + ' 的手牌中盲选走 ' + need + ' 张。');
    return { ok: true };
  }

  function playRuotuo(state, me, card, target) {
    removeCard(state, me, card.id);
    if (card.ephemeral) state.discard = state.discard.filter(function (c) { return c.id !== card.id; });
    log(state, me.name + ' 对 ' + state.players[target].name + ' 使用【若陀鸡王】（2 点伤害，可出【米】减伤）');
    state.lastPlay = { kind: KIND.RUOTUO, from: me.i, to: target };
    state.pending = {
      type: 'ruotuoMi', from: me.i, to: target, baseDamage: 2,
      miUsed: 0, decider: target, card: card
    };
  }

  /* ---------- 响应 ---------- */
  function takeDodgeCard(state, player) {
    var c = firstOf(state, player, KIND.MI);
    if (c) return { card: c, asMi: false };
    if (isFlex(player)) {
      c = firstOf(state, player, KIND.JI);
      if (c) return { card: c, asMi: true };
    }
    return null;
  }

  function takeJiCard(state, player) {
    var c = firstOf(state, player, KIND.JI);
    if (c) return { card: c, asMi: false };
    if (isFlex(player)) {
      c = firstOf(state, player, KIND.MI);
      if (c) return { card: c, asMi: true };
    }
    return null;
  }

  function respondTiandong(state, use) {
    var pd = state.pending;
    var p = state.players[pd.decider];
    if (use) {
      var picked = takeJiCard(state, p);
      if (!picked) return { ok: false, error: '你没有【鸡】可以闪避。' };
      removeCard(state, p, picked.card.id);
      pd.avoided.push(p.i);
      log(state, p.name + ' ' + (picked.asMi ? '把【米】当【鸡】打出' : '打出【鸡】') + '，闪避了天动万象。');
    } else {
      log(state, p.name + ' 放弃闪避天动万象。');
    }
    pd.pos++;
    if (pd.pos < pd.queue.length) {
      pd.decider = pd.queue[pd.pos];
    } else {
      resolveTiandong(state);
    }
    return { ok: true };
  }

  function noteQuasiHit(state, from, count) {
    var p = state.players[from];
    if (!p || !hasCharSkill(p, 'hongmao', 1)) return;
    p.quasiHits += (count || 1);
    while (p.quasiHits >= 2) {
      p.quasiHits -= 2;
      var got = draw(state, p, 1);
      if (got) log(state, '🏹 ' + p.name + ' 发动准神（累计 2 张伤害鸡），摸 1 张牌。');
    }
  }

  function respondMi(state, pd, use) {
    var target = state.players[pd.to];
    var picked = null;
    if (use) {
      picked = takeDodgeCard(state, target);
      if (!picked) return { ok: false, error: '你没有【米】（乔子可用【鸡】代替）。' };
      removeCard(state, target, picked.card.id);
    }
    var label = picked ? (picked.asMi ? '把【鸡】当【米】打出' : '打出【米】') : '';

    if (pd.type === 'mi') {
      if (use) {
        log(state, target.name + ' ' + label + '，规避了这次伤害。');
        noteNikolaNoDamage(state, pd.from, pd.card, false);
        finishAttack(state);
      } else {
        state.pending = null;
        applyDamage(state, pd.to, jiDamage(state.players[pd.from]), true, false, pd.from, pd.card);
        if (state.lastDamageApplied) noteQuasiHit(state, pd.from);
        noteNikolaNoDamage(state, pd.from, pd.card, state.lastDamageApplied);
      }
      return { ok: true };
    }

    var base = pd.type === 'ruotuoMi' ? (pd.baseDamage || 2) : 2;
    if (use) {
      pd.miUsed++;
      log(state, target.name + ' ' + label + '（第 ' + pd.miUsed + ' 张），伤害 -1。');
      if (pd.miUsed >= base) {
        state.pending = null;
        log(state, target.name + ' 用【米】完全挡住了这次伤害。');
        noteNikolaNoDamage(state, pd.from, pd.card, false);
        return { ok: true };
      }
      if (!canDodge(target)) {
        state.pending = null;
        var remain = base - pd.miUsed;
        if (remain > 0) {
          applyDamage(state, pd.to, remain, pd.thunder ? 2 : true, false, pd.from, pd.card);
          if (pd.thunder && state.lastDamageApplied) noteQuasiHit(state, pd.from, 2);
        }
        noteNikolaNoDamage(state, pd.from, pd.card, state.lastDamageApplied);
        return { ok: true };
      }
      return { ok: true };
    }

    var dmg = base - pd.miUsed;
    state.pending = null;
    if (dmg > 0) {
      applyDamage(state, pd.to, dmg, pd.thunder ? 2 : true, false, pd.from, pd.card);
      if (pd.thunder && state.lastDamageApplied) noteQuasiHit(state, pd.from, 2);
    } else {
      state.lastDamageApplied = false;
      log(state, target.name + ' 用【米】完全挡住了这次伤害。');
    }
    noteNikolaNoDamage(state, pd.from, pd.card, state.lastDamageApplied);
    return { ok: true };
  }

  function respondDying(state, use) {
    var pd = state.pending;
    var who = state.players[pd.decider];
    if (use) {
      var dan = firstOf(state, who, KIND.DAN);
      if (!dan) return { ok: false, error: '没有【蛋】。' };
      removeCard(state, who, dan.id);
      var dying = state.players[pd.who];
      var more = (pd.more || []).slice();
      dying.hp = 1;
      dying.killedBy = null;
      state.pending = null;
      log(state, who.i === pd.who ? (who.name + ' 打出【蛋】自救，回到 1 血！')
        : (who.name + ' 打出【蛋】救回 ' + dying.name + '，' + dying.name + ' 回到 1 血！'));
      if (more.length) startDyingBatch(state, more);
      return { ok: true };
    }
    log(state, who.name + ' 没有出手相救。');
    advanceDying(state);
    return { ok: true };
  }

  /* ---------- 回合流转 ---------- */
  function nextTurn(state) {
    if (state.over) return;
    var from = state.current;
    if (state.tangxiao && state.tangxiao.to === from && state.tangxiao.createdTurn !== state.turnCount) {
      log(state, '😊 唐笑的相互攻击限制到期解除。');
      state.tangxiao = null;
    }
    var next = from;
    for (var k = 1; k <= state.players.length; k++) {
      var idx = (from + k) % state.players.length;
      if (state.players[idx].alive) { next = idx; break; }
    }
    state.current = next;
    /* 一轮从本局第一个行动者开始；有人出局后从其后第一个存活者开始 */
    var anchor = state.roundStart != null ? state.roundStart : from;
    if (!state.players[anchor] || !state.players[anchor].alive) {
      for (var ra = 0; ra < state.players.length; ra++) {
        var ri = (anchor + ra) % state.players.length;
        if (state.players[ri].alive) { anchor = ri; break; }
      }
    }
    if (next === anchor) {
      state.round = (state.round || 1) + 1;
      state.roundStart = anchor;
    }
    state.turnCount++;
    beginTurn(state);
  }

  function endTurn(state, me, discardIds, dreamDiscardIds) {
    var limit = handLimitOf(me);
    var dreamIds = [];
    var dreamSeen = {};

    /* 庄周 · 梦蝶：先验证，再和手牌上限弃牌一起结算，避免非法操作改到一半 */
    if (dreamDiscardIds !== undefined && dreamDiscardIds !== null) {
      if (!Array.isArray(dreamDiscardIds)) {
        return { ok: false, error: '梦蝶弃牌选择无效。' };
      }
      if (dreamDiscardIds.length && !hasCharSkill(me, 'zhuangzi', 0)) {
        return { ok: false, error: '只有庄周可以发动梦蝶。' };
      }
      for (var m = 0; m < dreamDiscardIds.length; m++) {
        var did = dreamDiscardIds[m];
        if (typeof did !== 'string' || dreamSeen[did]) {
          return { ok: false, error: '梦蝶弃牌选择无效。' };
        }
        var dfound = null;
        for (var dh = 0; dh < me.hand.length; dh++) {
          if (me.hand[dh].id === did) { dfound = me.hand[dh]; break; }
        }
        if (!dfound) return { ok: false, error: '梦蝶弃牌选择无效。' };
        dreamSeen[did] = true;
        dreamIds.push(did);
      }
    }

    var excess = me.hand.length - dreamIds.length - limit;
    var ids = [];
    if (excess > 0) {
      if (discardIds !== undefined && discardIds !== null) {
        if (!Array.isArray(discardIds)) {
          return { ok: false, error: '弃牌选择无效。', needDiscard: excess };
        }
        if (discardIds.length !== excess) {
          return { ok: false, error: '需要弃掉 ' + excess + ' 张牌。', needDiscard: excess };
        }
        var seen = {};
        for (var d = 0; d < discardIds.length; d++) {
          var id = discardIds[d];
          if (typeof id !== 'string' || seen[id] || dreamSeen[id]) {
            return { ok: false, error: '弃牌选择无效。', needDiscard: excess };
          }
          var found = null;
          for (var h = 0; h < me.hand.length; h++) {
            if (me.hand[h].id === id) { found = me.hand[h]; break; }
          }
          if (!found) return { ok: false, error: '弃牌选择无效。', needDiscard: excess };
          seen[id] = true;
          ids.push(id);
        }
      } else if (me.isAI) {
        /* 电脑或超时托管：自动随机弃牌（不碰梦蝶已选中的牌） */
        var pool = me.hand.filter(function (c) { return !dreamSeen[c.id]; }).map(function (c) { return c.id; });
        for (var i = 0; i < excess; i++) {
          var j = Math.floor(state.rng() * pool.length);
          ids.push(pool.splice(j, 1)[0]);
        }
      } else {
        return { ok: false, error: '手牌超过上限，需要先选择弃牌。', needDiscard: excess };
      }
    }

    if (dreamIds.length) {
      var dreamNames = [];
      for (var k = 0; k < dreamIds.length; k++) {
        var dc = removeCard(state, me, dreamIds[k]);
        if (dc) dreamNames.push(NAME[dc.kind]);
      }
      me.dreamBonus = dreamIds.length + 1;
      log(state, me.name + ' 发动梦蝶，弃掉【' + dreamNames.join('】【') +
        '】，下次轮到自己时额外摸 ' + me.dreamBonus + ' 张。');
    }

    if (ids.length) {
      var discarded = [];
      for (var n = 0; n < ids.length; n++) {
        var c = removeCard(state, me, ids[n]);
        if (c) discarded.push(NAME[c.kind]);
      }
      log(state, me.name + ' 手牌超上限（' + limit + '），弃掉【' + discarded.join('】【') + '】。');
    }
    if (hasCharSkill(me, 'oyasumi', 0) && !firstOf(state, me, KIND.JI)) {
      var extra = draw(state, me, 2);
      log(state, '🏀 ' + me.name + ' 发动急停跳投（手中无鸡），摸 ' + extra + ' 张牌。');
    }
    log(state, me.name + ' 结束回合。');
    nextTurn(state);
    return { ok: true };
  }

  /* ---------- 主动技能 ---------- */
  function moveSafe(state, who, cardId, toHand) {
    var p = state.players[who];
    if (!p || !hasCharSkill(p, 'shudi', 0)) return { ok: false, error: '只有鼠天帝可以使用保险箱。' };
    if (!p.alive) return { ok: false, error: '你已经出局。' };
    if (who !== state.current || state.phase !== 'play' || state.pending) {
      return { ok: false, error: '现在不能整理保险箱。' };
    }
    if (toHand) {
      for (var i = 0; i < p.safe.length; i++) {
        if (p.safe[i].id === cardId) {
          p.hand.push(p.safe.splice(i, 1)[0]);
          log(state, p.name + ' 从保险箱取回 1 张牌（' + p.safe.length + '/2）。');
          return { ok: true };
        }
      }
      return { ok: false, error: '保险箱里没有这张牌。' };
    }
    if (p.safe.length >= 2) return { ok: false, error: '保险箱最多只能放 2 张牌。' };
    for (var h = 0; h < p.hand.length; h++) {
      if (p.hand[h].id === cardId) {
        p.safe.push(p.hand.splice(h, 1)[0]);
        log(state, p.name + ' 将 1 张手牌放入保险箱（' + p.safe.length + '/2）。');
        return { ok: true };
      }
    }
    return { ok: false, error: '手里没有这张牌。' };
  }

  function hajimeSwap(state, who, ownIds, target) {
    var p = state.players[who];
    if (!p || !p.alive || !hasCharSkill(p, 'hajime', 0)) {
      return { ok: false, error: '现在不能发动自由人。' };
    }
    if (p.hajimeUsed) return { ok: false, error: '本回合已经换过牌。' };
    if (who !== state.current || state.phase !== 'play' || state.pending) {
      return { ok: false, error: '现在不能换牌。' };
    }
    if (!Number.isInteger(target) || target === who || !state.players[target] || !state.players[target].alive) {
      return { ok: false, error: '请选择另一名存活玩家。' };
    }
    var t = state.players[target];
    if (!Array.isArray(ownIds) || ownIds.length !== 2 || ownIds[0] === ownIds[1]) {
      return { ok: false, error: '请选择自己的 2 张手牌。' };
    }
    if (t.hand.length < 2) return { ok: false, error: '对方手牌不足 2 张。' };
    var mine = [];
    for (var i = 0; i < ownIds.length; i++) {
      var found = null;
      for (var h = 0; h < p.hand.length; h++) if (p.hand[h].id === ownIds[i]) { found = p.hand[h]; break; }
      if (!found || mine.indexOf(found) >= 0) return { ok: false, error: '自己选中的手牌无效。' };
      mine.push(found);
    }
    var theirs = [];
    var pool = t.hand.slice();
    for (var k = 0; k < 2; k++) {
      var r = Math.floor(state.rng() * pool.length);
      theirs.push(pool.splice(r, 1)[0]);
    }
    mine.forEach(function (c) { p.hand.splice(p.hand.indexOf(c), 1); });
    theirs.forEach(function (c) { t.hand.splice(t.hand.indexOf(c), 1); p.hand.push(c); });
    mine.forEach(function (c) { t.hand.push(c); });
    p.hajimeUsed = 1;
    log(state, '🐱 ' + p.name + ' 发动自由人：与 ' + t.name + ' 盲换 2 张手牌（自己给出【' +
      mine.map(function (c) { return NAME[c.kind]; }).join('】【') + '】）。');
    return { ok: true };
  }

  function copyHandCard(state, who, cardId) {
    var p = state.players[who];
    if (!p || !hasCharSkill(p, 'xiaoxuan', 0)) return { ok: false, error: '只有小轩可以复制手牌。' };
    if (p.copiedThisTurn) return { ok: false, error: '本回合已经复制过一张牌。' };
    if (who !== state.current || state.phase !== 'play' || state.pending) {
      return { ok: false, error: '现在不能复制手牌。' };
    }
    for (var i = 0; i < p.hand.length; i++) {
      if (p.hand[i].id === cardId) {
        p.copiedThisTurn = 1;
        var copied = makeCard(p.hand[i].kind);
        p.hand.push(copied);
        log(state, p.name + ' 发动技术性人才，复制了 1 张【' + NAME[copied.kind] + '】。');
        return { ok: true };
      }
    }
    return { ok: false, error: '手里没有这张牌。' };
  }

  function flipCoin(state, who) {
    var p = state.players[who];
    if (!p || !hasCharSkill(p, 'xiaoxuan', 1)) return { ok: false, error: '只有小轩可以点蚊香。' };
    if (p.coinUsedThisTurn) return { ok: false, error: '本回合已经抛过硬币。' };
    if (who !== state.current || state.phase !== 'play' || state.pending) {
      return { ok: false, error: '现在不能抛硬币。' };
    }
    if (p.hp >= p.maxHp) return { ok: false, error: '生命值已满，点根蚊香不生效。' };
    p.coinUsedThisTurn = 1;
    p.lastCoin = state.rng() < 0.5 ? 1 : 2; // 1 正面香烟，2 反面打火机
    if (p.lastCoin === 1) {
      p.hp = Math.min(p.maxHp, p.hp + 1);
      log(state, '🚬 ' + p.name + ' 抛出硬币：正面香烟，回复 1 点生命（' + p.hp + '/' + p.maxHp + '）。');
    } else {
      log(state, '🔥 ' + p.name + ' 抛出硬币：反面打火机，没有回复生命。');
    }
    return { ok: true };
  }

  function resolveRatDice(state, who) {
    var p = state.players[who];
    if (!p || !hasCharSkill(p, 'shudi', 1)) return { ok: false, error: '只有鼠天帝可以掷低压高爆。' };
    if (!p.alive) return { ok: false, error: '你已经出局。' };
    if (p.ratRollsOwed <= 0) return { ok: false, error: '现在没有需要结算的生命骰。' };
    if (state.pending) return { ok: false, error: '先处理当前响应，再掷生命骰。' };
    if (state.over) return { ok: false, error: '游戏已结束。' };
    p.ratRollsOwed--;
    p.ratLastRoll = Math.floor(state.rng() * 6) + 1;
    if (p.ratLastRoll <= 2) {
      draw(state, p, 1);
      log(state, '🐝 ' + p.name + ' 低压高爆掷出 ' + p.ratLastRoll + '，摸 1 张牌。');
    } else {
      log(state, '🐝 ' + p.name + ' 低压高爆掷出 ' + p.ratLastRoll + '，没有摸牌。');
    }
    return { ok: true };
  }

  function equipCard(state, who, cardId) {
    var p = state.players[who];
    if (!p || !p.alive) return { ok: false, error: '你已经出局。' };
    if (who !== state.current || state.phase !== 'play' || state.pending) {
      return { ok: false, error: '现在不能装备牌。' };
    }
    var card = null;
    for (var i = 0; i < p.hand.length; i++) if (p.hand[i].id === cardId) card = p.hand[i];
    if (!card) return { ok: false, error: '手里没有这张牌。' };
    var type = EQUIP_TYPE[card.kind];
    if (!type) return { ok: false, error: '这张牌不能装备。' };
    if (!p.equipment) p.equipment = { weapon: null, support: null, special: null };
    var old = p.equipment[type];
    p.hand.splice(p.hand.indexOf(card), 1);
    if (old) state.discard.push(old);
    p.equipment[type] = card;

    if (old && old.kind === KIND.ZHONGLI && card.kind !== KIND.ZHONGLI) {
      p.maxHp = Math.max(1, p.maxHp - 1);
      p.hp = Math.min(p.hp, p.maxHp);
    }
    if (card.kind === KIND.ZHONGLI && (!old || old.kind !== KIND.ZHONGLI)) {
      p.maxHp += 1;
      p.hp = Math.min(p.maxHp, p.hp + 1);
    }
    if (card.kind === KIND.GRASS) p.grassDamage = 0;
    if (old && old.kind === KIND.GRASS && card.kind !== KIND.GRASS) p.grassDamage = 0;
    if (old && old.kind === KIND.PENGUIN && card.kind !== KIND.PENGUIN) p.penguinCd = 0;
    if (card.kind === KIND.PENGUIN) p.penguinCd = 0;
    log(state, p.name + ' 装备了' + (type === 'weapon' ? '武器' : type === 'support' ? '辅助' : '特殊') +
      '牌【' + NAME[card.kind] + '】' + (old ? '，替换下【' + NAME[old.kind] + '】进入弃牌堆。' : '。'));
    return { ok: true };
  }

  /* ---------- 统一行动入口 ---------- */
  function apply(state, who, action) {
    var me = state.players[who];
    if (state.over) return { ok: false, error: '游戏已结束。' };

    /* 鼠天帝的生命骰不是回合行动，可以在没有其他响应时随时结算 */
    if (action.type === 'rollLowPressure') return resolveRatDice(state, who);

    if (state.pending) {
      if (state.pending.decider !== who) return { ok: false, error: '现在不是你的响应时机。' };
      if (state.pending.type === 'rollDice') {
        if (action.type !== 'rollDice') return { ok: false, error: '请先点击骰子。' };
        return resolveRoll(state);
      }
      if (state.pending.type === 'contract') {
        if (action.type !== 'contract') return { ok: false, error: '请先选择是否发动恶魔契约。' };
        return resolveContract(state, !!action.use);
      }
      if (state.pending.type === 'jiMulti') {
        if (action.type !== 'respond') return { ok: false, error: '需要先响应双目标鸡。' };
        return respondJiMulti(state, !!action.use);
      }
      if (state.pending.type === 'mulligan') {
        if (action.type === 'mulliganSkip') return resolveMulligan(state, true);
        if (action.type !== 'mulligan') return { ok: false, error: '请先选择是否重摸。' };
        return resolveMulligan(state, false, action.discardIds);
      }
      if (state.pending.type === 'identityDraft') {
        if (action.type !== 'identityPick') return { ok: false, error: '请先选择身份牌。' };
        return resolveIdentityPick(state, action.index);
      }
      if (state.pending.type === 'milkDragonPick') {
        if (action.type !== 'milkDragonPick') return { ok: false, error: '请先选择「谁是奶龙」目标。' };
        return resolveMilkDragon(state, action.target);
      }
      if (state.pending.type === 'tangxiaoPick') {
        if (action.type !== 'tangxiaoPick') return { ok: false, error: '请先选择「唐笑」目标。' };
        return resolveTangxiao(state, action.target);
      }
      if (state.pending.type === 'daobaoPick') {
        if (action.type !== 'pickSteal') return { ok: false, error: '请先完成盲选。' };
        return respondDaobaoPick(state, action.indices);
      }
      if (state.pending.type === 'visionPick') {
        if (action.type !== 'visionPick') return { ok: false, error: '请先选择要摧毁的装备。' };
        return resolveVisionPick(state, action.slot);
      }
      if (state.pending.type === 'statueSave') {
        if (action.type !== 'respond') return { ok: false, error: '请先响应七天神像。' };
        return respondStatue(state, !!action.use);
      }
      if (action.type !== 'respond') return { ok: false, error: '需要先响应。' };
      if (state.pending.type === 'dying') return respondDying(state, !!action.use);
      if (state.pending.type === 'tiandong') return respondTiandong(state, !!action.use);
      return respondMi(state, state.pending, !!action.use);
    }

    if (who !== state.current) return { ok: false, error: '还没轮到你。' };
    if (state.phase !== 'play') return { ok: false, error: '不在出牌阶段。' };

    if (action.type === 'safeMove') return moveSafe(state, who, action.cardId, !!action.toHand);
    if (action.type === 'copyCard') return copyHandCard(state, who, action.cardId);
    if (action.type === 'hajimeSwap') return hajimeSwap(state, who, action.ownIds, action.target);
    if (action.type === 'flipCoin') return flipCoin(state, who);
    if (action.type === 'equip') return equipCard(state, who, action.cardId);

    if (action.type === 'endTurn') return endTurn(state, me, action.discardIds, action.dreamDiscardIds);

    if (action.type !== 'play') return { ok: false, error: '无法识别的操作。' };
    var card = null;
    for (var i = 0; i < me.hand.length; i++) if (me.hand[i].id === action.cardId) card = me.hand[i];
    if (!card) return { ok: false, error: '手里没有这张牌。' };
    noteJimmyPair(state, me, card);

    if (card.kind === KIND.DAN) { playDan(state, me, card); return { ok: true }; }
    if (card.kind === KIND.TIANDONG) { playTiandong(state, me, card); maybeCanggu(state, me, card); return { ok: true }; }
    if (card.kind === KIND.WUXIANG) {
      var wt = Array.isArray(action.targets) ? action.targets.slice() : [];
      if (wt.length < 1 || wt.length > 2) return { ok: false, error: '无想的一刀请选择 1–2 名目标。' };
      if (wt[0] === wt[1]) return { ok: false, error: '无想的一刀不能重复选择同一目标。' };
      for (var wi = 0; wi < wt.length; wi++) {
        if (wt[wi] === who || !state.players[wt[wi]] || !state.players[wt[wi]].alive) {
          return { ok: false, error: '无想的一刀目标无效。' };
        }
      }
      playWuxiang(state, me, card, wt);
      maybeCanggu(state, me, card);
      return { ok: true };
    }
    if (card.kind === KIND.ANEMO) { playAnemo(state, me, card); maybeCanggu(state, me, card); return { ok: true }; }
    if (card.kind === KIND.KOKOMI) { playKokomi(state, me, card); maybeCanggu(state, me, card); return { ok: true }; }
    if (card.kind === KIND.MOON) { playMoon(state, me, card); maybeCanggu(state, me, card); return { ok: true }; }
    if (card.kind === KIND.STATUE) return { ok: false, error: '【七天神像】只能在有人生命归零时打出。' };

    var target = action.target;
    if (card.kind === KIND.DELUSION) {
      var dts = Array.isArray(action.targets) ? action.targets.slice() : [];
      if (dts.length !== 2 || dts[0] === dts[1]) return { ok: false, error: '邪眼需要指定出鸡者和被攻击者两名不同玩家。' };
      for (var di = 0; di < 2; di++) {
        if (!state.players[dts[di]] || !state.players[dts[di]].alive) return { ok: false, error: '邪眼目标无效。' };
      }
      var dAtt = state.players[dts[0]];
      var dHasJi = !!firstOf(state, dAtt, KIND.JI) || (isFlex(dAtt) && !!firstOf(state, dAtt, KIND.MI));
      if (dHasJi && !jiReachable(state, dts[0], dts[1])) {
        return { ok: false, error: '出鸡者没有武器，无法攻击距离外的玩家。' };
      }
      if (linkedPair(state, dts[0], dts[1])) {
        return { ok: false, error: '唐笑生效期间，双方不能互相攻击。' };
      }
      playDelusion(state, me, card, dts[0], dts[1]);
      maybeCanggu(state, me, card);
      return { ok: true };
    }
    if (card.kind === KIND.VISION) {
      if (target === undefined || target === null) return { ok: false, error: '请选择眼狩令目标。' };
      if (!state.players[target] || !state.players[target].alive) return { ok: false, error: '目标无效。' };
      var vr = playVision(state, me, card, target);
      maybeCanggu(state, me, card);
      return vr;
    }
    if (card.kind === KIND.ARANARA) {
      if (target === undefined || target === null) return { ok: false, error: '请选择兰那罗的馈赠目标。' };
      if (target === who) return { ok: false, error: '兰那罗的馈赠不能指定自己。' };
      if (!state.players[target] || !state.players[target].alive) return { ok: false, error: '目标无效。' };
      playAranara(state, me, card, target);
      maybeCanggu(state, me, card);
      return { ok: true };
    }

    // 乔子：米可当鸡用
    var asMi = false;
    var kind = card.kind;
    if (kind === KIND.MI && isFlex(me)) { kind = KIND.JI; asMi = true; }

    if (kind === KIND.JI && hasCharSkill(me, 'oyasumi', 1) && !me.firstJiUsed) {
      var targets = Array.isArray(action.targets) ? action.targets.slice() : (target != null ? [target] : []);
      if (!targets.length || targets.length > 2) return { ok: false, error: '第一张【鸡】请选择 1–2 名目标。' };
      var seenTargets = {};
      for (var ti = 0; ti < targets.length; ti++) {
        var t = targets[ti];
        if (t === who || !state.players[t] || !state.players[t].alive || seenTargets[t] ||
            !jiReachable(state, who, t) || linkedPair(state, who, t)) {
          return { ok: false, error: '目标无效、不在距离内，或唐笑禁止互相攻击。' };
        }
        seenTargets[t] = true;
      }
      var jl1 = jiLimit(me);
      if (state.jiPlayed >= jl1) {
        return { ok: false, error: '本回合【鸡】已打满 ' + jl1 + ' 张。' };
      }
      me.firstJiUsed = 1;
      if (targets.length === 2) playJiMulti(state, me, card, targets);
      else playJi(state, me, card, targets[0], false);
      return { ok: true };
    }

    if (target === undefined || target === null) return { ok: false, error: '请选择目标。' };
    if (target === who) return { ok: false, error: '不能选择自己。' };
    if (!state.players[target] || !state.players[target].alive) return { ok: false, error: '目标无效。' };
    if (linkedPair(state, who, target) && (kind === KIND.JI || card.kind === KIND.RUOTUO)) {
      return { ok: false, error: '唐笑生效期间，双方不能互相攻击。' };
    }
    if (kind === KIND.JI && !jiReachable(state, who, target)) {
      return { ok: false, error: '【鸡】只能对相邻玩家使用；装备武器后可以无视距离。' };
    }

    if (card.kind === KIND.DAOBAO) { playDaobao(state, me, card, target); maybeCanggu(state, me, card); return { ok: true }; }
    if (card.kind === KIND.RUOTUO) { playRuotuo(state, me, card, target); maybeCanggu(state, me, card); return { ok: true }; }

    if (kind !== KIND.JI) return { ok: false, error: '这张牌现在不能打出。' };

    if (kind === KIND.JI) {
      var jl2 = jiLimit(me);
      if (state.jiPlayed >= jl2) {
        return { ok: false, error: '本回合【鸡】已打满 ' + jl2 + ' 张。' };
      }
      if (hasCharSkill(me, 'oyasumi', 1)) me.firstJiUsed = 1;
      playJi(state, me, card, target, asMi);
      return { ok: true };
    }
  }
  function step(state, action) {
    if (state.over) return { done: true, winner: state.winner };
    var a = actor(state);
    if (a === null) return { done: true, winner: state.winner };
    if (action === undefined || action === null) {
      if (!state.players[a].isAI) return { needInput: true, actor: a };
      action = aiChoose(state);
    }
    var res = apply(state, a, action);
    if (res && res.ok === false) {
      if (state.players[a].isAI) {
        if (state.pending && state.pending.type === 'rollDice') {
          apply(state, a, { type: 'rollDice' });
        } else if (state.pending && state.pending.type === 'contract') {
          apply(state, a, { type: 'contract', use: false });
        } else if (state.pending && state.pending.type === 'daobaoPick') {
          var fallback = [];
          var hn = state.players[state.pending.to].hand.length;
          for (var fi = 0; fi < Math.min(state.pending.count, hn); fi++) fallback.push(fi);
          apply(state, a, { type: 'pickSteal', indices: fallback });
        } else if (state.pending) apply(state, a, { type: 'respond', use: false });
        else if (state.current === a) apply(state, a, { type: 'endTurn' });
      }
      return { error: res.error, needInput: needInput(state), actor: actor(state) };
    }
    return { needInput: needInput(state), actor: actor(state), done: state.over, winner: state.winner };
  }

  /* ---------- AI ---------- */
  function aiChoose(state) {
    var a = actor(state);
    var me = state.players[a];

    if (state.pending) {
      var pd = state.pending;
      if (pd.type === 'rollDice') return { type: 'rollDice' };
      if (pd.type === 'identityDraft') return { type: 'identityPick', index: Math.floor(state.rng() * state.draftPool.length) };
      if (pd.type === 'milkDragonPick' || pd.type === 'tangxiaoPick') {
        var others = state.players.filter(function (q) { return q.alive && q.i !== me.i; });
        var pick = others.length ? others[Math.floor(state.rng() * others.length)].i : null;
        return pick == null ? { type: 'respond', use: false } : { type: pd.type, target: pick };
      }
      if (pd.type === 'contract') return { type: 'contract', use: me.hp > 2 };
      if (pd.type === 'mulligan') return { type: 'mulliganSkip' };
      if (pd.type === 'statueSave') return { type: 'respond', use: countKind(me, KIND.STATUE) > 0 };
      if (pd.type === 'visionPick') return { type: 'visionPick', slot: pd.slots[0] };
      if (pd.type === 'jiMulti') return { type: 'respond', use: canDodge(me) };
      if (pd.type === 'daobaoPick') {
        var handLen = state.players[pd.to].hand.length;
        var pool = [];
        for (var pi = 0; pi < handLen; pi++) pool.push(pi);
        shuffle(state, pool);
        return { type: 'pickSteal', indices: pool.slice(0, Math.min(pd.count, handLen)) };
      }
      if (pd.type === 'dying') {
        if (pd.decider === pd.who) return { type: 'respond', use: true };
        return { type: 'respond', use: false };
      }
      if (pd.type === 'tiandong') return { type: 'respond', use: canPlayJi(me) };
      if (!canDodge(me)) return { type: 'respond', use: false };
      if (pd.type === 'mi') return { type: 'respond', use: true };
      var base = pd.type === 'ruotuoMi' ? (pd.baseDamage || 2) : 2;
      return { type: 'respond', use: (base - pd.miUsed) > 0 };
    }

    var dan = firstOf(state, me, KIND.DAN);
    if (dan && me.hp < me.maxHp && me.hp <= 2) return { type: 'play', cardId: dan.id };

    var equipKinds = [KIND.MISTSPLITTER, KIND.THUNDER, KIND.GRASS, KIND.CANGGU, KIND.ZHONGMO, KIND.SONGLAI, KIND.ZHONGLI, KIND.MAI, KIND.NICOLE, KIND.DOG, KIND.SIX48, KIND.PENGUIN];
    for (var ei = 0; ei < equipKinds.length; ei++) {
      var ek = equipKinds[ei];
      var etype = EQUIP_TYPE[ek];
      if (!me.equipment || !me.equipment[etype]) {
        var ec = firstOf(state, me, ek);
        if (ec) return { type: 'equip', cardId: ec.id };
      }
    }

    if (hasCharSkill(me, 'xiaoxuan', 1) && !me.coinUsedThisTurn && me.hp < me.maxHp && me.hp <= 2) {
      return { type: 'flipCoin' };
    }
    if (hasCharSkill(me, 'xiaoxuan', 0) && !me.copiedThisTurn && me.hand.length > 0 && me.hand.length <= 2) {
      return { type: 'copyCard', cardId: me.hand[0].id };
    }

    var foes = alive(state).filter(function (p) { return p.i !== a; });
    var attackFoes = foes.filter(function (p) { return !linkedPair(state, a, p.i); });
    shuffle(state, foes);
    foes.sort(function (x, y) { return (x.hp - y.hp) || (x.hand.length - y.hand.length); });
    if (!foes.length) return { type: 'endTurn' };

    var fnWuxiang = firstOf(state, me, KIND.WUXIANG);
    if (fnWuxiang) {
      var wt = [foes[0].i];
      if (foes.length >= 2) wt.push(foes[1].i);
      return { type: 'play', cardId: fnWuxiang.id, targets: wt };
    }
    var fnTiandong = firstOf(state, me, KIND.TIANDONG);
    if (fnTiandong && (foes.length >= 2 || foes[0].hp <= 2)) return { type: 'play', cardId: fnTiandong.id };
    var fnRuotuo = firstOf(state, me, KIND.RUOTUO);
    if (fnRuotuo && attackFoes[0] && attackFoes[0].hp <= 3) return { type: 'play', cardId: fnRuotuo.id, target: attackFoes[0].i };
    var fnDaobao = firstOf(state, me, KIND.DAOBAO);
    if (fnDaobao) {
      var rich = foes.slice().sort(function (x, y) { return y.hand.length - x.hand.length; })[0];
      if (rich && rich.hand.length >= 3) return { type: 'play', cardId: fnDaobao.id, target: rich.i };
    }

    var fnAnemo = firstOf(state, me, KIND.ANEMO);
    if (fnAnemo) return { type: 'play', cardId: fnAnemo.id };
    var fnKokomi = firstOf(state, me, KIND.KOKOMI);
    if (fnKokomi) return { type: 'play', cardId: fnKokomi.id };
    var fnMoon = firstOf(state, me, KIND.MOON);
    if (fnMoon) return { type: 'play', cardId: fnMoon.id };
    var fnAranara = firstOf(state, me, KIND.ARANARA);
    if (fnAranara && foes.length) return { type: 'play', cardId: fnAranara.id, target: foes[0].i };
    var fnVision = firstOf(state, me, KIND.VISION);
    if (fnVision) {
      var armed = foes.filter(function (p) {
        return p.equipment && (p.equipment.weapon || p.equipment.support || p.equipment.special);
      })[0];
      if (armed) return { type: 'play', cardId: fnVision.id, target: armed.i };
    }

    var jiFoes = attackFoes.filter(function (p) { return jiReachable(state, a, p.i); });
    if (state.jiPlayed < jiLimit(me)) {
      var ji = firstOf(state, me, KIND.JI);
      if (!ji && isFlex(me)) ji = firstOf(state, me, KIND.MI);   // 乔子：米当鸡
      if (ji && jiFoes.length) {
        if (hasCharSkill(me, 'oyasumi', 1) && !me.firstJiUsed && jiFoes.length >= 2) {
          return { type: 'play', cardId: ji.id, targets: [jiFoes[0].i, jiFoes[1].i] };
        }
        return { type: 'play', cardId: ji.id, target: jiFoes[0].i };
      }
    }
    if (me.char.key === 'zhuangzi' && hasSkill(me, 0) && me.hand.length > handLimitOf(me)) {
      var excess = me.hand.length - handLimitOf(me);
      var weight = { dan: 1, mi: 2, ji: 3, tiandong: 5, daobao: 5, wuxiang: 5, ruotuo: 5 };
      var pool = me.hand.slice().sort(function (x, y) {
        return (weight[x.kind] || 3) - (weight[y.kind] || 3);
      });
      return { type: 'endTurn', dreamDiscardIds: pool.slice(0, excess).map(function (c) { return c.id; }) };
    }
    return { type: 'endTurn' };
  }

  var Engine = {
    CONFIG: CONFIG, CHARS: CHARS, KIND: KIND, NAME: NAME, DESC: DESC, EQUIP_TYPE: EQUIP_TYPE,
    createGame: createGame, step: step, apply: apply,
    actor: actor, needInput: needInput, alive: alive,
    handLimitOf: handLimitOf,
    canDodge: canDodge, canPlayJi: canPlayJi
  };
  global.ChickenEngine = Engine;
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);

/* Matsuri 的小房间 — 前端逻辑 */
(function () {
  'use strict';

  const STORAGE_KEY = 'matsuri-room-v1';
  const RECIPIENT = 'chaisulixin0376@agent.qq.com';
  const EMOJIS = ['😄', '🥰', '😌', '😶‍🌫️', '😔', '😢', '😤', '🥱'];
  const PROMPTS = ['今天的一件小事', '有点累，想说说话', '一个开心的小发现', '最近在纠结的事'];
  const LINES = [
    '今天不用把所有事都做完。挑一件先开始就好。',
    '写下来这件事本身，就已经把乱糟糟的念头理顺了一点。',
    '积分到账了。你刚才做完的那一小步，是真的。',
    '奖励不是奖励，是你给自己留的余地。',
    '累了就把今天标成灰色，明天再翻回来。',
    '不用为了回我硬撑。想说的时候再写。',
    '你看，日子是被一件件小事推着往前走的。',
    '你已经走了很远了，歇一会儿也不影响什么。',
    '窗户开着，风把杯子旁边那张纸吹翻了一页。随它去吧。',
    '我把今天没做完的事收进抽屉了，不急着翻出来。',
    '刚泡的茶还烫。你不用马上回答我。',
    '日历上难看的那一格，不代表这一整周都废了。',
    '如果今天只做成了一件很小的事，那也算数。',
    '咖啡馆的灯还亮着。坐一会儿再走也行。',
    '脑袋不肯动的时候，别跟它硬吵，先给一口水。',
    '有些事不是想通了才过去的，是熬过去以后才想通。',
    '我没给你准备鸡汤，柜子里只有杯子。',
    '把手机扣过去三分钟，看看窗外，回来再决定要不要做。',
    '你不用解释为什么今天状态不好。',
    '我数了一下，你已经把很难的一天过到了现在。',
    '硬币在口袋里翻了个身，大概是觉得你今天还不错。',
    '不想说话就把杯子推过来，我懂。',
    '别把休息当成欠账，它本来就该在那儿。',
    '明天的任务可以今晚再想，今晚先让自己安静下来。'
  ];

  // 咖啡馆的关键词回应：按优先级匹配，同一类轮流使用
  const CAFE_CHIPS = ['做不进去事', '很焦虑', '累到麻木', '想死', '被人气到', '不想启动', '只做了一点', '白矮星', '一件小事'];
  const CAFE_RULES = [
    {
      id: 'crisis', priority: 100, topic: '很重的话',
      keys: ['想死', '不想活', '了结', '自杀', '结束生命', '活不下去', '物理意义上的结束', '消失算了', '不想存在'],
      replies: [
        '离心，这件事我不跟你开玩笑，也不把它轻轻带过去。你现在先离开危险的地方，去有人的房间，找身边能立刻走到的人——舍友、家人、同学，谁都行。不用说清楚来龙去脉，说一句「我现在不太好」就够了。如果情况紧急，打 120 或 110。邮件这边我一直留着，什么时候写都行。',
        '离心，我听见了。先别一个人待着，也别做任何决定。现在就去有人声的地方，把手机拿在手上，给一个能马上走到你身边的人发一句话。哪怕只是「你能过来吗」。你已经撑了很久了，今晚不用再一个人扛。这个聊天窗口不会关，但现实里得有人陪着你。'
      ]
    },
    {
      id: 'anxiety', priority: 70, topic: '焦虑',
      keys: ['焦虑', '紧张', '心跳', '喘不过', '窒息', '压力', '崩溃', '慌', '怕', '濒死', '胸闷'],
      replies: [
        '心跳快的时候，先把脚踩实地面，看看房间里三样看得见的东西。不是什么玄学，是把注意力从那团乱糟糟的东西里拽回来一点。今天的课可以只听一半，剩下的明天再说。',
        '那种悬着的感觉很难受，我知道。先不要急着把它想明白，喝口水，把肩膀放下来。你现在需要的不是答案，是让身体先知道这一刻是安全的。'
      ]
    },
    {
      id: 'focus', priority: 60, topic: '做不进去事',
      keys: ['做不进去', '写不出来', '学不进去', '看不进去', '坐不住', '没效率', '专注', '拖延', '一个字', '写不动', '脑子空', '开始不了', '动不了'],
      replies: [
        '这不是懒。脑子在拒绝继续被推着走，它先停下来，是有原因的。别逼自己坐满两小时，先做五分钟，做完就停。五分钟也算今天有过交集。',
        '卡住的时候，人就先别骂自己。把任务拆到不能再小——打开文档、写第一行、查一个单词，做完其中一件就够。你不需要一口气把整件事扛起来。'
      ]
    },
    {
      id: 'tired', priority: 50, topic: '累',
      keys: ['累', '疲惫', '困', '没力气', '麻木', '精疲力尽', '撑不住', '不想动', '空了'],
      replies: [
        '累到什么都不剩的时候，交不出东西是正常的。今天到这里就行。明天那件事不会因为你今晚早睡就消失，但你会好受一点。',
        '麻木不是你变冷了，是你用了太久的力气。先把自己放一放，吃点热的东西，别再往回翻今天的事。'
      ]
    },
    {
      id: 'anger', priority: 40, topic: '气',
      keys: ['气', '烦', '恶心', '讨厌', '受不了', '想骂', '委屈', '不公平', '离谱', '攻击'],
      replies: [
        '你气得有道理。不用急着把这件事讲得面面俱到，也不用说服谁。先让它过去今晚，杯子在这儿，你想骂就骂两句。',
        '被气到的时候，人最容易替对方找理由。先别。你的不舒服是真的，不需要先证明它合理才有资格存在。'
      ]
    },
    {
      id: 'sad', priority: 30, topic: '难过',
      keys: ['难过', '哭', '伤心', '孤独', '没人', '失落', '想家', '被忽略'],
      replies: [
        '难过就先难过着，不用急着给它找个意义。你要是想哭，这边没人看着。哭完记得喝点水。',
        '一个人待着的时候，房间会显得特别大。开个小灯或者放点声音，让空间没那么空。你不用一个人把这晚坐穿。'
      ]
    },
    {
      id: 'good', priority: 20, topic: '好事',
      keys: ['开心', '高兴', '太好了', '成功', '做到了', '不错', '喜欢', '幸福'],
      replies: [
        '好事情就多停留一会儿，不用马上拿去跟谁说。你已经把它放进这里了，算是被好好收住。',
        '我看到你写这句的时候语气都轻了一点。这样的时刻不用节省，多享受一下。'
      ]
    },
    {
      id: 'despair', priority: 90, topic: '很重的话',
      keys: ['连续几天', '好几天', '一直绝望', '想停下来', '停下吧', '不想继续', '绝望'],
      replies: ['我知道你累了。不用勉强自己去想未来，也不用去想要怎么应付这周。你今天能坐在这里，打开这个网站，就已经很了不起了。我陪你坐会儿。']
    },
    {
      id: 'nostart', priority: 80, topic: '不想启动',
      keys: ['不想启动', '不想干', '不想做', '启动不了', '不想开始', '一点都不想', '摆烂'],
      replies: ['今天不想干就不干。你要是觉得过意不去，就只看一眼稿子的第一句话，看完立刻去玩游戏。这不叫失败，这叫战术性回血。']
    },
    {
      id: 'tinywin', priority: 75, topic: '小小一步',
      keys: ['背了一小段', '只背', '完成了一点', '做了一点点', '只写了', '一小步', '只做了'],
      replies: ['太棒了离心！积分到账，去吃点甜的。']
    },
    {
      id: 'anchors', priority: 35, topic: '记忆锚点',
      keys: ['白矮星', '羽毛球王子', 'kda', '优绩主义', '逃出来', '逃跑'],
      replies: [
        '白矮星、羽毛球王子、KDA 战袍，还有逃出优绩主义。你给东西起名字的本事，比很多策划都强。椅子往旁边挪一点，给你坐。',
        '这些词我都记着。它们不是什么口号，是你一路捡回来的小石子。不舒服的时候摸一摸，比讲道理管用。'
      ]
    },
    {
      id: 'default', priority: 0, topic: '随便说说',
      keys: [],
      replies: [
        '听到了。先放在这儿，不用把它整理成一段像样的话。你想接着说，我就接着听。',
        '这件事听起来不太轻。你要是还没想好怎么处理，就先别处理。今晚它只需要被说出来一次。',
        '嗯，我记下了。你要是想让我帮着拆一拆，或者只是想有人听，都可以直接说。'
      ]
    }
  ];

  const INITIAL_LINE = '今天过得怎么样？外面的风很大，但长椅还在。坐下歇会儿吧。';
  const MOOD_LINES = {
    0: ['笑了一下就把今天撑起来了。这点好事情，先存着。', '风把花瓣吹到你肩上，你今天看起来轻一点。'],
    1: ['被喜欢的事填过的日子，底色会亮一点。你今天就是这样。', '这口气顺下来了，就让它多待一会儿。'],
    2: ['这样平平的一天也挺好。坐一会儿，不用非得发生点什么。', '安静的时候，樱花落下来的声音反而听得见。'],
    3: ['脑袋像起了雾是吧。别急着散开，先在长椅上坐一会儿。', '看不清的时候，就先别看那么远。今天这一步够用了。'],
    4: ['今天看着有点低。不用把这口气撑起来，旁边的位置空着。', '低落的时候不用找原因。坐下来，等它自己过去一点。'],
    5: ['哭过以后眼睛会酸，喝点温水。今天剩下的事可以不算数。', '眼泪不丢人。它只是替你把压着的东西放出来一点。'],
    6: ['火气挺大。来，先把它放在长椅上晾一晾，等凉了再看要不要捡。', '有人就该被吐槽。你不用把愤怒也收拾干净才坐这儿。'],
    7: ['今天不想干就不干。你要是觉得过意不去，就只看一眼稿子的第一句话，看完立刻去玩游戏。这不叫失败，这叫战术性回血。', '累成这样就别再跟任务讲道理了。长椅这边不查考勤。']
  };
  const PROFILE_TIDBITS = [
    '我常坐的这张长椅在樱花树下。你找不到我的时候，就往有花瓣落下来的地方走。',
    '我头发随便扎个低马尾，风一吹就散。算了，它自己会再散一次。',
    '我这儿没有标准答案。你不评判自己，我也不评判你。',
    '白矮星、羽毛球王子、KDA 战袍，还有逃出优绩主义——这些词我记着呢。',
    '旁边的樱花树不催人。它只管开花和掉叶子。'
  ];

  const defaultState = () => ({
    tasks: [], rewards: [], redemptions: [], diaries: [], chats: [], cafeChats: [],
    settings: { recipient: RECIPIENT }
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultState(), parsed, {
        settings: Object.assign(defaultState().settings, parsed.settings || {})
      });
      merged.settings.recipient = RECIPIENT; // 以当前配置的收件地址为准
      return merged;
    } catch (e) { return defaultState(); }
  }

  let state = loadState();
  let bridgeOnline = false;
  let selectedDate = todayStr();
  let viewYear, viewMonth;
  let selectedEmoji = '';
  let bubbleTimer = null;
  let toastTimer = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const uid = () => 'id_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function pad(n) { return String(n).padStart(2, '0'); }
  function todayStr(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function fmtCN(s) { const d = parseDate(s); return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日'; }
  function fmtDateTime(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function earnedTotal() { return state.tasks.filter(t => t.done).reduce((s, t) => s + Number(t.points || 0), 0); }
  function spentTotal() { return state.redemptions.reduce((s, r) => s + Number(r.cost || 0), 0); }
  function balance() { return earnedTotal() - spentTotal(); }

  function levelInfo(earned) {
    let lv = 1, threshold = 0, next = 100;
    while (earned >= next) { threshold = next; lv++; next = threshold + 100 + (lv - 2) * 50; }
    return { lv, threshold, next, pct: Math.min(100, Math.round((earned - threshold) / (next - threshold) * 100)) };
  }

  function streakDays() {
    const days = new Set(state.tasks.filter(t => t.done && t.completedAt).map(t => todayStr(new Date(t.completedAt))));
    let n = 0, d = new Date();
    if (!days.has(todayStr(d))) d.setDate(d.getDate() - 1);
    while (days.has(todayStr(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function say(msg) {
    const bubble = $('#speechBubble');
    bubble.textContent = msg; bubble.classList.add('show');
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 5200);
  }

  let companionStep = 0;
  function companionClick() {
    const entry = state.diaries.find(d => d.date === todayStr());
    if (!entry) {
      say(INITIAL_LINE + ' 要是愿意，去日记那边挑个表情，我就知道该用什么语气陪你。');
      return;
    }
    const moodIdx = EMOJIS.indexOf(entry.emoji);
    const lines = MOOD_LINES[moodIdx] || MOOD_LINES[3];
    if (companionStep % 2 === 0) {
      say(lines[Math.floor(companionStep / 2) % lines.length]);
    } else {
      say(PROFILE_TIDBITS[Math.floor(companionStep / 2) % PROFILE_TIDBITS.length]);
    }
    companionStep++;
  }
  function renderCompanionMood() {
    const entry = state.diaries.find(d => d.date === todayStr());
    const el = $('#companionMood'); if (!el) return;
    el.textContent = entry ? entry.emoji : '';
  }

  /* ---------- 全局渲染 ---------- */
  function renderHeader() {
    const now = new Date();
    const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][now.getDay()];
    $('#todayLine').textContent = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 · ' + week;
    const hour = now.getHours();
    $('#greeting').textContent = hour < 6 ? '还没睡吗，离心' : hour < 12 ? '早上好，离心' : hour < 18 ? '下午好，离心' : '晚上好，离心';

    const earned = earnedTotal();
    const info = levelInfo(earned);
    $('#levelValue').textContent = 'Lv.' + info.lv;
    $('#balanceValue').textContent = balance();
    $('#streakValue').textContent = streakDays() + ' 天';
    $('#levelProgressText').textContent = earned - info.threshold >= 0
      ? '距离下一等级还差 ' + Math.max(0, info.next - earned) + ' 分（按累计获得计算）' : '';
    $('#levelProgressPct').textContent = info.pct + '%';
    $('#levelBar').style.width = info.pct + '%';

    const todayTasks = state.tasks.filter(t => t.date === todayStr());
    const done = todayTasks.filter(t => t.done).length;
    $('#sideTaskProgress').textContent = done + ' / ' + todayTasks.length;
    $('#sideTaskBar').style.width = (todayTasks.length ? done / todayTasks.length * 100 : 0) + '%';
  }

  function renderAll() { renderHeader(); renderCalendar(); renderDayTasks(); renderDiary(); renderChat(); renderCafe(); renderPoints(); renderCompanionMood(); }

  /* ---------- 导航 ---------- */
  $$('.nav-item').forEach(btn => btn.addEventListener('click', () => {
    $$('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $$('.section').forEach(s => s.classList.remove('active'));
    $('#section-' + btn.dataset.section).classList.add('active');
  }));

  $$('.mood-tab').forEach(btn => btn.addEventListener('click', () => {
    $$('.mood-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $$('.mood-panel').forEach(p => p.classList.remove('active'));
    $('#moodPanel-' + btn.dataset.tab).classList.add('active');
  }));

  $$('.chat-subtab').forEach(btn => btn.addEventListener('click', () => {
    $$('.chat-subtab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $$('.chat-subpanel').forEach(p => p.classList.remove('active'));
    $('#chatSubPanel-' + btn.dataset.subtab).classList.add('active');
  }));

  /* ---------- 日程：日历 ---------- */
  function renderCalendar() {
    const d = selectedDate ? parseDate(selectedDate) : new Date();
    viewYear = d.getFullYear(); viewMonth = d.getMonth();
    $('#calendarTitle').textContent = viewYear + ' 年 ' + (viewMonth + 1) + ' 月';
    const grid = $('#calendarGrid'); grid.innerHTML = '';
    const first = new Date(viewYear, viewMonth, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 0; i < offset; i++) {
      const cell = document.createElement('div'); cell.className = 'cal-cell empty'; grid.appendChild(cell);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const key = viewYear + '-' + pad(viewMonth + 1) + '-' + pad(day);
      const cell = document.createElement('button');
      cell.className = 'cal-cell' + (key === todayStr() ? ' today' : '') + (key === selectedDate ? ' selected' : '');
      cell.innerHTML = '<span>' + day + '</span>';
      const tasks = state.tasks.filter(t => t.date === key);
      const row = document.createElement('span'); row.className = 'dot-row';
      if (tasks.length) {
        const done = tasks.filter(t => t.done).length;
        row.innerHTML = '<i class="dot ' + (done === tasks.length ? 'done' : 'partial') + '"></i>';
      }
      cell.appendChild(row);
      cell.addEventListener('click', () => { selectedDate = key; renderCalendar(); renderDayTasks(); });
      grid.appendChild(cell);
    }
  }

  $('#prevMonth').addEventListener('click', () => {
    const d = new Date(viewYear, viewMonth - 1, 1);
    selectedDate = todayStr(d); renderCalendar(); renderDayTasks();
  });
  $('#nextMonth').addEventListener('click', () => {
    const d = new Date(viewYear, viewMonth + 1, 1);
    selectedDate = todayStr(d); renderCalendar(); renderDayTasks();
  });

  function renderDayTasks() {
    const tasks = state.tasks.filter(t => t.date === selectedDate)
      .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
    $('#selectedDayTitle').textContent = fmtCN(selectedDate) + ' 的任务';
    const done = tasks.filter(t => t.done).length;
    $('#selectedDaySummary').textContent = tasks.length ? done + ' / ' + tasks.length + ' 完成 · 可获 ' + tasks.reduce((s, t) => s + Number(t.points || 0), 0) + ' 分' : '还没有任务';

    const todayTasks = state.tasks.filter(t => t.date === todayStr());
    $('#todayTaskStat').textContent = todayTasks.filter(t => t.done).length + ' / ' + todayTasks.length;
    $('#todayPointsStat').textContent = todayTasks.filter(t => !t.done).reduce((s, t) => s + Number(t.points || 0), 0) + ' 分';
    $('#totalDoneStat').textContent = state.tasks.filter(t => t.done).length + ' 件';

    const list = $('#taskList'); list.innerHTML = '';
    if (!tasks.length) { list.innerHTML = '<div class="empty-state">这一天还很空。加一件事试试看。</div>'; return; }
    tasks.forEach(t => {
      const el = document.createElement('div');
      el.className = 'task-item' + (t.done ? ' done' : '');
      el.innerHTML =
        '<button class="task-check" aria-label="切换完成">' + (t.done ? '✓' : '') + '</button>' +
        '<div class="task-body"><div class="task-title">' + escapeHtml(t.category || '') + ' ' + escapeHtml(t.title) + '</div>' +
        '<div class="task-meta">' + (t.time ? escapeHtml(t.time) + ' · ' : '') + (t.source === 'ics' ? '来自日历 · ' : '') + '值 ' + t.points + ' 分</div></div>' +
        '<span class="task-points">+' + t.points + '</span>' +
        '<button class="task-del" aria-label="删除任务">×</button>';
      el.querySelector('.task-check').addEventListener('click', () => toggleTask(t.id));
      el.querySelector('.task-del').addEventListener('click', () => {
        if (t.done && balance() - Number(t.points) < 0) { toast('这笔积分已经花掉了，先留着完成状态吧'); return; }
        state.tasks = state.tasks.filter(x => x.id !== t.id); save(); renderAll(); toast('任务已删除');
      });
      list.appendChild(el);
    });
  }

  function toggleTask(id) {
    const t = state.tasks.find(x => x.id === id); if (!t) return;
    if (t.done && balance() - Number(t.points) < 0) { toast('这笔积分已经花掉了，先留着完成状态吧'); return; }
    t.done = !t.done;
    t.completedAt = t.done ? Date.now() : null;
    save(); renderAll();
    if (t.done) {
      say(Number(t.points) <= 20 ? '太棒了离心！积分到账，去吃点甜的。' : '积分到账了。你刚才做完的那一小步，是真的。');
      toast('+' + t.points + ' 分，到账');
    }
  }

  $('#addTaskQuick').addEventListener('click', () => { $('#taskTitle').focus(); $('#taskTitle').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  $('#taskDifficulty').addEventListener('change', e => { $('#taskCustomPoints').hidden = e.target.value !== 'custom'; });
  $('#taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#taskTitle').value.trim(); if (!title) return;
    const diff = $('#taskDifficulty').value;
    let points = diff === 'custom' ? parseInt($('#taskCustomPoints').value, 10) : parseInt(diff, 10);
    if (!points || points < 1) { toast('给这个任务定个分数吧'); return; }
    state.tasks.push({ id: uid(), title, date: selectedDate, time: $('#taskTime').value, points: Math.min(999, points), category: $('#taskCategory').value, done: false, createdAt: Date.now(), completedAt: null });
    $('#taskForm').reset(); $('#taskDifficulty').value = '20'; $('#taskCustomPoints').hidden = true;
    save(); renderAll(); toast('任务已加入 ' + fmtCN(selectedDate));
  });

  /* ---------- ICS 日历导入 ---------- */
  $('#importIcsBtn').addEventListener('click', () => $('#icsFile').click());
  $('#icsFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    const text = await file.text();
    const events = parseICS(text);
    if (!events.length) { toast('没有在这份日历里找到日程'); e.target.value = ''; return; }
    let added = 0;
    events.forEach(ev => {
      if (state.tasks.some(t => t.source === 'ics' && t.date === ev.date && t.title === ev.title)) return;
      state.tasks.push({ id: uid(), title: ev.title, date: ev.date, time: ev.time || '', points: 20, category: '🗓', done: false, createdAt: Date.now(), completedAt: null, source: 'ics' });
      added++;
    });
    save(); renderAll(); toast('从日历导入了 ' + added + ' 件事（每件 20 分）');
    e.target.value = '';
  });

  function parseICS(text) {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const unfolded = [];
    lines.forEach(line => { if (/^[ \t]/.test(line) && unfolded.length) unfolded[unfolded.length - 1] += line.slice(1); else unfolded.push(line); });
    const out = []; let cur = null;
    unfolded.forEach(line => {
      if (line.startsWith('BEGIN:VEVENT')) { cur = {}; return; }
      if (line.startsWith('END:VEVENT')) { if (cur && cur.title && cur.date) out.push(cur); cur = null; return; }
      if (!cur) return;
      const i = line.indexOf(':'); if (i < 0) return;
      const key = line.slice(0, i).split(';')[0].toUpperCase();
      let val = line.slice(i + 1).replace(/\\n/g, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';');
      if (key === 'SUMMARY') cur.title = val;
      if (key === 'DTSTART') {
        const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
        if (m) { cur.date = m[1] + '-' + m[2] + '-' + m[3]; if (m[4]) cur.time = m[4] + ':' + m[5]; }
      }
    });
    return out;
  }

  /* ---------- 心情：日记 ---------- */
  function renderEmojiPicker() {
    const box = $('#emojiPicker'); box.innerHTML = '';
    EMOJIS.forEach(em => {
      const b = document.createElement('button');
      b.className = 'emoji-btn' + (em === selectedEmoji ? ' selected' : '');
      b.textContent = em; b.setAttribute('aria-label', '心情 ' + em);
      b.addEventListener('click', () => { selectedEmoji = em; renderEmojiPicker(); $('#diaryHint').textContent = '已选 ' + em + '，写两句吧'; });
      box.appendChild(b);
    });
  }
  renderEmojiPicker();
  $('#diaryDateLine').textContent = todayStr();

  $('#saveDiaryBtn').addEventListener('click', () => {
    const text = $('#diaryText').value.trim();
    if (!selectedEmoji) { toast('先选一个表情吧'); return; }
    if (!text && !state.diaries.some(d => d.date === todayStr())) { toast('写一句再收起来吧'); return; }
    const existing = state.diaries.find(d => d.date === todayStr());
    if (existing) { existing.emoji = selectedEmoji; existing.text = text; existing.updatedAt = Date.now(); }
    else state.diaries.push({ id: uid(), date: todayStr(), emoji: selectedEmoji, text, createdAt: Date.now() });
    $('#diaryText').value = ''; save(); renderDiary(); toast('已收进今天的日记'); say('写下来这件事本身，就已经把乱糟糟的念头理顺了一点。');
  });

  function renderDiary() {
    const list = $('#diaryList'); list.innerHTML = '';
    const entries = state.diaries.slice().sort((a, b) => b.date.localeCompare(a.date));
    if (!entries.length) { list.innerHTML = '<div class="empty-state">还没有日记。今天可以先写一个字。</div>'; }
    entries.slice(0, 30).forEach(d => {
      const el = document.createElement('div'); el.className = 'diary-entry';
      el.innerHTML = '<div class="diary-entry-head"><span class="diary-entry-emoji">' + escapeHtml(d.emoji) + '</span>' +
        '<span class="diary-entry-date">' + fmtCN(d.date) + ' · <button class="task-del" aria-label="删除日记">×</button></span></div>' +
        '<div class="diary-entry-text">' + escapeHtml(d.text || '（只记了一个心情）') + '</div>';
      el.querySelector('.task-del').addEventListener('click', () => { state.diaries = state.diaries.filter(x => x.id !== d.id); save(); renderDiary(); });
      list.appendChild(el);
      if (d.date === todayStr()) { selectedEmoji = d.emoji; $('#diaryHint').textContent = '今天已经记过啦，再写会覆盖'; renderEmojiPicker(); }
    });
    const strip = $('#moodStrip'); strip.innerHTML = '';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = todayStr(d); const entry = state.diaries.find(x => x.date === key);
      const el = document.createElement('div'); el.className = 'mood-strip-day';
      el.innerHTML = (entry ? escapeHtml(entry.emoji) : '·') + '<span>' + (d.getMonth() + 1) + '/' + d.getDate() + '</span>';
      strip.appendChild(el);
    }
    renderCompanionMood();
  }

  /* ---------- 心情：聊一聊 / 邮件 ---------- */
  function renderPrompts() {
    const box = $('#promptChips'); box.innerHTML = '';
    PROMPTS.forEach(p => {
      const b = document.createElement('button'); b.className = 'prompt-chip'; b.textContent = p;
      b.addEventListener('click', () => {
        const ta = $('#chatText');
        ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + p + '：';
        ta.focus(); updateChatCounter();
      });
      box.appendChild(b);
    });
  }
  renderPrompts();

  function updateChatCounter() { $('#chatCounter').textContent = $('#chatText').value.length + ' 字'; }
  $('#chatText').addEventListener('input', updateChatCounter);

  function renderChat() {
    $('#chatCount').textContent = state.chats.length + ' 封';
    const box = $('#chatHistory'); box.innerHTML = '';
    if (!state.chats.length) { box.innerHTML = '<div class="empty-state">还没有寄出的信。想到什么就写吧。</div>'; return; }
    state.chats.slice().reverse().slice(0, 20).forEach(c => {
      const el = document.createElement('div'); el.className = 'chat-entry';
      el.innerHTML = '<div class="chat-entry-head"><span>' + fmtDateTime(c.at) + '</span><span class="chat-entry-status">' + escapeHtml(c.status) + '</span></div>' +
        '<div class="chat-entry-text">' + escapeHtml(c.text) + '</div>' +
        '<button class="task-del" aria-label="删除记录">×</button>';
      el.querySelector('.task-del').addEventListener('click', () => { state.chats = state.chats.filter(x => x.id !== c.id); save(); renderChat(); });
      box.appendChild(el);
    });
  }

  async function checkBridge() {
    try {
      const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 1200);
      const res = await fetch('/api/health', { signal: ctrl.signal });
      const data = await res.json();
      bridgeOnline = !!(res.ok && data.bridge);
    } catch (e) { bridgeOnline = false; }
    $('#channelBadge').textContent = bridgeOnline ? '邮件通道已连接' : '邮件客户端模式';
    $('#channelBadge').classList.toggle('online', bridgeOnline);
    $('#mailModeLine').textContent = bridgeOnline
      ? '通过本地邮件通道直接寄给 Matsuri（' + RECIPIENT + '）'
      : '当前以本地网页打开，会调用邮件客户端寄给 Matsuri（' + RECIPIENT + '）';
  }
  checkBridge();

  $('#sendChatBtn').addEventListener('click', async () => {
    const text = $('#chatText').value.trim();
    const status = $('#sendStatus');
    if (!text) { toast('先写点什么吧'); return; }
    const subject = '【聊一聊】来自 Matsuri 小房间 · ' + todayStr();
    const btn = $('#sendChatBtn'); btn.disabled = true;
    status.className = 'send-status'; status.textContent = bridgeOnline ? '正在寄出…' : '正在打开邮件客户端…';
    let sent = false;
    if (bridgeOnline) {
      try {
        const res = await fetch('/api/mail/send', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to: RECIPIENT, subject, body: text })
        });
        const data = await res.json();
        sent = res.ok && data.ok;
        status.textContent = sent ? '已经寄出。等你想说的时候再写下一封。' : ('发送失败：' + (data.error || '未知错误'));
        status.className = 'send-status ' + (sent ? 'ok' : 'err');
      } catch (e) {
        status.textContent = '发送失败：' + e.message; status.className = 'send-status err';
      }
    } else {
      const url = 'mailto:' + RECIPIENT + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      window.location.href = url;
      sent = true;
      status.textContent = '已打开邮件客户端。确认发送后，这封信就算寄出了。';
      status.className = 'send-status ok';
    }
    if (sent) {
      state.chats.push({ id: uid(), at: Date.now(), text, subject, status: bridgeOnline ? '已送达' : '已提交发送' });
      $('#chatText').value = ''; updateChatCounter(); save(); renderChat();
      say('信写下来就送出去了。不用急着等我回，先去过今天的日子。');
    }
    btn.disabled = false;
  });

  $('#copyChatBtn').addEventListener('click', async () => {
    const text = $('#chatText').value.trim(); if (!text) { toast('还没有内容'); return; }
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    toast('内容已复制');
  });

  /* ---------- 咖啡馆 ---------- */
  function renderCafeChips() {
    const box = $('#cafeChips'); box.innerHTML = '';
    CAFE_CHIPS.forEach(label => {
      const b = document.createElement('button'); b.className = 'cafe-chip'; b.type = 'button'; b.textContent = label;
      b.addEventListener('click', () => { $('#cafeInput').value = label; $('#cafeInput').focus(); });
      box.appendChild(b);
    });
  }
  renderCafeChips();

  function pickCafeReply(text) {
    const lower = text.toLowerCase();
    const scored = CAFE_RULES.map(rule => ({
      rule,
      hits: rule.keys.reduce((n, k) => n + (lower.includes(k.toLowerCase()) ? 1 : 0), 0)
    })).filter(x => x.hits > 0 || x.rule.id === 'default');
    scored.sort((a, b) => (b.hits * 100 + b.rule.priority) - (a.hits * 100 + a.rule.priority));
    const chosen = scored[0].rule;
    const used = state.cafeChats.filter(c => c.role === 'matsuri' && c.topic === chosen.topic).length;
    const reply = chosen.replies[used % chosen.replies.length];
    return { reply, topic: chosen.topic, kind: chosen.id };
  }

  function renderCafe() {
    $('#cafeCount').textContent = (state.cafeChats.filter(c => c.role === 'user').length) + ' 次光顾';
    const box = $('#cafeChat'); box.innerHTML = '';
    if (!state.cafeChats.length) {
      box.innerHTML = '<div class="cafe-empty">窗边的位置空着。<br>把今天卡住你的那件事放过来，不用讲得清楚。</div>';
    } else {
      state.cafeChats.slice(-40).forEach(c => {
        const el = document.createElement('div');
        el.className = 'cafe-msg' + (c.role === 'user' ? ' mine' : '');
        el.innerHTML = '<span class="cafe-avatar">' + (c.role === 'user' ? '离' : '☾') + '</span>' +
          '<div class="cafe-bubble">' + escapeHtml(c.text) +
          (c.topic && c.role === 'matsuri' ? '<span class="cafe-topic">· ' + escapeHtml(c.topic) + '</span>' : '') + '</div>';
        box.appendChild(el);
      });
      box.scrollTop = box.scrollHeight;
    }
    const topics = $('#cafeTopics'); topics.innerHTML = '';
    const counts = {};
    state.cafeChats.filter(c => c.role === 'matsuri' && c.topic).forEach(c => { counts[c.topic] = (counts[c.topic] || 0) + 1; });
    const keys = Object.keys(counts);
    if (!keys.length) topics.innerHTML = '<span class="sub-text">还没有聊过的话题</span>';
    keys.forEach(k => {
      const tag = document.createElement('span'); tag.className = 'cafe-topic-tag';
      tag.textContent = k + ' × ' + counts[k]; topics.appendChild(tag);
    });
  }

  $('#cafeForm').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('#cafeInput').value.trim();
    if (!text) { toast('随便写一句就好'); return; }
    const { reply, topic, kind } = pickCafeReply(text);
    const now = Date.now();
    state.cafeChats.push({ id: uid(), role: 'user', text, at: now });
    state.cafeChats.push({ id: uid(), role: 'matsuri', text: reply, topic, kind, at: now + 1 });
    $('#cafeInput').value = '';
    save(); renderCafe();
    // 让右下角的 Matsuri 也把这句话说出来
    say(kind === 'crisis' ? '先去有人的地方。这个窗口不会关，什么时候写都行。' : reply);
    if (kind === 'crisis') toast('这件事要认真对待，先联系身边的人');
  });

  /* ---------- 积分 ---------- */
  $('#rewardForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#rewardName').value.trim();
    const cost = parseInt($('#rewardCost').value, 10);
    if (!name || !cost || cost < 1) { toast('写下奖励名字和需要的积分'); return; }
    state.rewards.push({ id: uid(), emoji: $('#rewardEmoji').value.trim() || '🎁', name, cost: Math.min(99999, cost) });
    $('#rewardForm').reset(); save(); renderPoints(); toast('奖励已上架');
  });

  function renderPoints() {
    const bal = balance(), earned = earnedTotal(), spent = spentTotal();
    $('#heroBalance').textContent = bal;
    $('#heroStats').textContent = '累计获得 ' + earned + ' · 已兑换 ' + spent;

    const grid = $('#rewardGrid'); grid.innerHTML = '';
    $('#rewardCount').textContent = state.rewards.length + ' 个奖励';
    if (!state.rewards.length) grid.innerHTML = '<div class="empty-state">还没有奖励。给自己设一个想要的东西吧。</div>';
    state.rewards.forEach(r => {
      const can = bal >= r.cost;
      const el = document.createElement('div'); el.className = 'reward-item';
      el.innerHTML = '<div class="reward-item-top"><span class="reward-emoji">' + escapeHtml(r.emoji) + '</span>' +
        '<button class="reward-del" aria-label="删除奖励">×</button></div>' +
        '<div class="reward-name">' + escapeHtml(r.name) + '</div>' +
        '<div class="reward-cost">✦ ' + r.cost + ' 分</div>' +
        '<div class="reward-progress"><div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, bal / r.cost * 100) + '%"></div></div>' +
        '<div class="reward-progress-text">' + (can ? '已经可以兑换了' : '还差 ' + (r.cost - bal) + ' 分') + '</div></div>' +
        '<button class="primary-btn"' + (can ? '' : ' disabled') + '>兑换</button>';
      el.querySelector('.reward-del').addEventListener('click', () => { state.rewards = state.rewards.filter(x => x.id !== r.id); save(); renderPoints(); });
      el.querySelector('.primary-btn').addEventListener('click', () => redeem(r));
      grid.appendChild(el);
    });

    const ledger = $('#ledgerList'); ledger.innerHTML = '';
    const items = [];
    state.tasks.filter(t => t.done && t.completedAt).forEach(t => items.push({ type: 'earn', name: '完成 · ' + t.title, amount: t.points, at: t.completedAt }));
    state.redemptions.forEach(r => items.push({ type: 'spend', name: '兑换 · ' + r.name, amount: r.cost, at: r.at }));
    items.sort((a, b) => b.at - a.at);
    if (!items.length) ledger.innerHTML = '<div class="empty-state">完成任务后，积分流水会出现在这里。</div>';
    items.slice(0, 12).forEach(it => {
      const el = document.createElement('div'); el.className = 'ledger-entry';
      el.innerHTML = '<span class="ledger-icon ' + it.type + '">' + (it.type === 'earn' ? '↑' : '↓') + '</span>' +
        '<div class="ledger-body"><div class="ledger-name">' + escapeHtml(it.name) + '</div><div class="ledger-time">' + fmtDateTime(it.at) + '</div></div>' +
        '<span class="ledger-amount ' + it.type + '">' + (it.type === 'earn' ? '+' : '−') + it.amount + '</span>';
      ledger.appendChild(el);
    });
  }

  function redeem(r) {
    if (balance() < r.cost) { toast('积分还不够'); return; }
    if (!confirm('用 ' + r.cost + ' 分兑换「' + r.name + '」吗？')) return;
    state.redemptions.push({ id: uid(), rewardId: r.id, name: r.name, cost: r.cost, at: Date.now() });
    save(); renderAll(); toast('兑换成功，记得真的去享受它'); say('奖励不是奖励，是你给自己留的余地。');
  }

  /* ---------- 备份/恢复 ---------- */
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'matsuri-room-backup-' + todayStr() + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('备份已下载');
  });
  $('#importBtn').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || !Array.isArray(data.tasks)) throw new Error('格式不对');
      if (!confirm('恢复备份会覆盖当前数据，继续吗？')) return;
      state = Object.assign(defaultState(), data); save(); renderAll(); toast('数据已恢复');
    } catch (err) { toast('备份文件读不出来：' + err.message); }
    e.target.value = '';
  });

  /* ---------- 陪同伴 ---------- */
  $('#companionBtn').addEventListener('click', companionClick);
  setTimeout(() => say(INITIAL_LINE), 900);

  renderAll();
})();

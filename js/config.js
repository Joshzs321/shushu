/*
 * ============ 想改内容，只改这个文件 ============
 * 改完保存，刷新 index.html 就能看到。
 * 注意：引号 ' 和逗号 , 必须是英文半角。
 *
 * ！！带「示例」两个字的地方都还没换成真的。不知道的不要编，去问送礼物的人 ！！
 *
 * 封面（第一页）洗出来的照片不在这里改：照片放 photos/第一页，
 * 文件名写成「数字-名字.jpg」（数字决定出现顺序，名字贴在那张照片的角上），
 * 换好以后运行一次：python tools/prepare_cover_photos.py
 */
window.ANNIV_CONFIG = {
  title: '转正纪念日',          // 封面大标题，也会印在大富翁棋盘中间
  startDate: '2026-08-19',        // 在一起的日期
  anniversaryDate: '2026-11-19',  // 纪念的那一天：封面天数算到这天为止。删掉这一行则按“今天”算

  // 不想要的页面写在这里。
  // 可选：p-film 胶卷  p-board 大富翁  p-table 小餐桌  p-hands 门票  p-game 小游戏  p-kanban 看板  p-vinyl 唱片机  p-finale 合照
  hidePages: [],

  // 背景音乐（默认关闭）。要用的话：把 mp3 放进 audio 文件夹，再去掉下面每行开头的 //
  // first: 一打开（第一次点击后）就循环播放的歌
  // second: 唱片机那一页换上的歌。不写 second，就只有背景音乐、没有唱片机那一页
  // label: 印在唱片中间、并显示成大数字的短标记，最多 3~4 个字符
  // music: {
  //   first: { file: 'audio/first.mp3', label: '99', name: '歌手《第一首歌》' },
  //   second: { file: 'audio/second.mp3', label: '100', name: '歌手《第二首歌》' },
  //   before: '官宣那天，我们用的是这首', // 换唱片之前的大字
  //   after: '今天，我们再往前走一步',   // 换唱片之后的大字
  // },

  // 小餐桌 —— 示例菜，换成对方真的爱吃 / 不爱吃的
  // love: true  = 对方的最爱，点了也拿不走
  // love: false = 对方不喜欢的，点一下就撤掉
  // say: 点这道菜时冒出来的一句话
  dishes: [
    { name: '葱白', icon: '🌿', love: false, say: '这个不要，撤走。' },
    { name: '火锅', icon: '🍲', love: true, say: '这个留下，冬天要吃很多次。' },
    { name: '鱼', icon: '🐟️', love: false, say: '不是我爸做的不吃。' },
    { name: '菠萝包', icon: '🥧', love: true, say: '菠萝 && 菠萝包，都是我的最爱。' },
    { name: '猕猴桃', icon: '🥝', love: false, say: '要剥皮的通通走开！' },
    { name: '蛋糕', icon: '🍰', love: true, say: '今天就能吃草莓蛋糕' },
  ],

  // 胶卷 · 拍立得上的小字，按 prepare_photos.py 打印的编号 #0、#1、#2… 一一对应
  // 现在用的是占位图，看不出内容，所以先留空（拍立得下面就不显示字）
  captions: ['', '', '', '', '', '', '', ''],

  // 大富翁 · 一路上的事，按这里的顺序出现（1~6 件）—— 全部是示例，换成你们真的那几件
  // tag: 卡片上的小标签   title: 大字   text: 下面那行小字
  // house: true 的那一件，会在棋盘中间盖起一座小房子
  journey: [
    { icon: '💬', tag: '第一次见面', title: '第一顿张无双老醋烧烤🍚', text: '不知道偷偷看了你多少次👀' },
    { icon: '⭐', tag: '第一次约会', title: '星星人拼豆😍', text: '看到你的第一眼，就下定了决心' },
    { icon: '❤️', tag: '表白', title: '我们在一起啦👦👧', text: '你教我的：我能做你的男朋友吗' },
    { icon: '🌠', tag: '分开', title: '等你回来😞', text: '原来想你的日子这么难熬' },
    { icon: '🎶', tag: '还愿', title: '石经寺回来设置的铃声', text: '老公你在哪儿，老婆想你啦~' },
    { icon: '🏠', tag: '约定', title: '不准离开我', text: '三姐化妆，二姐月嫂，说好了滴', house: true },
  ],

  // 大富翁 · 路上捡到的奖励（会循环使用）
  rewards: [
    { icon: '🫓', name: '100个包子'},
    { icon: '🎸', name: '专属吉他手' },
    { icon: '🤗', name: '抱抱券' },
    { icon: '😘', name: '亲亲一个' },
    { icon: '🧋', name: '奶茶无限续杯' },
    { icon: '💳', name: '工资卡' },
  ],

  // 看板 · 我们的计划
  // columns: 列定义，不写默认三列（待办 / 进行中 / 已完成）
  // cards: 卡片，column 填列的 id，color 用 hex 色值
  kanban: {
    columns: [
      { id: 'todo', name: '待办' },
      { id: 'doing', name: '进行中' },
      { id: 'done', name: '已完成' },
    ],
    cards: [
      { column: 'done', title: '第一次约会', text: '星星人拼豆，看到你的第一眼就下定了决心', color: '#f3b9bd' },
      { column: 'done', title: '在一起啦', text: '你教我的：我能做你的男朋友吗', color: '#f3b9bd' },
      { column: 'doing', title: '一起养女鹅', text: '说好了滴，三姐化妆，二姐月嫂', color: '#ffd23f' },
      { column: 'doing', title: '一起出国啦', text: '护照办好了，就差出发', color: '#7c9a7e' },
      { column: 'todo', title: '再也不分开', text: '不准离开我', color: '#d9482b' },
      { column: 'todo', title: '一起去看演唱会', text: '以后要多一张门票', color: '#6eaaff' },
    ],
  },

  // 结尾 · 写在合照旁边的话，一行一段 —— 这是草稿，最好换成自己的话
  letter: [
    "时间过得好快，转眼三个月。谢谢你出现在我的生活里，带给我很多温柔和惊喜",
    '原来被喜欢、喜欢一个人，是这么幸福的一件事',
    '曾经会担心热情消散，也质疑不安害怕过',
    '好在岁月缓缓，和你相处的日子，一点点抚平了所有顾虑',
    '心动没有褪色，反而酿成安稳的欢喜，期待往后还有很多时日，与你相伴',
  ],
  sign: '—— Josh ❤️ Anna',
};

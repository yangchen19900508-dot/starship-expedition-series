export type ExpeditionStageId =
  | 'briefing'
  | 'stage1_cargo'
  | 'stage2_chem_vacuum'
  | 'cg1_launch'
  | 'stage3_lander'
  | 'cg2_moonwalk'
  | 'stage4_electrolysis'
  | 'cg3_victory'
  | 'debrief';

export type CargoSide = 'left' | 'right';

export interface CargoEquipment {
  id: string;
  name: string;
  weight: number;
  icon: string;
  required: boolean;
  reason: string;
  detail: string;
  defaultSide: CargoSide;
  voiceId: string;
  voiceFile: string;
  category: 'core' | 'science' | 'fun';
}

export interface KnowledgeCardItem {
  id: string;
  stageNum: 1 | 2 | 3 | 4;
  subject: '数学工程' | '航天化学' | '物理力学' | '航天天文';
  icon: string;
  title: string;
  summary: string;
  deepFact: string;
  speaker: 'laiki' | 'commander';
  voiceId: string;
  voiceFile: string;
}

export interface BonusChallengeItem {
  id: string;
  stageNum: 1 | 2 | 3 | 4;
  badge: string;
  question: string;
  options: { key: string; label: string }[];
  correctKey: string;
  explanation: string;
  questionVoiceId: string;
  questionVoiceFile: string;
  answerVoiceId: string;
  answerVoiceFile: string;
}

export const EP1_CONSTANTS = {
  MAX_PAYLOAD_KG: 1000,
  MAX_IMBALANCE_KG: 80,
  TRIP_DAYS: 6,
  WATER_PER_DAY: 15,
  FOOD_PER_DAY: 10,
  OXYGEN_PER_DAY: 15,
  // 6 * (15 + 10 + 15) = 240 kg 生存补给
  REQUIRED_WATER_KG: 90,
  REQUIRED_FOOD_KG: 60,
  REQUIRED_OXYGEN_KG: 90,
};

export const EP1_EQUIPMENT: CargoEquipment[] = [
  {
    id: 'lunar_rover',
    name: '星际月球车',
    weight: 420,
    icon: '🚙',
    required: true,
    reason: '前往月球南极阴影坑必备交通工具',
    detail: '采用镂空钛合金防滑轮，不怕月球零下180度低温，能在松软月壤上稳稳爬坡！',
    defaultSide: 'left',
    voiceId: 'ep1_gear_rover',
    voiceFile: 'ep1/ep1_gear_rover.mp3',
    category: 'core',
  },
  {
    id: 'ice_drill',
    name: '南极水冰钻探机',
    weight: 220,
    icon: '⛏️',
    required: true,
    reason: '钻取地下永冻水冰的核心任务设备',
    detail: '月球南极的永冻冰比岩石还硬！钻探机装有高强度螺旋钻头，能深入地下取样。',
    defaultSide: 'right',
    voiceId: 'ep1_gear_drill',
    voiceFile: 'ep1/ep1_gear_drill.mp3',
    category: 'core',
  },
  {
    id: 'thermal_control',
    name: '温控维生仪',
    weight: 100,
    icon: '🌡️',
    required: true,
    reason: '抵御月球白天 +127°C / 夜晚 -173°C 剧烈温差',
    detail: '月球没有大气层保暖，温差超过300度！温控仪像超级智能空调，让舱内永远保持22度。',
    defaultSide: 'right',
    voiceId: 'ep1_gear_thermal',
    voiceFile: 'ep1/ep1_gear_thermal.mp3',
    category: 'core',
  },
  {
    id: 'extra_battery',
    name: '超重备用大电池',
    weight: 180,
    icon: '🔋',
    required: false,
    reason: '备用电源（可选，但非常重，容易超重！）',
    detail: '虽然能多存一点电，但重达180千克！月球南极山峰有充足阳光，太阳能板就够用啦。',
    defaultSide: 'right',
    voiceId: 'ep1_gear_battery',
    voiceFile: 'ep1/ep1_gear_battery.mp3',
    category: 'science',
  },
  {
    id: 'snack_box',
    name: '豪华太空冰淇淋箱',
    weight: 140,
    icon: '🍦',
    required: false,
    reason: '来奇流口水想带，但会挤占宝贵载重哦',
    detail: '汪呜！冻干冰淇淋超好吃，但带140千克零食飞上天，火箭要多烧将近一吨半燃料呢！',
    defaultSide: 'left',
    voiceId: 'ep1_gear_snack',
    voiceFile: 'ep1/ep1_gear_snack.mp3',
    category: 'fun',
  },
];

export const EP1_KNOWLEDGE_CARDS: KnowledgeCardItem[] = [
  // 第 1 关（3 张）
  {
    id: 'wiki_rocket_eq',
    stageNum: 1,
    subject: '数学工程',
    icon: '🚀',
    title: '火箭的“燃料雪球”秘密',
    summary: '把 1 千克东西送上月球，起飞时大约要消耗 10 千克以上燃料！',
    deepFact:
      '这就是著名的“齐奥尔科夫斯基火箭方程”！因为燃料自己也有重量，火箭不仅要推起飞船，还要先推起还没烧完的燃料，所以每省下 1 千克无用重量，就能省下好大一桶燃料！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_rocket_eq',
    voiceFile: 'ep1/ep1_wiki_rocket_eq.mp3',
  },
  {
    id: 'wiki_com_balance',
    stageNum: 1,
    subject: '数学工程',
    icon: '⚖️',
    title: '货舱为什么必须左右配平？',
    summary: '左右重量不均会让火箭“质心”偏斜，起飞后会翻跟头！',
    deepFact:
      '就像玩跷跷板一样，如果左侧比右侧重太多，火箭发动机往下喷火时，推力没法正对重心，飞船就会歪向一边甚至失控。航天工程师装货时要精确算到每一千克！',
    speaker: 'laiki',
    voiceId: 'ep1_wiki_com_balance',
    voiceFile: 'ep1/ep1_wiki_com_balance.mp3',
  },
  {
    id: 'wiki_moon_temp',
    stageNum: 1,
    subject: '航天天文',
    icon: '🌡️',
    title: '为什么月球昼夜温差超过 300°C？',
    summary: '地球有厚厚的大气层当“棉被”，月球却光秃秃没有空气。',
    deepFact:
      '月球自转一圈要整整 27 天多，相当于连续晒 14 天大太阳（+127°C 能把水烧开），再连续黑 14 天极夜（-173°C 比南极冰川还冷得多），所以航天服和温控仪缺一不可！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_moon_temp',
    voiceFile: 'ep1/ep1_wiki_moon_temp.mp3',
  },
  // 第 2 关（2 张）
  {
    id: 'wiki_white_mist',
    stageNum: 2,
    subject: '航天化学',
    icon: '☁️',
    title: '火箭起飞前冒的“白烟”其实是水雾！',
    summary: '不是着火了，而是超低温液氢液氧把周围空气冻出了小水滴！',
    deepFact:
      '液氢低至零下 253°C，液氧低至零下 183°C！当它们灌进箭体储罐时，火箭外壳冰冷刺骨，发射场空气里的水蒸气一碰到冰冷的箭体就液化成滚滚白雾，和夏天冰棍冒白气是同一个原理！',
    speaker: 'laiki',
    voiceId: 'ep1_wiki_white_mist',
    voiceFile: 'ep1/ep1_wiki_white_mist.mp3',
  },
  {
    id: 'wiki_oxidizer',
    stageNum: 2,
    subject: '航天化学',
    icon: '🔥',
    title: '太空没有氧气，火箭怎么点火？',
    summary: '汽车靠吸空气烧油，火箭却把“燃料”和“氧气”全背在身上！',
    deepFact:
      '火焰燃烧必须同时有“燃料”和“氧气”。飞机能在天空吸空气，但冲出大气层后全是真空。因此火箭必须自带超级浓缩的液氧当“氧化剂”，在真空里照样能喷出万丈火焰！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_oxidizer',
    voiceFile: 'ep1/ep1_wiki_oxidizer.mp3',
  },
  // 第 3 关（3 张）
  {
    id: 'wiki_galileo_drop',
    stageNum: 3,
    subject: '物理力学',
    icon: '🪶',
    title: '月球经典实验：锤子和羽毛同时落地！',
    summary: '1971 年宇航员在月球同时松手，重锤子和轻羽毛竟然一起触地！',
    deepFact:
      '在地球上羽毛落得慢，并不是因为它轻，而是被空气阻力托住了。月球表面完全真空，没有空气捣乱，不管多重的东西，引力加速度都是完全一样的 1.62 m/s²！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_galileo_drop',
    voiceFile: 'ep1/ep1_wiki_galileo_drop.mp3',
  },
  {
    id: 'wiki_moon_gravity',
    stageNum: 3,
    subject: '物理力学',
    icon: '🦘',
    title: '地球 9.8 vs 月球 1.62：一跳 6 倍高！',
    summary: '月球质量小，表面引力只有地球的约六分之一。',
    deepFact:
      '如果你在地球上背着 60 千克重的宇航服几乎走不动，到了月球上感觉只像背着 10 千克的小书包！所以阿波罗宇航员在月面上走路都像袋鼠一样一蹦一跳的！',
    speaker: 'laiki',
    voiceId: 'ep1_wiki_moon_gravity',
    voiceFile: 'ep1/ep1_wiki_moon_gravity.mp3',
  },
  {
    id: 'wiki_radio_delay',
    stageNum: 3,
    subject: '航天天文',
    icon: '📡',
    title: '光速每秒 30 万千米，地月通话也要等 1.3 秒！',
    summary: '地月相距 38.4 万千米，无线电波飞一个单程就需要约 1.3 秒。',
    deepFact:
      '这就是为什么地面指挥官问一句“着陆顺利吗”，要等一来一回接近 3 秒钟才能听到宇航员的回答！以后我们去火星时，单程通信延迟甚至会达到 4 到 20 分钟呢！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_radio_delay',
    voiceFile: 'ep1/ep1_wiki_radio_delay.mp3',
  },
  // 第 4 关（2 张）
  {
    id: 'wiki_shadow_ice',
    stageNum: 4,
    subject: '航天天文',
    icon: '🧊',
    title: '南极永久阴影坑：几十亿年晒不到太阳！',
    summary: '月球自转轴几乎笔直，南极深坑底部永远处于 -200°C 的极寒黑夜。',
    deepFact:
      '在几十亿年间，无数彗星和小行星撞击月球带来了水分子。阳光照到的地方水很快蒸发逃散，但掉进南极永久阴影坑的水被瞬间冻成坚冰，成为人类建月球基地的“生命宝藏”！',
    speaker: 'commander',
    voiceId: 'ep1_wiki_shadow_ice',
    voiceFile: 'ep1/ep1_wiki_shadow_ice.mp3',
  },
  {
    id: 'wiki_electrolysis_2to1',
    stageNum: 4,
    subject: '航天化学',
    icon: '⚗️',
    title: '神奇的 2:1：电解水为什么氢气正好是氧气两倍？',
    summary: '每个水分子 H₂O 都由 2 个氢原子和 1 个氧原子拼成！',
    deepFact:
      '当太阳能电池把电流送进水里，每个水分子都被“咔嚓”拆成 2 份氢气和 1 份氧气！仔细观察电解槽试管刻度，负极收集到的氢气体积永远刚好是正极氧气的 2 倍，一分不差！',
    speaker: 'laiki',
    voiceId: 'ep1_wiki_electrolysis_2to1',
    voiceFile: 'ep1/ep1_wiki_electrolysis_2to1.mp3',
  },
];

export const EP1_BONUS_CHALLENGES: Record<1 | 2 | 3 | 4, BonusChallengeItem> = {
  1: {
    id: 'bonus_stage1',
    stageNum: 1,
    badge: '第 1 关 · 小科学家高阶数学题',
    question:
      '如果下一次任务我们要去更远的火星，每天消耗的补给不变（水 15 kg、食物 10 kg、氧气 15 kg，每天共 40 kg），那么飞行 30 天一共需要多少千克生存补给？',
    options: [
      { key: 'A', label: 'A. 400 千克' },
      { key: 'B', label: 'B. 1,200 千克' },
      { key: 'C', label: 'C. 800 千克' },
      { key: 'D', label: 'D. 2,400 千克' },
    ],
    correctKey: 'B',
    explanation:
      '太棒啦！先算每天总共 15 + 10 + 15 = 40 千克，再算 40 × 30 = 1,200 千克！或者发现 30 天刚好是 6 天的 5 倍，240 × 5 = 1,200 千克！',
    questionVoiceId: 'ep1_bonus1_q',
    questionVoiceFile: 'ep1/ep1_bonus1_q.mp3',
    answerVoiceId: 'ep1_bonus1_a',
    answerVoiceFile: 'ep1/ep1_bonus1_a.mp3',
  },
  2: {
    id: 'bonus_stage2',
    stageNum: 2,
    badge: '第 2 关 · 小科学家高阶化学比例题',
    question:
      '超级重型星舰需要加注 18 罐液氢。按照液氢与液氧 2 : 1 的黄金化学比例，一共需要配多少罐液氧，火箭总共装了多少罐推进剂？',
    options: [
      { key: 'A', label: 'A. 6 罐液氧，共 24 罐' },
      { key: 'B', label: 'B. 9 罐液氧，共 27 罐' },
      { key: 'C', label: 'C. 12 罐液氧，共 30 罐' },
      { key: 'D', label: 'D. 36 罐液氧，共 54 罐' },
    ],
    correctKey: 'B',
    explanation:
      '满分逻辑！液氢是液氧的 2 倍，所以液氧 = 18 ÷ 2 = 9 罐；总共加注 18 + 9 = 27 罐推进剂！',
    questionVoiceId: 'ep1_bonus2_q',
    questionVoiceFile: 'ep1/ep1_bonus2_q.mp3',
    answerVoiceId: 'ep1_bonus2_a',
    answerVoiceFile: 'ep1/ep1_bonus2_a.mp3',
  },
  3: {
    id: 'bonus_stage3',
    stageNum: 3,
    badge: '第 3 关 · 小科学家高阶物理力学题',
    question:
      '我们的星际月球车在地球上称重是 420 千克。因为月球表面引力只有地球的六分之一，把它运到月球表面称重，感觉大约有多重？',
    options: [
      { key: 'A', label: 'A. 42 千克' },
      { key: 'B', label: 'B. 70 千克' },
      { key: 'C', label: 'C. 140 千克' },
      { key: 'D', label: 'D. 210 千克' },
    ],
    correctKey: 'B',
    explanation:
      '神准心算！420 ÷ 6 = 70 千克！虽然月球车的“质量”没变，但月球引力变小到六分之一，所以推起来感觉轻松了 6 倍！',
    questionVoiceId: 'ep1_bonus3_q',
    questionVoiceFile: 'ep1/ep1_bonus3_q.mp3',
    answerVoiceId: 'ep1_bonus3_a',
    answerVoiceFile: 'ep1/ep1_bonus3_a.mp3',
  },
  4: {
    id: 'bonus_stage4',
    stageNum: 4,
    badge: '第 4 关 · 小科学家高阶化学守恒题',
    question:
      '月球南极电解水制氧站连续工作一小时，正极试管收集到了 15 升救命氧气。请问负极试管同时收集到了多少升返程氢气？',
    options: [
      { key: 'A', label: 'A. 7.5 升' },
      { key: 'B', label: 'B. 15 升' },
      { key: 'C', label: 'C. 30 升' },
      { key: 'D', label: 'D. 45 升' },
    ],
    correctKey: 'C',
    explanation:
      '完全正确！水分子 H₂O 拆开后，氢气体积永远是氧气的 2 倍！15 × 2 = 30 升氢气，正好用来当返程火箭的超级清洁燃料！',
    questionVoiceId: 'ep1_bonus4_q',
    questionVoiceFile: 'ep1/ep1_bonus4_q.mp3',
    answerVoiceId: 'ep1_bonus4_a',
    answerVoiceFile: 'ep1/ep1_bonus4_a.mp3',
  },
};

export interface CutsceneConfig {
  id: 'cg1' | 'cg2' | 'cg3';
  title: string;
  subtitle: string;
  durationBadge: string;
  videoFile: string;
  fallbackImage: string;
  narrationAudio: string;
  caption: string;
  speaker: '指挥官' | '来奇';
}

export const EP1_CUTSCENES: Record<'cg1' | 'cg2' | 'cg3', CutsceneConfig> = {
  cg1: {
    id: 'cg1',
    title: '🎬 第一幕 · 烈焰腾空 · 飞向 38 万千米外',
    subtitle: '超低温白雾翻涌点火 → 穿破云层助推器分离 → 跃入深空轨道回望蓝地球！',
    durationBadge: 'IMAX 1080P · 多镜头加长版',
    videoFile: './assets/videos/ep1_cg1_launch.mp4',
    fallbackImage: './assets/expedition/ep1_cg1_keyframe.jpg',
    narrationAudio: 'ep1/ep1_cg1_narration.mp3',
    caption:
      '“三、二、一，主引擎点火！液氢液氧二比一轰鸣喷射，星际探索号冲破发射台白雾与万米云层，抛离助推器，沿着奔月轨道全速驶向三十八万千米外的月球！”',
    speaker: '指挥官',
  },
  cg2: {
    id: 'cg2',
    title: '🎬 第二幕 · 南极着陆 · 踏足静海望地球',
    subtitle: '反推引擎扬起月尘稳稳触地 → 呦呦舰长与小狗来奇迈出月球第一步！',
    durationBadge: 'IMAX 1080P · 多镜头加长版',
    videoFile: './assets/videos/ep1_cg2_moonwalk.mp4',
    fallbackImage: './assets/expedition/ep1_cg2_keyframe.jpg',
    narrationAudio: 'ep1/ep1_cg2_narration.mp3',
    caption:
      '“反推火焰轻吻月壤，登月舱稳稳停进月球南极靶心！舱门开启，呦呦舰长与小狗来奇在六分之一轻重力下迈出第一步，漆黑深空之中，蔚蓝的地球家园正静静升起！”',
    speaker: '指挥官',
  },
  cg3: {
    id: 'cg3',
    title: '🎬 终幕 · 水冰灯塔点亮 · 星盘插旗凯旋',
    subtitle: '月球南极前哨基地穹顶通电点亮 → 呦呦与来奇插旗致敬圆满凯旋！',
    durationBadge: 'IMAX 1080P · 多镜头加长版',
    videoFile: './assets/videos/ep1_cg3_victory.mp4',
    fallbackImage: './assets/expedition/ep1_cg3_keyframe.jpg',
    narrationAudio: 'ep1/ep1_cg3_narration.mp3',
    caption:
      '“汪呜！太阳能阵列与水冰制氧穹顶全部点亮啦！星盘旗帜稳稳插上月球南极，呦呦舰长用数学、物理和化学的力量，建起了人类第一座深空灯塔！”',
    speaker: '来奇',
  },
};

export interface DebriefCard {
  id: string;
  subject: string;
  color: string;
  title: string;
  summary: string;
  voiceId: string;
  voiceFile: string;
}

export const EP1_DEBRIEF_CARDS: DebriefCard[] = [
  {
    id: 'debrief_math',
    subject: '📐 数学工程',
    color: 'text-sky-300 border-sky-400/45 bg-sky-500/15',
    title: '乘法预算、质心平衡与火箭方程',
    summary:
      '精准算出 6 天往返所需的 240 千克生存补给（水90 + 食物60 + 氧气90），调平左右货舱质心不偏斜，并在 1,000 千克运载红线内配齐月球车、钻探机与温控仪！',
    voiceId: 'ep1_debrief_math',
    voiceFile: 'ep1/ep1_debrief_math.mp3',
  },
  {
    id: 'debrief_chem',
    subject: '🧪 航天化学',
    color: 'text-emerald-300 border-emerald-400/45 bg-emerald-500/15',
    title: '超低温液化与水的“拼拆可逆魔法”',
    summary:
      '把液氢降温到零下 253°C、液氧降到零下 183°C，懂得发射台白雾是空气水蒸气液化；2 份液氢 + 1 份液氧燃烧生成水，在月球通电电解又按 2:1 拆回返程氢气与救命氧气！',
    voiceId: 'ep1_debrief_chem',
    voiceFile: 'ep1/ep1_debrief_chem.mp3',
  },
  {
    id: 'debrief_phys',
    subject: '⚡ 物理力学',
    color: 'text-amber-300 border-amber-400/45 bg-amber-500/15',
    title: '真空无阻力、反作用力与 1/6g 重力对比',
    summary:
      '通过真空实验明白降落伞在月球失效、火苗熄灭必须自带氧化剂；对比地球 9.8 与月球 1.62 米每秒平方加速度，亲手避开陨石坑在 1/6 轻重力下稳稳软着陆！',
    voiceId: 'ep1_debrief_phys',
    voiceFile: 'ep1/ep1_debrief_phys.mp3',
  },
  {
    id: 'debrief_astro',
    subject: '🔭 航天天文',
    color: 'text-purple-300 border-purple-400/45 bg-purple-500/15',
    title: '300°C 极昼夜温差与南极永久阴影坑水冰',
    summary:
      '认识月球无大气层带来的 300°C 超大温差、地月 1.3 秒光速通信延迟，并用雷达在南极零下 200°C 永久阴影坑里找到亿年远古水冰，展开太阳能阵列建立基地！',
    voiceId: 'ep1_debrief_astro',
    voiceFile: 'ep1/ep1_debrief_astro.mp3',
  },
];

export const PASSPORT_PLANETS = [
  {
    id: 'moon',
    episode: '第 1 集',
    icon: '🌙',
    name: '月球南极前哨',
    badgeTitle: '月球南极先锋勋章',
    desc: '1/6g 轻重力 · 水冰电解制氧灯塔',
    available: true,
  },
  {
    id: 'mars',
    episode: '第 2 集',
    icon: '🔴',
    name: '火星奥林帕斯',
    badgeTitle: '红色星球拓荒勋章',
    desc: '稀薄大气减速 · CO₂ 合成甲烷燃料',
    available: false,
  },
  {
    id: 'europa',
    episode: '第 3 集',
    icon: '🧊',
    name: '木卫二冰下海',
    badgeTitle: '深海冰钻探险勋章',
    desc: '百千米冰壳穿刺 · 寻找地外生命热泉',
    available: false,
  },
  {
    id: 'titan',
    episode: '第 4 集',
    icon: '🪐',
    name: '土卫六泰坦星',
    badgeTitle: '甲烷湖泊飞行勋章',
    desc: '浓密氮气旋翼飞行 · 液态甲烷海洋',
    available: false,
  },
];

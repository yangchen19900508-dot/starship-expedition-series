import {
  BonusChallengeItem,
  CutsceneConfig,
  DebriefCard,
  KnowledgeCardItem,
} from './episode1Data';

export type Ep2StageId =
  | 'briefing'
  | 'stage1_hohmann'
  | 'stage2_edl'
  | 'cg1_edl_movie'
  | 'stage3_geology'
  | 'cg2_landscape_movie'
  | 'stage4_base'
  | 'cg3_base_victory'
  | 'debrief';

export interface MarsLandmark {
  id: 'olympus' | 'valles' | 'jezero' | 'polar_cap';
  icon: string;
  name: string;
  subtitle: string;
  elevation: string;
  temperature: string;
  waterSignal: string;
  terrainRisk: string;
  sunlight: string;
  scienceFinding: string;
  isBestSite: boolean;
  siteVerdict: string;
  mapX: number; // %
  mapY: number; // %
  voiceId: string;
  voiceFile: string;
}

export const EP2_MARS_LANDMARKS: MarsLandmark[] = [
  {
    id: 'olympus',
    icon: '🌋',
    name: '奥林帕斯山',
    subtitle: '太阳系最高超级火山',
    elevation: '海拔 +21,900 米（珠峰的 2.5 倍！）',
    temperature: '-75°C（山顶极寒）',
    waterSignal: '微弱（干燥熔岩）',
    terrainRisk: '气压只有海平面的 1/12，太稀薄！',
    sunlight: '充足（92%）',
    scienceFinding:
      '底部宽达 600 千米！因为火星没有像地球那样的地壳板块漂移，岩浆几亿年都在同一个地方往上冒，堆出了太阳系最高的盾状火山！',
    isBestSite: false,
    siteVerdict: '奥林帕斯山顶气压太低、缺地下水冰，不适合当第一座长期居住基地哦！',
    mapX: 22,
    mapY: 36,
    voiceId: 'ep2_geo_olympus',
    voiceFile: 'ep2/ep2_geo_olympus.mp3',
  },
  {
    id: 'valles',
    icon: '🏜️',
    name: '水手号大峡谷',
    subtitle: '太阳系最长最深的裂谷伤疤',
    elevation: '谷底深达 -7,000 米',
    temperature: '-40°C ~ -90°C',
    waterSignal: '中等（峭壁偶见季节性盐水条纹）',
    terrainRisk: '悬崖陡峭易塌方、谷底日照太短',
    sunlight: '偏弱（48%）',
    scienceFinding:
      '全长超过 4,000 千米，相当于从中国北京一直裂到海南再折返！如果把它放进地球，能一口气横跨整个美洲大陆！',
    isBestSite: false,
    siteVerdict: '水手峡谷峭壁太陡容易落石，而且阳光照进谷底时间短，太阳能发电不足！',
    mapX: 48,
    mapY: 58,
    voiceId: 'ep2_geo_valles',
    voiceFile: 'ep2/ep2_geo_valles.mp3',
  },
  {
    id: 'jezero',
    icon: '🌊',
    name: '杰泽罗古湖床',
    subtitle: '35 亿年前的远古大河三角洲',
    elevation: '平坦盆地 -2,500 米',
    temperature: '-20°C ~ -80°C（相对温和）',
    waterSignal: '极强！发现粘土矿物与浅层地下冰脉！',
    terrainRisk: '地势平坦开阔，安全易降落与施工',
    sunlight: '非常充足（95%）',
    scienceFinding:
      '这里 35 亿年前曾是一片波光粼粼的大湖泊！雷达探测到地下浅层藏着珍贵水冰，冲积平原又平坦宽阔，非常适合 3D 打印建基地！',
    isBestSite: true,
    siteVerdict: '满分选址！杰泽罗古湖床兼具平坦地形、充足日照和浅层水冰，正是奥林帕斯前哨基地的完美家园！',
    mapX: 74,
    mapY: 42,
    voiceId: 'ep2_geo_jezero',
    voiceFile: 'ep2/ep2_geo_jezero.mp3',
  },
  {
    id: 'polar_cap',
    icon: '❄️',
    name: '火星北极冰冠',
    subtitle: '干冰与水冰层叠的冰封世界',
    elevation: '高纬度冰原 +1,000 米',
    temperature: '-125°C（连空气都冻成雪！）',
    waterSignal: '丰富（表层覆盖厚厚干冰）',
    terrainRisk: '极夜长达半年，太阳能完全停摆',
    sunlight: '极弱（冬季 0%）',
    scienceFinding:
      '火星冬天冷到零下 125 度，空气里的二氧化碳竟然会直接凝华成“干冰雪花”飘落下来，把北极盖得白茫茫一片！',
    isBestSite: false,
    siteVerdict: '北极冰冠太冷了，还有漫长的极夜，第一座人类基地选在温和向阳的古湖床更安全！',
    mapX: 52,
    mapY: 16,
    voiceId: 'ep2_geo_polar',
    voiceFile: 'ep2/ep2_geo_polar.mp3',
  },
];

export const EP2_KNOWLEDGE_CARDS: KnowledgeCardItem[] = [
  // 第 1 关（3 张）
  {
    id: 'ep2_wiki_hohmann',
    stageNum: 1,
    subject: '数学工程',
    icon: '🛰️',
    title: '每 26 个月才开一次的“火星直通车”',
    summary: '地球跑得快（365 天/圈），火星跑得慢（687 天/圈），要算准交会提前角！',
    deepFact:
      '地球和火星都在绕太阳奔跑。如果随便起飞，飞船飞到火星轨道时火星早就跑远了！工程师用“霍曼转移椭圆轨道”，趁火星刚好领先地球 44 度时发射，7 个月后正好完美撞上火星，最省燃料！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_hohmann',
    voiceFile: 'ep2/ep2_wiki_hohmann.mp3',
  },
  {
    id: 'ep2_wiki_water_loop',
    stageNum: 1,
    subject: '数学工程',
    icon: '♻️',
    title: '空间站 90% 水循环魔法：把 2 吨水省成 200 千克！',
    summary: '去火星单程要飞 7 个月，全靠火箭硬带饮用水会重到飞不动！',
    deepFact:
      '真实空间站和火星飞船装有超级净水循环系统，能把宇航员呼出的水蒸气、洗澡水全部过滤提纯到比矿泉水还干净！循环率高达 90%，原来要带 2,000 千克水，现在只要带十分之一就能喝完整个航程！',
    speaker: 'laiki',
    voiceId: 'ep2_wiki_water_loop',
    voiceFile: 'ep2/ep2_wiki_water_loop.mp3',
  },
  {
    id: 'ep2_wiki_mars_delay',
    stageNum: 1,
    subject: '航天天文',
    icon: '📡',
    title: '地火通信延迟 4 到 20 分钟：飞船必须学会“自己开自己”！',
    summary: '火星离地球 5,500 万到 4 亿千米，连最快的光也要跑好几分钟！',
    deepFact:
      '在月球通话只要等 1.3 秒，但在火星发一句“请求降落”，地球可能 12 分钟后才听到，回复回来又过 12 分钟！所以降落火星的“恐怖七分钟”地球根本来不及遥控，全靠舰载计算机和现场小舰长自主决策！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_mars_delay',
    voiceFile: 'ep2/ep2_wiki_mars_delay.mp3',
  },
  // 第 2 关（2 张）
  {
    id: 'ep2_wiki_thin_atmo',
    stageNum: 2,
    subject: '物理力学',
    icon: '🔥',
    title: '火星大气只有地球 1%，为什么还会烧到 1,600°C？',
    summary: '因为飞船冲进大气层的速度高达每秒 5.5 千米（音速的 20 倍）！',
    deepFact:
      '飞船速度太快了，把前方稀薄的二氧化碳狠狠压缩成超高温度的等离子火球，必须靠黑色陶瓷防热大底扛住 1,600°C 高温；可等速度降下来，稀薄空气又兜不住巨型重飞船，所以最后还得抛伞改用反推火箭刹车！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_thin_atmo',
    voiceFile: 'ep2/ep2_wiki_thin_atmo.mp3',
  },
  {
    id: 'ep2_wiki_mars_gravity',
    stageNum: 2,
    subject: '物理力学',
    icon: '⚖️',
    title: '火星 0.38g 引力：介于地球和月球之间的弹性世界！',
    summary: '火星表面重力加速度是 3.72 m/s²，大约是地球 9.8 m/s² 的 38%。',
    deepFact:
      '如果一个 100 千克重的机器人来到火星，称起来感觉只有 38 千克！它比月球（1/6g）更有脚踏实地的感觉，但又比地球轻快得多，搬运火星基地建材轻松超过两倍！',
    speaker: 'laiki',
    voiceId: 'ep2_wiki_mars_gravity',
    voiceFile: 'ep2/ep2_wiki_mars_gravity.mp3',
  },
  // 第 3 关（3 张）
  {
    id: 'ep2_wiki_olympus_giant',
    stageNum: 3,
    subject: '航天天文',
    icon: '🌋',
    title: '为什么火星能长出比珠峰高 2.5 倍的奥林帕斯山？',
    summary: '两大秘密：火星没有板块漂移 + 火星引力只有地球 38%！',
    deepFact:
      '地球上的火山会随着地壳板块移动而熄火换地方，但火星外壳纹丝不动，岩浆几亿年对着同一个出口拼命喷发；加上火星重力小、山体不容易把自己压垮，最终长出了高达 21.9 千米的太阳系第一高峰！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_olympus_giant',
    voiceFile: 'ep2/ep2_wiki_olympus_giant.mp3',
  },
  {
    id: 'ep2_wiki_rust_red',
    stageNum: 3,
    subject: '航天化学',
    icon: '🪨',
    title: '火星为什么通体橘红？原来它是一颗“生了锈”的星球！',
    summary: '火星地表尘埃富含大量氧化铁（Fe₂O₃），和铁钉生锈是同一种物质！',
    deepFact:
      '几十亿年前火星地表岩石含有大量铁元素，与远古的水和少量氧发生氧化反应，变成了遍布全球的铁锈红尘土！风一吹起来，整片天空都染成温暖的杏黄色。',
    speaker: 'laiki',
    voiceId: 'ep2_wiki_rust_red',
    voiceFile: 'ep2/ep2_wiki_rust_red.mp3',
  },
  {
    id: 'ep2_wiki_blue_sunset',
    stageNum: 3,
    subject: '物理力学',
    icon: '🌅',
    title: '为什么火星的日落竟然是“冰蓝色”的？',
    summary: '地球白天蓝天、黄昏红日落；火星刚好反过来——白天红天、黄昏蓝日落！',
    deepFact:
      '火星空气里漂浮着颗粒极细的赤铁矿微尘，它们特别擅长把红光往四周散射掉，却让蓝光沿着太阳方向向前穿透（米氏前向散射）。所以每当夕阳西下，太阳周围就会浮现一圈如梦似幻的蓝色光晕！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_blue_sunset',
    voiceFile: 'ep2/ep2_wiki_blue_sunset.mp3',
  },
  // 第 4 关（2 张）
  {
    id: 'ep2_wiki_3d_dome',
    stageNum: 4,
    subject: '物理力学',
    icon: '🏗️',
    title: '为什么火星房子要用 3D 打印机拿红土盖 2 米厚壳？',
    summary: '火星没有地球那样的全球磁场盾牌，需要厚厚火星土壤挡住宇宙射线！',
    deepFact:
      '从地球运砖头去火星太贵啦！科学家设计了巨型 3D 打印机械臂，就地取材挖火星红土，用微波或太阳能把红土烧结成坚固的陶瓷拱顶，既能防剧烈沙尘暴、又能像防辐射棉被一样保护基地里的呦呦和来奇！',
    speaker: 'commander',
    voiceId: 'ep2_wiki_3d_dome',
    voiceFile: 'ep2/ep2_wiki_3d_dome.mp3',
  },
  {
    id: 'ep2_wiki_sabatier_farm',
    stageNum: 4,
    subject: '航天化学',
    icon: '🌱',
    title: '萨巴蒂尔魔术与火星种菜：先“洗土”再开花！',
    summary: '把火星 95% 二氧化碳变甲烷燃料和水；种菜前要先洗掉土壤里的有毒高氯酸盐！',
    deepFact:
      '在 400°C 催化剂反应器里，1 份二氧化碳 + 4 份氢气会神奇变成 1 份甲烷燃料和 2 份纯净水！另外火星土壤含有对人体有害的高氯酸盐，必须先用水冲洗干净或改用无土水培，再打开红蓝 LED 灯，绿油油的生菜就能在火星发芽啦！',
    speaker: 'laiki',
    voiceId: 'ep2_wiki_sabatier_farm',
    voiceFile: 'ep2/ep2_wiki_sabatier_farm.mp3',
  },
];

export const EP2_BONUS_CHALLENGES: Record<1 | 2 | 3 | 4, BonusChallengeItem> = {
  1: {
    id: 'ep2_bonus_stage1',
    stageNum: 1,
    badge: '火星第 1 关 · 高阶轨道数学题',
    question:
      '飞往火星的霍曼转移最佳发射窗口大约每 26 个月开放一次。如果我们在今年 1 月抓住窗口出发，错过了要等下一次窗口，大约是几年零几个月之后？',
    options: [
      { key: 'A', label: 'A. 1 年零 6 个月' },
      { key: 'B', label: 'B. 2 年零 2 个月' },
      { key: 'C', label: 'C. 2 年零 6 个月' },
      { key: 'D', label: 'D. 3 年整' },
    ],
    correctKey: 'B',
    explanation:
      '神准换算！一年有 12 个月，2 年是 24 个月，26 - 24 = 2 个月，所以 26 个月正好是 2 年零 2 个月！',
    questionVoiceId: 'ep2_bonus1_q',
    questionVoiceFile: 'ep2/ep2_bonus1_q.mp3',
    answerVoiceId: 'ep2_bonus1_a',
    answerVoiceFile: 'ep2/ep2_bonus1_a.mp3',
  },
  2: {
    id: 'ep2_bonus_stage2',
    stageNum: 2,
    badge: '火星第 2 关 · 高阶物理引力题',
    question:
      '我们的火星基地建设机器人连同工具在地球上重 200 千克。已知火星引力大约是地球的 0.38 倍（100 千克在火星约重 38 千克），那么这个 200 千克的机器人在火星上称重感觉大约有多重？',
    options: [
      { key: 'A', label: 'A. 38 千克' },
      { key: 'B', label: 'B. 56 千克' },
      { key: 'C', label: 'C. 76 千克' },
      { key: 'D', label: 'D. 100 千克' },
    ],
    correctKey: 'C',
    explanation:
      '太厉害啦！200 千克是 100 千克的 2 倍，所以 38 × 2 = 76 千克！在火星上干活比在地球轻松一半多呢！',
    questionVoiceId: 'ep2_bonus2_q',
    questionVoiceFile: 'ep2/ep2_bonus2_q.mp3',
    answerVoiceId: 'ep2_bonus2_a',
    answerVoiceFile: 'ep2/ep2_bonus2_a.mp3',
  },
  3: {
    id: 'ep2_bonus_stage3',
    stageNum: 3,
    badge: '火星第 3 关 · 高阶行星地貌数学题',
    question:
      '地球最高峰珠穆朗玛峰海拔约 9 千米，火星最高峰奥林帕斯山海拔约 22 千米。如果把两座珠穆朗玛峰叠在一起，还比奥林帕斯山矮多少千米？',
    options: [
      { key: 'A', label: 'A. 矮 2 千米' },
      { key: 'B', label: 'B. 矮 4 千米' },
      { key: 'C', label: 'C. 矮 6 千米' },
      { key: 'D', label: 'D. 一样高' },
    ],
    correctKey: 'B',
    explanation:
      '满分心算！两座珠穆朗玛峰叠起来是 9 × 2 = 18 千米，22 - 18 = 4 千米！奥林帕斯山真是名副其实的太阳系第一巨无霸！',
    questionVoiceId: 'ep2_bonus3_q',
    questionVoiceFile: 'ep2/ep2_bonus3_q.mp3',
    answerVoiceId: 'ep2_bonus3_a',
    answerVoiceFile: 'ep2/ep2_bonus3_a.mp3',
  },
  4: {
    id: 'ep2_bonus_stage4',
    stageNum: 4,
    badge: '火星第 4 关 · 高阶萨巴蒂尔化学题',
    question:
      '萨巴蒂尔反应器每消耗 1 份二氧化碳和 4 份氢气，就能造出 1 份甲烷燃料和 2 份纯净水。如果今天我们准备了 5 份二氧化碳，要让它全部反应完，一共需要配多少份氢气，又能造出多少份纯净水？',
    options: [
      { key: 'A', label: 'A. 10 份氢气，造出 5 份水' },
      { key: 'B', label: 'B. 15 份氢气，造出 10 份水' },
      { key: 'C', label: 'C. 20 份氢气，造出 10 份水' },
      { key: 'D', label: 'D. 20 份氢气，造出 20 份水' },
    ],
    correctKey: 'C',
    explanation:
      '绝了！5 份二氧化碳需要 5 × 4 = 20 份氢气，同时能产出 5 × 1 = 5 份甲烷燃料和 5 × 2 = 10 份纯净水！真正的火星化学小总师！',
    questionVoiceId: 'ep2_bonus4_q',
    questionVoiceFile: 'ep2/ep2_bonus4_q.mp3',
    answerVoiceId: 'ep2_bonus4_a',
    answerVoiceFile: 'ep2/ep2_bonus4_a.mp3',
  },
};

export const EP2_CUTSCENES: Record<'cg1' | 'cg2' | 'cg3', CutsceneConfig> = {
  cg1: {
    id: 'cg1',
    title: '🎬 第一幕 · 恐怖七分钟 · 冲破火星大气层',
    subtitle: '1,600°C 等离子防热大底 → 超音速橙白巨伞绽放 → 蓝白反推卷起铁锈红沙尘着陆！',
    durationBadge: 'IMAX 70MM · 三镜头 29 秒精准卡点大片',
    videoFile: './assets/videos/ep2_cg1_v3.mp4',
    fallbackImage: './assets/expedition/ep2_cg1_keyframe.jpg',
    narrationAudio: 'ep2/ep2_cg1_narration.mp3',
    caption:
      '“星际探索号高速冲入火星大气，防热盾燃起一千六百度金红火海！超音速橙白巨伞轰然绽放！抛伞切换反推火箭，卷起漫天铁锈红沙尘，稳稳停进杰泽罗古湖床！”',
    speaker: '指挥官',
  },
  cg2: {
    id: 'cg2',
    title: '🎬 第二幕 · 壮美火星地貌 · 蓝日落奇观',
    subtitle: '呦呦与来奇扫描红岩探索奥林帕斯山 → 航拍水手号大峡谷 → 绝美火星冰蓝日落！',
    durationBadge: 'IMAX 70MM · 三镜头 29 秒精准卡点大片',
    videoFile: './assets/videos/ep2_cg2_v3.mp4',
    fallbackImage: './assets/expedition/ep2_cg2_keyframe.jpg',
    narrationAudio: 'ep2/ep2_cg2_narration.mp3',
    caption:
      '“踏上红色星球！呦呦与来奇在奥林帕斯山下扫描赤铁矿岩石，飞越七千米深的水手号大峡谷与远古河床；黄昏降临，火星尘埃为小舰长点亮了太阳系独一无二的冰蓝色日落！”',
    speaker: '指挥官',
  },
  cg3: {
    id: 'cg3',
    title: '🎬 终幕 · 奥林帕斯前哨 · 火星生态基地凯旋',
    subtitle: '3D 打印防辐射穹顶与绿植温室建成 → 暮色基地灯火遥望蓝星 → 呦呦与来奇插旗凯旋！',
    durationBadge: 'IMAX 70MM · 三镜头 29 秒精准卡点大片',
    videoFile: './assets/videos/ep2_cg3_v3.mp4',
    fallbackImage: './assets/expedition/ep2_cg3_keyframe.jpg',
    narrationAudio: 'ep2/ep2_cg3_narration.mp3',
    caption:
      '“汪呜！3D 打印红土穹顶、萨巴蒂尔燃料工厂和绿油油的水培温室全都建成点亮啦！星盘旗帜稳稳插上红色星球，呦呦舰长和来奇建起了人类第一座火星家园！”',
    speaker: '来奇',
  },
};

export const EP2_DEBRIEF_CARDS: DebriefCard[] = [
  {
    id: 'ep2_debrief_math',
    subject: '🛰️ 轨道数学',
    color: 'text-sky-300 border-sky-400/45 bg-sky-500/15',
    title: '霍曼转移 26 个月窗口与 90% 水循环',
    summary:
      '算准火星领先地球 44 度的霍曼转移发射窗口，懂得用 90% 净水循环系统把 7 个月航程的 2,000 千克饮用水省成 200 千克，还体验了地火 4–20 分钟光速通信延迟！',
    voiceId: 'ep2_debrief_math',
    voiceFile: 'ep2/ep2_debrief_math.mp3',
  },
  {
    id: 'ep2_debrief_phys',
    subject: '🪂 火星空气动力学',
    color: 'text-amber-300 border-amber-400/45 bg-amber-500/15',
    title: '1% 稀薄大气“恐怖七分钟”三段减速',
    summary:
      '揭秘火星大气虽稀薄但高速压缩仍达 1,600°C 的物理规律，亲手依次完成防热大底气动减速、超音速巨伞开伞与 0.38g（3.72 m/s²）反推软着陆！',
    voiceId: 'ep2_debrief_phys',
    voiceFile: 'ep2/ep2_debrief_phys.mp3',
  },
  {
    id: 'ep2_debrief_geo',
    subject: '🌋 火星地貌与光学',
    color: 'text-rose-300 border-rose-400/45 bg-rose-500/15',
    title: '四大奇观科考、氧化铁红土与蓝色日落',
    summary:
      '实地探访了 21.9 千米高的奥林帕斯山、水手号大峡谷、北极干冰冠与杰泽罗远古湖床，懂得火星蓝色日落的微尘散射原理，并用科学数据选出了最佳建站地址！',
    voiceId: 'ep2_debrief_geo',
    voiceFile: 'ep2/ep2_debrief_geo.mp3',
  },
  {
    id: 'ep2_debrief_base',
    subject: '🏗️ 基地建设与化学',
    color: 'text-emerald-300 border-emerald-400/45 bg-emerald-500/15',
    title: '3D 打印防辐射穹顶、萨巴蒂尔与水培农场',
    summary:
      '亲手烧结 2 米厚红土防辐射穹顶、搭建太阳能+核电双保险电网，按 1:4 比例把二氧化碳与氢气变成甲烷燃料和纯净水，洗去高氯酸盐种出火星第一批绿色蔬菜！',
    voiceId: 'ep2_debrief_base',
    voiceFile: 'ep2/ep2_debrief_base.mp3',
  },
];

import React, { useState } from 'react';
import { Compass, MapPin, CheckCircle2, Sparkles, Sun, ScanSearch } from 'lucide-react';
import { EP2_MARS_LANDMARKS, MarsLandmark } from '../../../data/episode2Data';
import { speechEngine } from '../../../utils/speechEngine';
import { audioEngine } from '../../../utils/audioEngine';
import { PreLessonBriefing } from '../PreLessonBriefing';
import { SpeakButton } from '../SpeakButton';
import { LaikiKnowledgeDrawer } from '../LaikiKnowledgeDrawer';
import { BonusChallengeCard } from '../BonusChallengeCard';

interface Ep2Stage3MarsGeologyProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 火星第 3 关前置微实验：互动“地球红日落 vs 火星冰蓝日落”光学散射演示
 */
const BlueSunsetMicroLab: React.FC = () => {
  const [world, setWorld] = useState<'mars' | 'earth'>('mars');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：点击切换地球与火星，揭秘太阳系最梦幻的“火星冰蓝日落”！
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setWorld('earth');
            }}
            className={`px-4 py-2 rounded-xl text-base font-extrabold border-2 cursor-pointer ${
              world === 'earth'
                ? 'bg-amber-500/35 border-amber-300 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            🌍 地球晚霞（红落日）
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setWorld('mars');
            }}
            className={`px-4 py-2 rounded-xl text-base font-extrabold border-2 cursor-pointer ${
              world === 'mars'
                ? 'bg-sky-500/35 border-sky-300 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            🔴 火星黄昏（蓝落日！）
          </button>
        </div>
      </div>

      <div
        className={`rounded-2xl p-5 border-2 transition-all duration-500 flex flex-col sm:flex-row items-center gap-5 ${
          world === 'mars'
            ? 'bg-gradient-to-b from-[#431407] via-[#1e3a5f] to-[#0284c7]/45 border-sky-400/60'
            : 'bg-gradient-to-b from-[#1e1b4b] via-[#9a3412] to-[#f97316]/60 border-amber-400/60'
        }`}
      >
        <div className="relative w-32 h-24 rounded-2xl overflow-hidden border border-white/25 shrink-0 flex items-end justify-center bg-black/20">
          <div
            className={`w-12 h-12 rounded-full mb-3 transition-all duration-500 ${
              world === 'mars'
                ? 'bg-sky-100 shadow-[0_0_32px_14px_rgba(56,189,248,0.85)]'
                : 'bg-amber-100 shadow-[0_0_32px_14px_rgba(251,146,60,0.85)]'
            }`}
          />
          <div className="absolute bottom-0 inset-x-0 h-5 bg-slate-950/85" />
        </div>

        <div className="space-y-1.5">
          <div className="text-lg font-extrabold text-white">
            {world === 'mars'
              ? '🌅 火星：白天杏黄天空，日落却是梦幻冰蓝色！'
              : '🌇 地球：白天蔚蓝天空，日落是火红晚霞！'}
          </div>
          <p className="text-base text-slate-100 leading-relaxed">
            {world === 'mars'
              ? '火星空气飘满极细的铁锈红尘埃，它们把红光散射到四周，却让蓝光笔直朝前穿过（米氏散射），所以在夕阳周围染出一圈冷艳的冰蓝色光晕！'
              : '地球空气里的氮气和氧气分子把蓝光散开染蓝白天，黄昏阳光斜穿厚厚大气后只剩红橙光直达眼睛，形成红彤彤的晚霞！'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const Ep2Stage3MarsGeology: React.FC<Ep2Stage3MarsGeologyProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);

  // 已勘探的地貌 ID
  const [exploredIds, setExploredIds] = useState<string[]>([]);
  const [activeLandmark, setActiveLandmark] = useState<MarsLandmark>(EP2_MARS_LANDMARKS[0]);
  // 火星红土化学成分检验
  const [soilChecked, setSoilChecked] = useState<'idle' | 'wrong' | 'ok'>('idle');
  // 基地选址最终拍板
  const [siteDecision, setSiteDecision] = useState<{
    status: 'idle' | 'wrong' | 'ok';
    message: string;
  }>({ status: 'idle', message: '' });

  const allExplored = exploredIds.length >= EP2_MARS_LANDMARKS.length;

  const handleVisitLandmark = (lm: MarsLandmark) => {
    audioEngine.playRadarPing(lm.isBestSite);
    setActiveLandmark(lm);
    if (!exploredIds.includes(lm.id)) {
      setExploredIds((prev) => [...prev, lm.id]);
    }
    speechEngine.speak(lm.voiceId, `${lm.name}，${lm.subtitle}。${lm.scienceFinding}`, lm.voiceFile, false);
  };

  const handleSoilQuiz = (choice: 'fe2o3' | 'gold' | 'salt') => {
    if (choice === 'fe2o3') {
      audioEngine.playChime();
      setSoilChecked('ok');
      speechEngine.speak(
        'ep2_s3_soil_ok',
        '答对啦！火星红土富含氧化铁，和铁钉生锈是同一种化学物质，整颗火星就像一颗生了锈的超级大铁球！',
        'ep2/ep2_s3_soil_ok.mp3',
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.35);
      setSoilChecked('wrong');
    }
  };

  const handleChooseSite = (lm: MarsLandmark) => {
    if (!allExplored) {
      audioEngine.playClick();
      setSiteDecision({
        status: 'wrong',
        message: '🗺️ 科学选址必须货比四家！请先把上面 4 处火星奇观地貌全部派火星车勘探完再拍板！',
      });
      return;
    }
    if (lm.isBestSite) {
      audioEngine.playVictoryFanfare();
      setSiteDecision({
        status: 'ok',
        message: `🎉 ${lm.siteVerdict}`,
      });
      speechEngine.speak(
        'ep2_s3_site_ok',
        '满分科学选址！杰泽罗古湖床地势平坦、日照充足，地下还探测到珍贵水冰脉！呦呦舰长已正式敲定奥林帕斯前哨火星基地坐标！',
        'ep2/ep2_s3_site_ok.mp3',
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.4);
      setSiteDecision({
        status: 'wrong',
        message: `⚠️ ${lm.siteVerdict}`,
      });
    }
  };

  const stageDone = allExplored && soilChecked === 'ok' && siteDecision.status === 'ok';

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="火星第 3 关前置微课堂 · 火星四大奇观地貌 × 蓝色日落光学 × 基地选址"
        title="驾驶六轮火星车探索四大奇观，为人类选出最佳火星家园！"
        speaker="commander"
        audioId="ep2_s3_lesson"
        audioFile="ep2/ep2_s3_lesson.mp3"
        fallbackText="第三关任务简报！成功降落后，呦呦舰长与来奇将驾驶六轮火星车实地探访太阳系最高峰奥林帕斯山、最长裂谷水手号大峡谷、北极干冰极冠和杰泽罗远古湖床！我们要化验火星红土成分，并根据平坦地形、充足日照和地下水冰三大标准，选出第一座火星基地的黄金地址！"
        visual={<BlueSunsetMicroLab />}
        bulletPoints={[
          {
            icon: '🗺️',
            title: '实地科考 4 大真实火星地貌',
            text: '点击全息火星地图上的 4 个坐标，倾听每处地貌的真实海拔、温度、光照与水冰雷达数据！',
          },
          {
            icon: '🏗️',
            title: '科学建站选址三大黄金标准',
            text: '1) 地形平坦好施工；2) 阳光充足能发电；3) 附近有浅层水冰可取水。看看 4 个地方谁最符合！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部标题条 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 border-2 border-rose-400/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Compass className="w-6 h-6 text-rose-400" />
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            火星全息地貌科考与基地选址系统（已探访 {exploredIds.length} / 4 处奇观）
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowLesson(true)}
          className="text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sky-200 cursor-pointer"
        >
          🔄 重看蓝色日落微实验
        </button>
      </div>

      {/* 左右分栏：火星全息地形交互图 + 当前科考详情仪 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 左侧 7 列：火星表面全息地貌地图 */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 border border-orange-400/45 space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-extrabold text-amber-200">
              🚙 步骤 1：点击地图坐标，派遣火星车逐一勘探 4 大奇观
            </h4>
          </div>

          <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border-2 border-orange-400/45 bg-[radial-gradient(circle_at_35%_35%,_#b45309_0%,_#7c2d12_48%,_#431407_100%)]">
            {/* 火星经纬网格与地形等高线装饰 */}
            <svg viewBox="0 0 400 250" className="absolute inset-0 w-full h-full opacity-35 pointer-events-none">
              <ellipse cx="90" cy="90" rx="52" ry="38" fill="none" stroke="#fdba74" strokeWidth="1.5" strokeDasharray="4 4" />
              <ellipse cx="90" cy="90" rx="26" ry="18" fill="none" stroke="#fed7aa" strokeWidth="1.5" />
              <path d="M 140 148 Q 195 162 255 138" fill="none" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" />
              <circle cx="295" cy="105" r="34" fill="#0ea5e9" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
              <ellipse cx="205" cy="24" rx="95" ry="22" fill="#e0f2fe" fillOpacity="0.45" />
            </svg>

            {EP2_MARS_LANDMARKS.map((lm) => {
              const visited = exploredIds.includes(lm.id);
              const selected = activeLandmark.id === lm.id;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => handleVisitLandmark(lm)}
                  style={{ left: `${lm.mapX}%`, top: `${lm.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-2xl border-2 font-extrabold text-sm sm:text-base flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-xl ${
                    selected
                      ? 'bg-amber-500 border-white text-slate-950 scale-105 z-10'
                      : visited
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                        : 'bg-slate-950/85 border-amber-300/80 text-white animate-pulse'
                  }`}
                >
                  <span className="text-xl">{lm.icon}</span>
                  <span className="whitespace-nowrap">{lm.name}</span>
                  {visited && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {EP2_MARS_LANDMARKS.map((lm) => {
              const visited = exploredIds.includes(lm.id);
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => handleVisitLandmark(lm)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer flex items-center gap-1.5 ${
                    activeLandmark.id === lm.id
                      ? 'bg-amber-500/35 border-amber-300 text-white'
                      : visited
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  <span>{lm.icon}</span>
                  <span>{lm.name}</span>
                  {visited && <span>✅</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 右侧 5 列：火星车实时勘探数据报告 */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 border border-sky-400/45 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-4xl">{activeLandmark.icon}</span>
                <div>
                  <h4 className="text-xl font-extrabold text-white">{activeLandmark.name}</h4>
                  <div className="text-sm font-bold text-amber-300">{activeLandmark.subtitle}</div>
                </div>
              </div>
              <SpeakButton
                audioId={activeLandmark.voiceId}
                audioFile={activeLandmark.voiceFile}
                fallbackText={`${activeLandmark.name}，${activeLandmark.subtitle}。${activeLandmark.scienceFinding}`}
                speaker="commander"
                label="🔊 听报告"
                size="sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 text-sm sm:text-base">
              <div className="rounded-xl bg-slate-900/85 border border-slate-700 px-3.5 py-2.5">
                📏 海拔地势：<strong className="text-sky-200">{activeLandmark.elevation}</strong>
              </div>
              <div className="rounded-xl bg-slate-900/85 border border-slate-700 px-3.5 py-2.5">
                🌡️ 地表气温：<strong className="text-amber-200">{activeLandmark.temperature}</strong>
              </div>
              <div className="rounded-xl bg-slate-900/85 border border-slate-700 px-3.5 py-2.5">
                💧 雷达水冰：<strong className="text-cyan-200">{activeLandmark.waterSignal}</strong>
              </div>
              <div className="rounded-xl bg-slate-900/85 border border-slate-700 px-3.5 py-2.5">
                ☀️ 太阳光照：<strong className="text-yellow-200">{activeLandmark.sunlight}</strong>
              </div>
              <div className="rounded-xl bg-slate-900/85 border border-slate-700 px-3.5 py-2.5">
                ⚠️ 施工评估：<strong className="text-rose-200">{activeLandmark.terrainRisk}</strong>
              </div>
            </div>

            <p className="text-base text-slate-100 leading-relaxed bg-slate-950/70 rounded-2xl p-3.5 border border-slate-800">
              {activeLandmark.scienceFinding}
            </p>
          </div>
        </div>
      </div>

      {/* 步骤 2 & 步骤 3：红土化学成分光谱化验 + 火星基地选址拍板 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 步骤 2：火星红土化学光谱化验 */}
        <div className="glass-panel rounded-3xl p-5 border border-purple-400/45 space-y-3.5">
          <h4 className="text-lg font-extrabold text-purple-200 flex items-center gap-2">
            <ScanSearch className="w-6 h-6 text-purple-300" />
            <span>步骤 2：火星车光谱仪化验——火星为什么是铁锈红？</span>
          </h4>
          <p className="text-base text-slate-200">
            来奇用激光扫描了一块暗红火星岩石，猜猜让整颗火星变红的化学物质是什么？
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'fe2o3' as const, label: '🪨 氧化铁 (铁锈 Fe₂O₃)' },
              { id: 'gold' as const, label: '✨ 纯黄金粉末' },
              { id: 'salt' as const, label: '🧂 红色食盐结晶' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSoilQuiz(opt.id)}
                className={`p-3.5 rounded-2xl border-2 text-base font-extrabold cursor-pointer active:scale-95 ${
                  soilChecked === 'ok' && opt.id === 'fe2o3'
                    ? 'bg-emerald-500/30 border-emerald-400 text-white'
                    : 'bg-slate-900/80 border-slate-700 text-slate-100 hover:border-purple-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {soilChecked === 'ok' && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/60 p-3 text-base text-emerald-100 font-bold">
              ✅ 光谱化验满分！火星表面盖满富含氧化铁（Fe₂O₃）的红尘，所以才呈现独特的铁锈红色！
            </div>
          )}
          {soilChecked === 'wrong' && (
            <div className="rounded-2xl bg-amber-500/20 border border-amber-400/60 p-3 text-base text-amber-100 font-bold">
              💡 提示：想想家里铁钉淋雨生锈后变成什么颜色？再选一次！
            </div>
          )}
        </div>

        {/* 步骤 3：火星基地最终选址决策 */}
        <div className="glass-panel rounded-3xl p-5 border-2 border-emerald-400/50 space-y-3.5">
          <h4 className="text-lg font-extrabold text-emerald-200 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-400" />
            <span>步骤 3：拍板！把第一座火星基地建在哪里最科学？</span>
          </h4>
          <p className="text-base text-slate-200">
            综合【地形平坦 + 光照充足 + 地下浅层水冰】三大黄金标准，请小舰长拍板选址：
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {EP2_MARS_LANDMARKS.map((lm) => (
              <button
                key={lm.id}
                type="button"
                onClick={() => handleChooseSite(lm)}
                className={`p-3.5 rounded-2xl border-2 text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                  siteDecision.status === 'ok' && lm.isBestSite
                    ? 'bg-emerald-500/30 border-emerald-400 text-white'
                    : 'bg-slate-900/80 border-slate-700 text-slate-100 hover:border-emerald-400'
                }`}
              >
                <span>{lm.icon}</span>
                <span>{lm.name}</span>
              </button>
            ))}
          </div>
          {siteDecision.message && (
            <div
              className={`rounded-2xl p-3.5 text-base font-bold border ${
                siteDecision.status === 'ok'
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                  : 'bg-amber-500/20 border-amber-400/60 text-amber-100'
              }`}
            >
              {siteDecision.message}
            </div>
          )}
        </div>
      </div>

      {/* 底部通关触发第 2 段 17 秒大片 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-sky-400/50">
        <div className="flex items-center gap-3.5">
          <Sun className="w-10 h-10 text-sky-300 shrink-0" />
          <div className="text-base text-slate-100 font-semibold">
            {stageDone
              ? '🎉 全部四大奇观地貌科考与基地选址满分收官！快欣赏《壮美火星地貌与蓝色日落》29 秒三镜头大片！'
              : '请先探访全部 4 处火星地貌、化验火星红土成分，并选出最科学的基地地址！'}
          </div>
        </div>
        <button
          type="button"
          disabled={!stageDone}
          onClick={onComplete}
          className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shrink-0 ${
            stageDone
              ? 'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white shadow-xl cursor-pointer active:scale-95'
              : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          {stageDone ? <CheckCircle2 className="w-6 h-6" /> : <Sparkles className="w-5 h-5" />}
          <span>观看《火星奇观与蓝日落》大片！</span>
        </button>
      </div>

      {stageDone && <BonusChallengeCard episode={2} stageNum={3} onStarEarned={onStarEarned} />}
      <LaikiKnowledgeDrawer episode={2} stageNum={3} />
    </div>
  );
};

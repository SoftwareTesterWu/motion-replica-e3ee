import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';

// ===== 调色板（来自抽帧分析）=====
export const COLORS = {
  paper: '#F5F1E8', // 米色纸底
  ink: '#3A3A3A', // 手绘线条
  monster: '#E06A5A', // 珊瑚红怪物
  teal: '#5BB8A8', // 青绿滑块
  purple: '#6B5B95', // 紫色迪斯科
  yellow: '#F4D03F', // 标签黄
  white: '#FFFFFF',
  gray: '#9E9E9E',
};

// ===== 手写体样式 =====
export const handFont = {
  fontFamily: '"Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive',
};

// ===== 主组件 =====
export const Replica: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 叙事阶段（秒）
  const phase = {
    opening: frame < 60, // 0-2s 开场
    expand: frame >= 60 && frame < 120, // 2-4s 界面展开
    transitions: frame >= 120 && frame < 180, // 4-6s 转场标签
    textTab: frame >= 180 && frame < 240, // 6-8s 文字标签
    climax: frame >= 240 && frame < 300, // 8-10s 高潮拉滑块
    calm: frame >= 300 && frame < 360, // 10-12s 收手
    export: frame >= 360 && frame < 420, // 12-14s 导出
    finale: frame >= 420, // 14-16s+ 成片
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper, overflow: 'hidden' }}>
      {/* 顶部浏览器栏 */}
      <BrowserBar frame={frame} phase={phase} />

      {/* 左侧素材面板 */}
      <LeftPanel frame={frame} phase={phase} />

      {/* 中间手机预览 */}
      <PhonePreview frame={frame} phase={phase} />

      {/* 右侧调整面板 */}
      <RightPanel frame={frame} phase={phase} />

      {/* 底部时间轴 */}
      <Timeline frame={frame} phase={phase} />

      {/* 红怪物（贯穿全片） */}
      <Monster frame={frame} phase={phase} />

      {/* 结尾便签 */}
      {phase.finale && frame > 780 && <StickyNote frame={frame} />}
    </AbsoluteFill>
  );
};

// ===== 顶部浏览器栏 =====
const BrowserBar: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  const opacity = interpolate(frame, [0, 20], [0, 1], { easing: Easing.out(Easing.cubic) });

  // 文件名打字机效果
  const filename = '小克剪辑_最终版_打死不改(3).mp4';
  const charCount = Math.floor(interpolate(frame, [10, 50], [0, filename.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const displayedName = filename.slice(0, charCount);

  // 时间码走动
  const seconds = Math.floor(frame / 30);
  const frames = frame % 30;
  const timecode = `00:00:${String(seconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;

  return (
    <AbsoluteFill style={{ opacity }}>
      {/* 窗口栏背景 */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 50,
        backgroundColor: COLORS.white, borderBottom: `2px solid ${COLORS.ink}`,
      }} />

      {/* 红黄绿圆点 */}
      {['#FF5F57', '#FEBC2E', '#28C840'].map((color, i) => (
        <div key={i} style={{
          position: 'absolute', top: 18, left: 20 + i * 25,
          width: 14, height: 14, borderRadius: '50%', backgroundColor: color,
          border: `1px solid ${COLORS.ink}`,
        }} />
      ))}

      {/* 文件名 */}
      <div style={{
        position: 'absolute', top: 15, left: 100,
        fontSize: 16, color: COLORS.ink, ...handFont,
      }}>
        {displayedName}
      </div>

      {/* 时间码 */}
      <div style={{
        position: 'absolute', top: 13, left: '50%', transform: 'translateX(-50%)',
        backgroundColor: COLORS.ink, color: COLORS.white,
        padding: '4px 12px', borderRadius: 4, fontSize: 14, ...handFont,
      }}>
        {timecode}
      </div>

      {/* 1080p 标签 */}
      <div style={{
        position: 'absolute', top: 15, right: 120,
        padding: '2px 8px', border: `1px solid ${COLORS.ink}`, borderRadius: 4,
        fontSize: 12, color: COLORS.ink,
      }}>
        1080p
      </div>

      {/* 导出按钮 */}
      <div style={{
        position: 'absolute', top: 12, right: 30,
        backgroundColor: COLORS.teal, color: COLORS.white,
        padding: '4px 16px', borderRadius: 4, fontSize: 14, ...handFont,
        border: `2px solid ${COLORS.ink}`,
      }}>
        ↑ 导出
      </div>
    </AbsoluteFill>
  );
};

// ===== 左侧素材面板 =====
const LeftPanel: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  const x = interpolate(frame, [60, 100], [-400, 0], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });

  // 标签轮播
  let activeTab = 0;
  if (phase.transitions) activeTab = 1;
  if (phase.textTab || phase.climax) activeTab = 2;

  const tabs = ['素材', '转场', '文字'];

  return (
    <div style={{
      position: 'absolute', top: 60, left: 20, width: 240, height: 400,
      backgroundColor: COLORS.white, border: `2px solid ${COLORS.ink}`, borderRadius: 8,
      transform: `translateX(${x}px)`, overflow: 'hidden',
    }}>
      {/* 标签栏 */}
      <div style={{ display: 'flex', borderBottom: `2px solid ${COLORS.ink}` }}>
        {tabs.map((tab, i) => (
          <div key={i} style={{
            flex: 1, padding: '10px 0', textAlign: 'center', fontSize: 14, ...handFont,
            backgroundColor: i === activeTab ? COLORS.yellow : COLORS.white,
            borderRight: i < 2 ? `1px solid ${COLORS.ink}` : 'none',
          }}>
            {tab}
          </div>
        ))}
      </div>

      {/* 内容区 */}
      <div style={{ padding: 20 }}>
        {activeTab === 0 && <MediaGrid />}
        {activeTab === 1 && <TransitionList />}
        {activeTab === 2 && <TextList />}
      </div>
    </div>
  );
};

// 素材网格
const MediaGrid: React.FC = () => {
  const items = ['夜景.mp4', '拉面.mp4', '柴犬.mov', '小克蹦迪.mp4'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {items.map((name, i) => (
        <div key={i} style={{
          border: `2px solid ${COLORS.ink}`, borderRadius: 4, overflow: 'hidden',
          aspectRatio: '16/9', backgroundColor: COLORS.paper,
        }}>
          <div style={{ fontSize: 10, padding: 4, ...handFont }}>{name}</div>
        </div>
      ))}
    </div>
  );
};

// 转场列表
const TransitionList: React.FC = () => {
  const items = ['溶解', '滑动', '缩放', '闪光'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((name, i) => (
        <div key={i} style={{
          border: `2px solid ${COLORS.ink}`, borderRadius: 4, padding: 10,
          fontSize: 14, ...handFont,
        }}>
          {name}
        </div>
      ))}
    </div>
  );
};

// 文字列表
const TextList: React.FC = () => {
  const items = ['前方高能', '好耶～', '霓虹 NEON'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((name, i) => (
        <div key={i} style={{
          border: `2px solid ${COLORS.ink}`, borderRadius: 4, padding: 10,
          fontSize: 14, ...handFont, backgroundColor: i === 0 ? COLORS.yellow : COLORS.white,
        }}>
          {name}
        </div>
      ))}
    </div>
  );
};

// ===== 中间手机预览 =====
const PhonePreview: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  const scale = spring({ frame: frame - 60, fps: 30, config: { damping: 12, stiffness: 100 } });

  // 手机内容切换
  let content = 'night'; // night, ramen, dog, disco
  if (frame > 120 && frame < 180) content = 'ramen';
  if (frame >= 180 && frame < 300) content = 'dog';
  if (frame >= 300) content = 'disco';

  return (
    <div style={{
      position: 'absolute', top: 80, left: '50%', transform: `translateX(-50%) scale(${scale})`,
      width: 300, height: 600, backgroundColor: COLORS.ink, borderRadius: 30,
      border: `3px solid ${COLORS.ink}`, overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: COLORS.paper,
      }}>
        {content === 'night' && <NightScene />}
        {content === 'ramen' && <RamenScene />}
        {content === 'dog' && <DogScene />}
        {content === 'disco' && <DiscoScene />}
      </div>
    </div>
  );
};

// 夜景
const NightScene: React.FC = () => (
  <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e', position: 'relative' }}>
    <div style={{ position: 'absolute', top: 50, left: 50, fontSize: 60 }}>🌙</div>
    <div style={{ position: 'absolute', bottom: 50, left: 20, right: 20, height: 100 }}>
      {[...Array(8)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute', bottom: 0, left: i * 35, width: 30, height: 80 + i * 10,
          backgroundColor: '#16213e', border: `1px solid ${COLORS.ink}`,
        }} />
      ))}
    </div>
  </div>
);

// 拉面
const RamenScene: React.FC = () => (
  <div style={{ width: '100%', height: '100%', backgroundColor: '#FFE5B4', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontSize: 120 }}>🍜</div>
    <div style={{ position: 'absolute', top: 20, left: 20, fontSize: 24, ...handFont }}>拉面</div>
  </div>
);

// 柴犬
const DogScene: React.FC = () => (
  <div style={{ width: '100%', height: '100%', backgroundColor: '#A8E6CF', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontSize: 120 }}>🐕</div>
    <div style={{ position: 'absolute', top: 20, left: 20, fontSize: 24, ...handFont }}>前方</div>
  </div>
);

// 迪斯科
const DiscoScene: React.FC = () => (
  <div style={{ width: '100%', height: '100%', backgroundColor: COLORS.purple, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ position: 'absolute', top: 30, left: '50%', transform: 'translateX(-50%)', fontSize: 60 }}>🪩</div>
    <div style={{ fontSize: 120, marginTop: 50 }}>🟧</div>
    <div style={{ position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)', fontSize: 32, color: COLORS.yellow, ...handFont }}>拿捏了!</div>
  </div>
);

// ===== 右侧调整面板 =====
const RightPanel: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  const x = interpolate(frame, [60, 100], [400, 0], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });

  // 高潮时饱和度被拉到 198%
  const saturation = phase.climax || phase.calm ? 198 : 110;
  const satValue = interpolate(frame, [240, 280], [110, saturation], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{
      position: 'absolute', top: 60, right: 20, width: 240, height: 400,
      backgroundColor: COLORS.white, border: `2px solid ${COLORS.ink}`, borderRadius: 8,
      transform: `translateX(${x}px)`, padding: 20,
    }}>
      <div style={{ fontSize: 20, marginBottom: 20, ...handFont }}>调整 ✨</div>

      {[
        { name: '闪光', value: 70, unit: '%' },
        { name: '饱和度', value: satValue, unit: '%' },
        { name: '缩放冲击', value: 0, unit: '%' },
        { name: '速度', value: 1.0, unit: 'x' },
      ].map((slider, i) => (
        <div key={i} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, marginBottom: 5, ...handFont }}>{slider.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="range" min={0} max={200} value={slider.value} readOnly style={{ flex: 1 }} />
            <div style={{ fontSize: 12, width: 50, textAlign: 'right', ...handFont }}>
              {slider.value}{slider.unit}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ===== 底部时间轴 =====
const Timeline: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  const playheadX = interpolate(frame, [60, 420], [60, 1180], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{
      position: 'absolute', bottom: 20, left: 20, right: 20, height: 180,
      backgroundColor: COLORS.white, border: `2px solid ${COLORS.ink}`, borderRadius: 8,
      overflow: 'hidden',
    }}>
      {/* 时间刻度 */}
      <div style={{ position: 'absolute', top: 10, left: 60, right: 20, height: 20, borderBottom: `1px solid ${COLORS.ink}` }}>
        {['0:00', '0:02', '0:04', '0:06', '0:08', '0:10', '0:12', '0:14'].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: i * 160, top: 0, fontSize: 10, ...handFont }}>
            {t}
          </div>
        ))}
      </div>

      {/* 素材条 */}
      <div style={{ position: 'absolute', top: 40, left: 60, right: 20, height: 50, display: 'flex', gap: 2 }}>
        {['夜景', '拉面', '拉面', '柴犬', '柴犬', '柴犬', '小克蹦迪'].map((name, i) => (
          <div key={i} style={{
            flex: 1, backgroundColor: COLORS.paper, border: `1px solid ${COLORS.ink}`,
            borderRadius: 4, fontSize: 10, padding: 4, ...handFont,
          }}>
            {name}.mp4
          </div>
        ))}
      </div>

      {/* BGM 波形 */}
      <div style={{ position: 'absolute', top: 100, left: 60, right: 20, height: 40, display: 'flex', alignItems: 'center', gap: 1 }}>
        {[...Array(80)].map((_, i) => (
          <div key={i} style={{
            width: 3, height: Math.random() * 30 + 5, backgroundColor: COLORS.gray,
          }} />
        ))}
      </div>

      {/* 播放头 */}
      <div style={{
        position: 'absolute', top: 0, left: playheadX, width: 2, height: '100%',
        backgroundColor: COLORS.monster,
      }}>
        <div style={{
          position: 'absolute', top: -5, left: -7, width: 0, height: 0,
          borderLeft: '8px solid transparent', borderRight: '8px solid transparent',
          borderTop: `10px solid ${COLORS.monster}`,
        }} />
      </div>
    </div>
  );
};

// ===== 红怪物 =====
const Monster: React.FC<{ frame: number; phase: any }> = ({ frame, phase }) => {
  // 怪物沿时间轴走
  const x = interpolate(frame, [60, 420], [100, 1100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = 600;

  // 高潮时长手臂抓右上方饱和度滑块（怪物在左下时间轴，手臂伸向右上调整面板）
  const armProgress = phase.climax ? interpolate(frame, [250, 275], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 0;
  const armLength = armProgress * 640; // 跨越大半屏宽度

  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: 60, height: 60,
    }}>
      {/* 身体 */}
      <div style={{
        width: 60, height: 60, backgroundColor: COLORS.monster, borderRadius: 8,
        border: `2px solid ${COLORS.ink}`, position: 'relative',
      }}>
        {/* 眼睛 */}
        <div style={{ position: 'absolute', top: 15, left: 15, width: 8, height: 8, backgroundColor: COLORS.ink, borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: 15, right: 15, width: 8, height: 8, backgroundColor: COLORS.ink, borderRadius: '50%' }} />
        {/* 嘴 */}
        <div style={{ position: 'absolute', bottom: 15, left: '50%', transform: 'translateX(-50%)', width: 20, height: 3, backgroundColor: COLORS.ink }} />
      </div>

      {/* 手臂（高潮时伸出） */}
      {armLength > 0 && (
        <div style={{
          position: 'absolute', top: 20, left: 55, width: armLength, height: 10,
          backgroundColor: COLORS.monster, borderRadius: 5, border: `1px solid ${COLORS.ink}`,
          transform: 'rotate(-28deg)', transformOrigin: 'left center',
        }} />
      )}
    </div>
  );
};

// ===== 结尾便签 =====
const StickyNote: React.FC<{ frame: number }> = ({ frame }) => {
  const scale = spring({ frame: frame - 480, fps: 30, config: { damping: 10 } });

  return (
    <div style={{
      position: 'absolute', left: 100, top: 200, width: 300, height: 200,
      backgroundColor: COLORS.white, border: `2px solid ${COLORS.ink}`, borderRadius: 8,
      transform: `scale(${scale}) rotate(-5deg)`, padding: 30,
      boxShadow: `4px 4px 0 ${COLORS.ink}`,
    }}>
      <div style={{ fontSize: 24, marginBottom: 10, ...handFont }}>30 秒剪完,</div>
      <div style={{ fontSize: 48, color: COLORS.monster, textDecoration: 'underline', textDecorationColor: COLORS.monster, ...handFont }}>
        Opus 5.5
      </div>
    </div>
  );
};

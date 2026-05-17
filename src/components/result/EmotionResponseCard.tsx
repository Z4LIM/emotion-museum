import { useMemo } from 'react';
import { Card } from '../ui';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ResponseModeSwitcher } from './ResponseModeSwitcher';
import { ResonancePulseField } from './ResonancePulseField';
import { AiResponseContentMode, EmotionTag, EMOTION_TAGS } from '../../types';
import { useEmotionStore } from '../../stores/emotion-store';

const EMOTION_CARD_THEMES: Record<EmotionTag, {
  gradient: string;
  glowColor: string;
  particleColor: string;
  iconBg: string;
  title: string;
  textColor: string;
  borderColor: string;
  animationSpeed: number;
}> = {
  'overthinking': {
    gradient: 'linear-gradient(135deg, rgba(196,181,253,0.15) 0%, rgba(167,139,250,0.10) 50%, rgba(139,92,246,0.06) 100%)',
    glowColor: 'rgba(167,139,250,0.25)',
    particleColor: 'hsla(260, 65%, 85%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(167,139,250,0.25) 0%, rgba(196,181,253,0.15) 100%)',
    title: '这些念头，被温柔地接住了',
    textColor: '#f0e9ff',
    borderColor: 'rgba(167,139,250,0.3)',
    animationSpeed: 0.7,
  },
  'anxiety': {
    gradient: 'linear-gradient(135deg, rgba(253,186,116,0.18) 0%, rgba(251,146,60,0.12) 50%, rgba(249,115,22,0.08) 100%)',
    glowColor: 'rgba(251,146,60,0.3)',
    particleColor: 'hsla(30, 90%, 80%, 0.4)',
    iconBg: 'linear-gradient(135deg, rgba(251,146,60,0.28) 0%, rgba(253,186,116,0.18) 100%)',
    title: '这份不安，被安静地陪伴着',
    textColor: '#fff3e6',
    borderColor: 'rgba(251,146,60,0.35)',
    animationSpeed: 1.2,
  },
  'read-guess': {
    gradient: 'linear-gradient(135deg, rgba(251,207,232,0.18) 0%, rgba(244,114,182,0.12) 50%, rgba(236,72,153,0.08) 100%)',
    glowColor: 'rgba(244,114,182,0.3)',
    particleColor: 'hsla(330, 85%, 85%, 0.4)',
    iconBg: 'linear-gradient(135deg, rgba(244,114,182,0.28) 0%, rgba(251,207,232,0.18) 100%)',
    title: '这份猜测，被轻轻地看见了',
    textColor: '#fff0f8',
    borderColor: 'rgba(244,114,182,0.35)',
    animationSpeed: 0.9,
  },
  'fake-calm': {
    gradient: 'linear-gradient(135deg, rgba(191,219,254,0.15) 0%, rgba(96,165,250,0.10) 50%, rgba(59,130,246,0.06) 100%)',
    glowColor: 'rgba(96,165,250,0.25)',
    particleColor: 'hsla(210, 80%, 85%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(96,165,250,0.25) 0%, rgba(191,219,254,0.15) 100%)',
    title: '这份平静，被温柔地读懂了',
    textColor: '#e6f3ff',
    borderColor: 'rgba(96,165,250,0.3)',
    animationSpeed: 0.5,
  },
  'midnight-emo': {
    gradient: 'linear-gradient(135deg, rgba(165,180,252,0.18) 0%, rgba(129,140,248,0.12) 50%, rgba(99,102,241,0.08) 100%)',
    glowColor: 'rgba(129,140,248,0.3)',
    particleColor: 'hsla(250, 70%, 85%, 0.38)',
    iconBg: 'linear-gradient(135deg, rgba(129,140,248,0.28) 0%, rgba(165,180,252,0.18) 100%)',
    title: '这份深夜的情绪，被静静地拥抱着',
    textColor: '#ebebff',
    borderColor: 'rgba(129,140,248,0.35)',
    animationSpeed: 0.6,
  },
  'lonely': {
    gradient: 'linear-gradient(135deg, rgba(165,180,252,0.15) 0%, rgba(129,140,248,0.10) 50%, rgba(99,102,241,0.06) 100%)',
    glowColor: 'rgba(129,140,248,0.25)',
    particleColor: 'hsla(230, 60%, 82%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(129,140,248,0.25) 0%, rgba(165,180,252,0.15) 100%)',
    title: '这份孤独，被温柔地陪伴着',
    textColor: '#e0e7ff',
    borderColor: 'rgba(129,140,248,0.3)',
    animationSpeed: 0.6,
  },
  'self-doubt': {
    gradient: 'linear-gradient(135deg, rgba(196,181,253,0.15) 0%, rgba(167,139,250,0.10) 50%, rgba(139,92,246,0.06) 100%)',
    glowColor: 'rgba(167,139,250,0.25)',
    particleColor: 'hsla(270, 55%, 82%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(167,139,250,0.25) 0%, rgba(196,181,253,0.15) 100%)',
    title: '这份怀疑，被轻轻地接纳了',
    textColor: '#ede9fe',
    borderColor: 'rgba(167,139,250,0.3)',
    animationSpeed: 0.7,
  },
  'burnout': {
    gradient: 'linear-gradient(135deg, rgba(253,186,116,0.15) 0%, rgba(251,146,60,0.10) 50%, rgba(249,115,22,0.06) 100%)',
    glowColor: 'rgba(251,146,60,0.25)',
    particleColor: 'hsla(25, 80%, 80%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(251,146,60,0.25) 0%, rgba(253,186,116,0.15) 100%)',
    title: '这份疲惫，被安静地看见了',
    textColor: '#fff7ed',
    borderColor: 'rgba(251,146,60,0.3)',
    animationSpeed: 0.5,
  },
  'nostalgia': {
    gradient: 'linear-gradient(135deg, rgba(253,224,130,0.15) 0%, rgba(252,211,77,0.10) 50%, rgba(245,158,11,0.06) 100%)',
    glowColor: 'rgba(252,211,77,0.25)',
    particleColor: 'hsla(45, 75%, 80%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(252,211,77,0.25) 0%, rgba(253,224,130,0.15) 100%)',
    title: '这份怀念，被温柔地珍藏了',
    textColor: '#fefce8',
    borderColor: 'rgba(252,211,77,0.3)',
    animationSpeed: 0.6,
  },
  'suppressed': {
    gradient: 'linear-gradient(135deg, rgba(156,163,175,0.15) 0%, rgba(107,114,128,0.10) 50%, rgba(75,85,99,0.06) 100%)',
    glowColor: 'rgba(107,114,128,0.25)',
    particleColor: 'hsla(215, 20%, 78%, 0.35)',
    iconBg: 'linear-gradient(135deg, rgba(107,114,128,0.25) 0%, rgba(156,163,175,0.15) 100%)',
    title: '这份隐忍，被深深地理解了',
    textColor: '#f3f4f6',
    borderColor: 'rgba(107,114,128,0.3)',
    animationSpeed: 0.5,
  },
  'gratitude': {
    gradient: 'linear-gradient(135deg, rgba(110,231,183,0.18) 0%, rgba(52,211,153,0.12) 50%, rgba(16,185,129,0.08) 100%)',
    glowColor: 'rgba(52,211,153,0.3)',
    particleColor: 'hsla(160, 70%, 80%, 0.4)',
    iconBg: 'linear-gradient(135deg, rgba(52,211,153,0.28) 0%, rgba(110,231,183,0.18) 100%)',
    title: '这份感恩，被温暖地回应了',
    textColor: '#ecfdf5',
    borderColor: 'rgba(52,211,153,0.35)',
    animationSpeed: 0.8,
  },
  'hope': {
    gradient: 'linear-gradient(135deg, rgba(253,224,130,0.18) 0%, rgba(252,211,77,0.12) 50%, rgba(251,191,36,0.08) 100%)',
    glowColor: 'rgba(252,211,77,0.3)',
    particleColor: 'hsla(45, 85%, 82%, 0.4)',
    iconBg: 'linear-gradient(135deg, rgba(252,211,77,0.28) 0%, rgba(253,224,130,0.18) 100%)',
    title: '这份希望，被明亮地照亮了',
    textColor: '#fefce8',
    borderColor: 'rgba(252,211,77,0.35)',
    animationSpeed: 0.9,
  },
  'joy': {
    gradient: 'linear-gradient(135deg, rgba(251,182,206,0.18) 0%, rgba(244,114,182,0.12) 50%, rgba(236,72,153,0.08) 100%)',
    glowColor: 'rgba(244,114,182,0.3)',
    particleColor: 'hsla(330, 85%, 85%, 0.42)',
    iconBg: 'linear-gradient(135deg, rgba(244,114,182,0.28) 0%, rgba(251,182,206,0.18) 100%)',
    title: '这份喜悦，被真心地庆祝了',
    textColor: '#fdf2f8',
    borderColor: 'rgba(244,114,182,0.35)',
    animationSpeed: 1.0,
  },
  'courage': {
    gradient: 'linear-gradient(135deg, rgba(253,186,116,0.18) 0%, rgba(249,115,22,0.12) 50%, rgba(234,88,12,0.08) 100%)',
    glowColor: 'rgba(249,115,22,0.3)',
    particleColor: 'hsla(25, 90%, 80%, 0.4)',
    iconBg: 'linear-gradient(135deg, rgba(249,115,22,0.28) 0%, rgba(253,186,116,0.18) 100%)',
    title: '这份勇气，被坚定地看见了',
    textColor: '#fff7ed',
    borderColor: 'rgba(249,115,22,0.35)',
    animationSpeed: 0.9,
  },
  'serenity': {
    gradient: 'linear-gradient(135deg, rgba(94,234,212,0.18) 0%, rgba(45,212,191,0.12) 50%, rgba(20,184,166,0.08) 100%)',
    glowColor: 'rgba(45,212,191,0.3)',
    particleColor: 'hsla(170, 65%, 82%, 0.38)',
    iconBg: 'linear-gradient(135deg, rgba(45,212,191,0.28) 0%, rgba(94,234,212,0.18) 100%)',
    title: '这份平静，被安静地守护了',
    textColor: '#f0fdfa',
    borderColor: 'rgba(45,212,191,0.35)',
    animationSpeed: 0.5,
  },
};

interface EmotionResponseCardProps {
  response: string;
  responseByMode?: Record<string, string>;
  emotionTag?: EmotionTag;
}

export function EmotionResponseCard({ response, responseByMode, emotionTag = 'overthinking' }: EmotionResponseCardProps) {
  const { responseMode, setResponseMode } = useEmotionStore();
  const contentMode = responseMode === 'silent' ? 'empathy' : (responseMode as AiResponseContentMode);
  const displayResponse = responseByMode?.[contentMode] ?? response;
  const theme = EMOTION_CARD_THEMES[emotionTag];
  const tagInfo = EMOTION_TAGS[emotionTag];

  const particles = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const count = isMobile ? 8 : 20;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      top: `${5 + Math.random() * 90}%`,
      delay: Math.random() * 6,
      duration: (3 + Math.random() * 4) * theme.animationSpeed,
      size: 2 + Math.random() * 4,
    }));
  }, [theme.animationSpeed]);

  const sentences = displayResponse.split(/(?<=[。！？\n])/g).filter(Boolean);

  const moodHueMap: Record<EmotionTag, number> = {
    'overthinking': 260,
    'anxiety': 30,
    'read-guess': 330,
    'fake-calm': 210,
    'midnight-emo': 250,
    'lonely': 230,
    'self-doubt': 270,
    'burnout': 25,
    'nostalgia': 45,
    'suppressed': 215,
    'gratitude': 160,
    'hope': 45,
    'joy': 330,
    'courage': 25,
    'serenity': 170,
  };

  return (
    <Card
      variant="story"
      className="spark-trail p-6 md:p-8 emotion-response-card-interactive overflow-hidden relative"
      style={{ 
        background: theme.gradient,
        borderColor: theme.borderColor,
      }}
    >
      <ResonancePulseField 
        intensity={0.8 * theme.animationSpeed} 
        moodHue={moodHueMap[emotionTag] || 260} 
        interactive={true} 
      />

      <div className="response-particle-field pointer-events-none absolute inset-0">
        {particles.map(p => (
          <div
            key={p.id}
            className="response-particle"
            style={{
              left: p.left,
              top: p.top,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              background: theme.particleColor,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        <div className="mb-5 flex items-center gap-3">
          <motion.div
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl shadow-lg"
            style={{ background: theme.iconBg, boxShadow: `0 0 20px ${theme.glowColor}` }}
            animate={{ 
              scale: [1, 1.03, 1],
            }}
            transition={{ 
              duration: 3 / theme.animationSpeed,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <span className="text-2xl">{tagInfo?.emoji || '💭'}</span>
          </motion.div>
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-sm font-medium uppercase tracking-[0.24em]" style={{ color: theme.textColor }}>
                {tagInfo?.label || '情绪回应'}
              </span>
              <Sparkles className="h-3.5 w-3.5" style={{ color: theme.textColor }} />
            </div>
            <h3 className="text-xl font-semibold md:text-2xl" style={{ color: theme.textColor }}>{theme.title}</h3>
          </div>
        </div>
        <div className="glow-divider mb-5" style={{ background: `linear-gradient(90deg, transparent, ${theme.glowColor}, transparent)` }} />
        {responseByMode && (
          <ResponseModeSwitcher mode={contentMode} onChangeMode={(m) => setResponseMode(m)} />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={contentMode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <p className="text-lg leading-9 text-soft-on-dark md:text-[1.15rem]">
              {sentences.map((sentence, i) => (
                <motion.span
                  key={`${contentMode}-${i}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5 / theme.animationSpeed, 
                    delay: i * (0.18 / theme.animationSpeed), 
                    ease: 'easeOut' 
                  }}
                  className="inline"
                  style={{ color: theme.textColor }}
                >
                  {sentence}
                </motion.span>
              ))}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="response-glow-border" style={{ background: `conic-gradient(from 0deg, transparent 0%, ${theme.glowColor} 10%, transparent 20%, transparent 50%, ${theme.glowColor} 60%, transparent 70%)` }} />
    </Card>
  );
}

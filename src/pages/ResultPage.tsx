import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui';
import { UserInputDisplay, EmotionResponseCard, ResonancePromptBanner, SaveExhibitButton, SilentCompanionPanel, WarmthCollectionDrawer, CollectAnimation } from '../components/result';
import { EmotionStarMap } from '../components/starmap';
import { FrequencySampleGrid } from '../components/frequency';
import { FadeIn, StaggerChildren, resultItemVariants } from '../components/motion';
import { useEmotionStore, useProgressStore } from '../stores';
import { MilestoneDialog } from '../components/progress';

export default function ResultPage() {
  const navigate = useNavigate();
  const { draft, selectedTag, result, responseMode } = useEmotionStore();
  const { justUnlocked, clearJustUnlocked } = useProgressStore();
  const [isWarmthDrawerOpen, setIsWarmthDrawerOpen] = useState(false);
  const [isCollecting, setIsCollecting] = useState(false);
  const [collectRect, setCollectRect] = useState<DOMRect | null>(null);

  const handleCollectComplete = useCallback(() => {
    setIsCollecting(false);
    setCollectRect(null);
  }, []);

  useEffect(() => {
    if (!result) {
      navigate('/');
    }
  }, [result, navigate]);

  if (!result || !draft) {
    return null;
  }

  const isSilent = responseMode === 'silent';

  return (
    <div className="min-h-[calc(100vh-200px)] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-[36px] px-5 py-6 md:px-8 md:py-8">
          <div className="absolute inset-0 rounded-[36px] result-page-panel" />
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <Button variant="ghost" onClick={() => navigate('/')} className="gap-2 text-white/80">
                <ArrowLeft className="w-4 h-4" />
                返回
              </Button>
              <FadeIn preset="result">
                <h1 className="gradient-text text-xl font-bold md:text-3xl">
                  {isSilent ? '你的情绪，已被安静地接住' : '你的情绪，已被点亮成星空'}
                </h1>
              </FadeIn>
              <div className="w-20" />
            </div>

            <StaggerChildren preset="result" staggerDelay={0.16} className="flex flex-col">
              <motion.div variants={resultItemVariants} className="order-1 mb-6">
                <UserInputDisplay content={draft} emotionTag={selectedTag || 'overthinking'} />
              </motion.div>

              <motion.div variants={resultItemVariants} className="order-2 mb-6">
                {isSilent ? (
                  <SilentCompanionPanel />
                ) : (
                  <EmotionResponseCard response={result.aiResponse} responseByMode={result.aiResponseByMode} emotionTag={selectedTag || 'overthinking'} />
                )}
              </motion.div>

              {!isSilent && (
                <motion.div variants={resultItemVariants} className="order-3 mb-6">
                  <ResonancePromptBanner prompt={result.resonancePrompt} />
                </motion.div>
              )}

              <motion.div variants={resultItemVariants} className="order-4 mb-6">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <SaveExhibitButton />
                  <Button variant="ghost" onClick={() => navigate('/')} className="text-white/80">
                    再写一次
                  </Button>
                  <Button variant="ghost" onClick={() => setIsWarmthDrawerOpen(true)} className="text-white/80">
                    ⭐ 温暖收藏
                  </Button>
                </div>
              </motion.div>

              <motion.div variants={resultItemVariants} className="order-5 mb-8">
                <div className="emotion-galaxy-panel relative rounded-[34px] border border-white/10 px-4 py-5 md:px-6 md:py-6">
                  <div className="pointer-events-none absolute inset-0 rounded-[34px] bg-[radial-gradient(circle_at_top,rgba(203,182,255,0.16),transparent_0_38%),linear-gradient(180deg,rgba(8,6,22,0.16)_0%,rgba(8,6,22,0)_100%)]" />
                  <div className="relative">
                    <div className="-mx-2 sm:mx-0 max-h-[60vh] md:max-h-none">
                      <EmotionStarMap nodes={result.starMapNodes} intensity="dramatic" />
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div variants={resultItemVariants} className="order-6 mb-2">
                <div className="rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl md:p-6">
                  <FrequencySampleGrid samples={result.frequencySamples} theme="dark" />
                </div>
              </motion.div>
            </StaggerChildren>
          </div>
        </div>
      </div>

      <MilestoneDialog milestone={justUnlocked} onClose={clearJustUnlocked} />
      <WarmthCollectionDrawer isOpen={isWarmthDrawerOpen} onClose={() => setIsWarmthDrawerOpen(false)} />
      <CollectAnimation isActive={isCollecting} onComplete={handleCollectComplete} startRect={collectRect} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Trash2, Archive, RotateCcw, HeartHandshake, Sparkles } from 'lucide-react';
import { Button, Card, Loading, Tag } from '../components/ui';
import { EmotionResponseCard, ResonancePromptBanner } from '../components/result';
import { EmotionStarMap } from '../components/starmap';
import { FrequencySampleGrid } from '../components/frequency';
import { ExhibitMetaStrip, FarewellRitualDialog, ReflectionEditor, ReflectionTimeline } from '../components/museum';
import { StaggerChildren, itemVariants } from '../components/motion';
import { trialLogsStorage } from '../lib/storage';
import { useMuseumStore, useUIStore } from '../stores';
import { EMOTION_TAGS, EmotionTag, ExhibitStatus } from '../types';

function formatDetailTime(value: string | null) {
  if (!value) {
    return '尚未记录';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '时间待补充';
  }

  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusMeta: Record<
  ExhibitStatus,
  { label: string; pillClassName: string; description: string }
> = {
  active: {
    label: '进行中',
    pillClassName: 'border-emerald-200/80 bg-emerald-50/85 text-emerald-700',
    description: '这件展品仍在陪你变化，可以继续补写新的反思记录。',
  },
  archived: {
    label: '已归档',
    pillClassName: 'border-slate-200/90 bg-slate-100/90 text-slate-600',
    description: '展品已被整理归档，但仍可继续补写后续感受，保留完整变化轨迹。',
  },
  farewelled: {
    label: '已释怀',
    pillClassName: 'border-primary-200/80 bg-primary-50/85 text-primary-700',
    description: '你已经和这段情绪认真道别，详情页现在保留展示，但不再接收新的反思。',
  },
};

export default function MuseumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getExhibitById,
    loadExhibits,
    removeExhibit,
    updateExhibitStatus,
    appendReflection,
    isExhibitReadOnly,
    hasLoadedExhibits,
  } = useMuseumStore();
  const { addToast } = useUIStore();
  const [reflectionDraft, setReflectionDraft] = useState('');
  const [isSavingReflection, setIsSavingReflection] = useState(false);
  const [isFarewellDialogOpen, setIsFarewellDialogOpen] = useState(false);
  const [isFarewelling, setIsFarewelling] = useState(false);

  const exhibit = getExhibitById(id || '');
  const isReadOnly = exhibit ? isExhibitReadOnly(exhibit.id) : false;

  useEffect(() => {
    if (!hasLoadedExhibits) {
      loadExhibits();
    }
  }, [hasLoadedExhibits, loadExhibits]);

  useEffect(() => {
    if (hasLoadedExhibits && !exhibit) {
      navigate('/museum', { replace: true });
    }
  }, [exhibit, hasLoadedExhibits, navigate]);

  useEffect(() => {
    if (isReadOnly) {
      setReflectionDraft('');
    }
  }, [isReadOnly]);

  if (!exhibit) {
    return (
      <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-12">
        <div className="space-y-4 text-center">
          <Loading size="lg" />
          <p className="text-sm text-gray-500">正在恢复这件情绪展品...</p>
        </div>
      </div>
    );
  }

  const currentStatus = statusMeta[exhibit.status];
  const reflectionCount = exhibit.reflections.length;
  const statusMoments = [
    {
      label: '创建时间',
      value: formatDetailTime(exhibit.createdAt),
    },
    exhibit.archivedAt
      ? {
          label: '归档时间',
          value: formatDetailTime(exhibit.archivedAt),
        }
      : null,
    exhibit.farewelledAt
      ? {
          label: '道别时间',
          value: formatDetailTime(exhibit.farewelledAt),
        }
      : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  const handleDelete = () => {
    if (window.confirm('确定要删除这个情绪展品吗？')) {
      removeExhibit(exhibit.id);
      addToast('展品已删除', 'info');
      navigate('/museum');
    }
  };

  const handleStatusChange = (status: ExhibitStatus) => {
    updateExhibitStatus(exhibit.id, status);
    const trialLogMeta = {
      active: {
        type: 'exhibit-restored' as const,
        summary: '展品已从管理态恢复为进行中',
      },
      archived: {
        type: 'exhibit-archived' as const,
        summary: '展品已归档',
      },
      farewelled: {
        type: 'exhibit-farewelled' as const,
        summary: '展品已完成道别并切换为只读',
      },
    };
    trialLogsStorage.append({
      ...trialLogMeta[status],
      source: 'museum-detail',
      relatedExhibitId: exhibit.id,
      contentPreview: exhibit.content,
      metadata: {
        emotionTag: exhibit.emotionTag,
        reflectionCount,
      },
    });
    const messages = {
      active: '展品已恢复',
      archived: '展品已归档',
      farewelled: '已与这个情绪道别'
    };
    addToast(messages[status], 'success');
  };

  const handleReflectionSubmit = () => {
    if (!reflectionDraft.trim()) {
      addToast('先写下一点新的反思，再保存。', 'error');
      return;
    }

    setIsSavingReflection(true);
    const result = appendReflection(exhibit.id, reflectionDraft);
    setIsSavingReflection(false);

    if (result.ok) {
      setReflectionDraft('');
      addToast('新的反思已写入时间线', 'success');
      return;
    }

    const errorMessages = {
      empty: '先写下一点新的反思，再保存。',
      'not-found': '没有找到这件展品，请返回博物馆后重试。',
      'read-only': '这件展品已进入只读保留态，不能再新增反思。',
    };

    addToast(errorMessages[result.reason], 'error');
  };

  const handleFarewellConfirm = () => {
    setIsFarewelling(true);
    handleStatusChange('farewelled');
    setReflectionDraft('');
    setIsFarewellDialogOpen(false);
    setIsFarewelling(false);
  };

  const reflectionHelperText = exhibit.status === 'archived'
    ? '这件展品虽然已归档，但你仍然可以继续补写新的反思，它会继续进入时间线。'
    : '把后来发生的感受留在这里，它会作为时间线中的一条新记录被保存。';

  const readOnlyReason = exhibit.farewelledAt
    ? `你已在 ${formatDetailTime(exhibit.farewelledAt)} 和这段情绪完成道别。页面保留展示，但不再接收新的反思。`
    : '完成道别后，展品会保留展示，但不会再接收新的反思。';

  const timelineDescription = isReadOnly
    ? '这件展品已进入只读保留态，你仍可以沿着时间回看这段情绪如何被重新理解。'
    : '沿着时间回看这件展品如何被你重新理解。每一条记录都保留当时的落点。';

  const timelineEmptyDescription = isReadOnly
    ? '这件展品在道别前还没有留下新的反思记录，现在会以只读方式继续保存。'
    : '当你准备好补写后来发生的变化，它会从这里开始生长成一条纵向时间线。';

  return (
    <div className="min-h-[calc(100vh-200px)] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/museum')} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            返回博物馆
          </Button>
          <span className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium ${currentStatus.pillClassName}`}>
            {currentStatus.label}
          </span>
        </div>

        <StaggerChildren preset="result" staggerDelay={0.15}>
          <motion.div variants={itemVariants} className="mb-8">
            <ExhibitMetaStrip exhibitId={exhibit.id} createdAt={exhibit.createdAt} />
            <div className="mt-5 mb-2 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary-500" />
              <span className="text-sm text-gray-500">情绪展品</span>
            </div>
            <h1 className="mb-2 text-3xl font-bold gradient-text md:text-4xl">展品详情</h1>
            <p className="mb-4 max-w-3xl text-sm leading-7 text-gray-500 md:text-base">
              原始内容、AI 回应、频率样本与反思时间线会在同一页协同呈现，让你既能回看当下，也能看见之后的变化。
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
              <Calendar className="w-4 h-4" />
              <span>{formatDetailTime(exhibit.createdAt)}</span>
              <span className="text-gray-300">/</span>
              <span>已记录 {reflectionCount} 条反思</span>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.95fr)]">
            <div className="space-y-6">
              <Card variant="glass" className="p-6 md:p-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/65 shadow-lg shadow-primary-100/40">
                    <span className="text-xl">
                      {EMOTION_TAGS[exhibit.emotionTag as EmotionTag]?.emoji || '💭'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <Tag tag={exhibit.emotionTag} />
                      <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${currentStatus.pillClassName}`}>
                        {currentStatus.label}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-lg leading-relaxed text-gray-700">
                      {exhibit.content}
                    </p>
                  </div>
                </div>
              </Card>

              <EmotionResponseCard response={exhibit.aiResponse} responseByMode={exhibit.aiResponseByMode} />

              <ResonancePromptBanner prompt={exhibit.resonancePrompt} />

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary-400" />
                  <h3 className="text-sm font-medium text-gray-600">情绪星图</h3>
                </div>
                <EmotionStarMap nodes={exhibit.starMapSummary.map((text, index) => ({
                  id: `node-${index}`,
                  text,
                  emotionTag: exhibit.emotionTag,
                  size: 'md' as const,
                  x: 200 + Math.cos(index * Math.PI / 2) * 100,
                  y: 200 + Math.sin(index * Math.PI / 2) * 100,
                  opacity: 0.8,
                }))} />
              </div>

              <div className="rounded-[30px] border border-white/40 bg-white/35 p-5 backdrop-blur-xl md:p-6">
                <FrequencySampleGrid samples={exhibit.frequencySamples} />
              </div>

              <ReflectionEditor
                value={reflectionDraft}
                onChange={setReflectionDraft}
                onSubmit={handleReflectionSubmit}
                onClear={() => setReflectionDraft('')}
                disabled={isReadOnly}
                isSubmitting={isSavingReflection}
                existingCount={reflectionCount}
                helperText={reflectionHelperText}
                readOnlyReason={readOnlyReason}
              />

              <ReflectionTimeline
                reflections={exhibit.reflections}
                description={timelineDescription}
                emptyDescription={timelineEmptyDescription}
              />
            </div>

            <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
              <Card variant="glass" className="p-6 md:p-7">
                <span className="section-eyebrow">当前状态</span>
                <h2 className="mt-3 text-2xl font-semibold text-gray-800">让展示、回看与管理在同一个页面完成闭环</h2>
                <p className="mt-3 text-sm leading-7 text-gray-500">{currentStatus.description}</p>

                <div className="mt-6 rounded-[28px] border border-white/60 bg-white/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">反思与状态摘要</p>
                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        {isReadOnly
                          ? '道别后页面切换为只读展示态，但原始内容、AI 回应、星图、频率样本与时间线都会继续保留。'
                          : '你可以继续补写反思，并随时决定是归档整理还是完成道别。'}
                      </p>
                    </div>
                    <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium ${currentStatus.pillClassName}`}>
                      {currentStatus.label}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {statusMoments.map((item) => (
                    <div key={item.label} className="rounded-[22px] border border-white/60 bg-white/65 px-4 py-3">
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-400">{item.label}</p>
                      <p className="mt-2 text-sm font-medium text-gray-700">{item.value}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card variant="glass" className="p-6 md:p-7">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-100/80 text-primary-600">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="section-eyebrow">管理区</span>
                    <h3 className="mt-3 text-xl font-semibold text-gray-800">管理这件展品的阶段变化</h3>
                    <p className="mt-2 text-sm leading-7 text-gray-500">
                      删除、恢复、归档链路保持兼容。道别动作会通过轻弹窗二次确认，并把详情页切换到只读保留态。
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => handleStatusChange('active')}
                    disabled={exhibit.status !== 'archived'}
                    className="justify-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    恢复为进行中
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleStatusChange('archived')}
                    disabled={exhibit.status !== 'active'}
                    className="justify-center gap-2"
                  >
                    <Archive className="h-4 w-4" />
                    归档这件展品
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setIsFarewellDialogOpen(true)}
                    disabled={isReadOnly}
                    className="justify-center gap-2"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    与情绪道别
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleDelete}
                    className="justify-center gap-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    删除展品
                  </Button>
                </div>
              </Card>
            </div>
          </motion.div>
        </StaggerChildren>
      </div>

      <FarewellRitualDialog
        isOpen={isFarewellDialogOpen}
        exhibitTitle={`这件${EMOTION_TAGS[exhibit.emotionTag as EmotionTag]?.label || '情绪'}展品`}
        reflectionCount={reflectionCount}
        isSubmitting={isFarewelling}
        onConfirm={handleFarewellConfirm}
        onClose={() => setIsFarewellDialogOpen(false)}
      />
    </div>
  );
}

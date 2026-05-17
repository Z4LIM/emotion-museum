import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Database,
  Download,
  FlaskConical,
  HeartHandshake,
  ListFilter,
  Search,
  X,
} from 'lucide-react';
import {
  ArchiveList,
  DataCenterTabItem,
  DataCenterTabs,
  DataCenterView,
  DataSummaryCard,
  FarewellList,
  TrialRecordList,
} from '../components/data-center';
import { Button, Card } from '../components/ui';
import { useDataCenterStore, useMuseumStore, useUIStore } from '../stores';
import { EMOTION_TAGS, EmotionTag, TrialOperationLog } from '../types';

function formatDateTime(value: string | null) {
  if (!value) {
    return '待记录';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '时间异常';
  }

  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getEmotionMeta(emotionTag: string) {
  const emotionMeta = EMOTION_TAGS[emotionTag as EmotionTag];
  return {
    label: emotionMeta?.label || '未分类情绪',
    emoji: emotionMeta?.emoji || '💭',
  };
}

function getTrialTypeLabel(type: TrialOperationLog['type']) {
  const labels: Record<TrialOperationLog['type'], string> = {
    'trial-banner-dismissed': '关闭试运营提示',
    'trial-dialog-confirmed': '确认试运营提示',
    'trial-dialog-closed': '关闭试运营弹窗',
    'input-mode-changed': '切换输入模式',
    'preview-generated': '生成柔化预览',
    'preview-generation-failed': '预览生成失败',
    'preview-adopted': '采用柔化预览',
    'preview-skipped': '跳过柔化预览',
    'result-generated': '生成情绪结果',
    'exhibit-saved': '保存展品',
    'exhibit-archived': '归档展品',
    'exhibit-farewelled': '完成告别',
    'exhibit-restored': '恢复展品',
  };

  return labels[type] ?? '试运营记录';
}

function getTrialSourceLabel(source: TrialOperationLog['source']) {
  const labels: Record<TrialOperationLog['source'], string> = {
    home: '首页',
    result: '结果页',
    'museum-detail': '详情页',
    'museum-page': '博物馆页',
    system: '系统',
    unknown: '未知来源',
  };

  return labels[source] ?? '未知来源';
}

function getTrialStateLabel(type: TrialOperationLog['type']) {
  const labels: Partial<Record<TrialOperationLog['type'], string>> = {
    'preview-generation-failed': '异常',
    'preview-generated': '已生成',
    'result-generated': '已完成',
    'exhibit-saved': '已落库',
    'exhibit-archived': '已归档',
    'exhibit-farewelled': '已告别',
    'exhibit-restored': '已恢复',
  };

  return {
    label: labels[type] ?? '已记录',
  };
}

function matchesKeyword(fields: Array<string | null | undefined>, keyword: string) {
  if (!keyword) {
    return true;
  }

  return fields.some((field) => field?.toLowerCase().includes(keyword));
}

function downloadJsonFile(fileName: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);
}

export default function DataCenterPage() {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const { loadExhibits, hasLoadedExhibits } = useMuseumStore();
  const {
    archiveRecords,
    farewellRecords,
    trialRecords,
    stats,
    hasLoaded,
    loadSnapshot,
    refreshSnapshot,
    restoreRecord,
    deleteRecord,
    clearTrialRecords,
    exportView,
  } = useDataCenterStore();
  const [activeView, setActiveView] = useState<DataCenterView>('archive');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [busyRecordId, setBusyRecordId] = useState<string | null>(null);
  const [isClearingTrials, setIsClearingTrials] = useState(false);

  useEffect(() => {
    if (hasLoaded) {
      refreshSnapshot();
      return;
    }

    loadSnapshot();
  }, [hasLoaded, loadSnapshot, refreshSnapshot]);

  useEffect(() => {
    if (!hasLoadedExhibits) {
      loadExhibits();
    }
  }, [hasLoadedExhibits, loadExhibits]);

  const normalizedKeyword = searchKeyword.trim().toLowerCase();

  const filteredArchiveRecords = useMemo(() => {
    return archiveRecords.filter((record) => {
      const emotionMeta = getEmotionMeta(record.emotionTag);
      return matchesKeyword(
        [
          emotionMeta.label,
          record.contentPreview,
          record.aiResponsePreview,
          record.createdAt,
          record.archivedAt,
        ],
        normalizedKeyword
      );
    });
  }, [archiveRecords, normalizedKeyword]);

  const filteredFarewellRecords = useMemo(() => {
    return farewellRecords.filter((record) => {
      const emotionMeta = getEmotionMeta(record.emotionTag);
      return matchesKeyword(
        [
          emotionMeta.label,
          record.contentPreview,
          record.aiResponsePreview,
          record.createdAt,
          record.farewelledAt,
        ],
        normalizedKeyword
      );
    });
  }, [farewellRecords, normalizedKeyword]);

  const filteredTrialRecords = useMemo(() => {
    return trialRecords.filter((record) => {
      return matchesKeyword(
        [
          getTrialTypeLabel(record.type),
          getTrialSourceLabel(record.source),
          record.summary,
          record.contentPreview,
          record.createdAt,
        ],
        normalizedKeyword
      );
    });
  }, [trialRecords, normalizedKeyword]);

  const tabs = useMemo<DataCenterTabItem[]>(
    () => [
      {
        key: 'archive',
        label: '归档记录',
        count: stats.archiveCount,
        description: '查看已归档展品的摘要、时间与恢复入口。',
      },
      {
        key: 'farewell',
        label: '告别记录',
        count: stats.farewellCount,
        description: '集中查看进入释怀保留态的展品，并支持恢复或删除。',
      },
      {
        key: 'trial',
        label: '试运营记录',
        count: stats.trialCount,
        description: '统一查看试运营日志，并支持一键清理与导出。',
      },
    ],
    [stats.archiveCount, stats.farewellCount, stats.trialCount]
  );

  const activeTab = tabs.find((item) => item.key === activeView) ?? tabs[0];
  const currentTotalCount = activeView === 'archive'
    ? archiveRecords.length
    : activeView === 'farewell'
      ? farewellRecords.length
      : trialRecords.length;
  const currentVisibleCount = activeView === 'archive'
    ? filteredArchiveRecords.length
    : activeView === 'farewell'
      ? filteredFarewellRecords.length
      : filteredTrialRecords.length;

  const archiveListItems = useMemo(() => {
    return filteredArchiveRecords.map((record) => {
      const emotionMeta = getEmotionMeta(record.emotionTag);
      return {
        id: record.id,
        content: record.contentPreview,
        emotionLabel: emotionMeta.label,
        emotionEmoji: emotionMeta.emoji,
        createdAtLabel: formatDateTime(record.createdAt),
        archivedAtLabel: formatDateTime(record.archivedAt),
        reflectionCount: record.reflectionCount,
      };
    });
  }, [filteredArchiveRecords]);

  const farewellListItems = useMemo(() => {
    return filteredFarewellRecords.map((record) => {
      const emotionMeta = getEmotionMeta(record.emotionTag);
      return {
        id: record.id,
        content: record.contentPreview,
        emotionLabel: emotionMeta.label,
        emotionEmoji: emotionMeta.emoji,
        createdAtLabel: formatDateTime(record.createdAt),
        farewelledAtLabel: formatDateTime(record.farewelledAt),
        reflectionCount: record.reflectionCount,
      };
    });
  }, [filteredFarewellRecords]);

  const trialListItems = useMemo(() => {
    return filteredTrialRecords.map((record) => ({
      id: record.id,
      title: getTrialTypeLabel(record.type),
      summary: record.contentPreview
        ? `${record.summary} · ${record.contentPreview}`
        : record.summary,
      createdAtLabel: formatDateTime(record.createdAt),
      source: getTrialSourceLabel(record.source),
      stateLabel: getTrialStateLabel(record.type).label,
    }));
  }, [filteredTrialRecords]);

  const currentViewEmptyState = useMemo(() => {
    if (!normalizedKeyword || currentTotalCount === 0) {
      return undefined;
    }

    if (activeView === 'archive') {
      return {
        title: '没有匹配的归档记录',
        description: `没有找到包含“${searchKeyword.trim()}”的归档记录，可以尝试改用情绪标签或摘要关键词。`,
        helper: '清空筛选后可重新查看全部归档记录。',
      };
    }

    if (activeView === 'farewell') {
      return {
        title: '没有匹配的告别记录',
        description: `当前筛选词“${searchKeyword.trim()}”没有命中任何告别记录。`,
        helper: '可以尝试搜索情绪标签、摘要内容或切换到其他视图。',
      };
    }

    return {
      title: '没有匹配的试运营记录',
      description: `当前筛选词“${searchKeyword.trim()}”没有命中任何试运营日志。`,
      helper: '可以改搜来源、事件类型或先清空筛选再查看全部记录。',
    };
  }, [activeView, currentTotalCount, normalizedKeyword, searchKeyword]);

  const refreshRelatedStores = () => {
    refreshSnapshot();
    loadExhibits();
  };

  const handleRestore = (view: Extract<DataCenterView, 'archive' | 'farewell'>, id: string) => {
    setBusyRecordId(id);
    const result = restoreRecord(view, id);
    setBusyRecordId(null);

    if (!result.ok) {
      addToast('没有找到要恢复的记录，请刷新后重试。', 'error');
      return;
    }

    refreshRelatedStores();
    addToast(view === 'archive' ? '归档记录已恢复为进行中' : '告别记录已恢复为进行中', 'success');
  };

  const handleDelete = (view: Extract<DataCenterView, 'archive' | 'farewell'>, id: string) => {
    const viewLabel = view === 'archive' ? '归档记录' : '告别记录';
    if (!window.confirm(`确定要删除这条${viewLabel}吗？该操作会同步删除对应展品。`)) {
      return;
    }

    setBusyRecordId(id);
    const result = deleteRecord(view, id);
    setBusyRecordId(null);

    if (!result.ok) {
      addToast('删除失败，没有找到对应记录。', 'error');
      return;
    }

    refreshRelatedStores();
    addToast(`${viewLabel}已删除`, 'success');
  };

  const handleClearTrials = () => {
    if (!trialRecords.length) {
      addToast('当前没有可清理的试运营记录。', 'info');
      return;
    }

    if (!window.confirm('确定要清理全部试运营记录吗？此操作不可撤销。')) {
      return;
    }

    setIsClearingTrials(true);
    clearTrialRecords();
    refreshSnapshot();
    setIsClearingTrials(false);
    addToast('试运营记录已清理', 'success');
  };

  const handleExport = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    if (activeView === 'archive') {
      const basePayload = exportView('archive');
      const payload = normalizedKeyword
        ? {
            ...basePayload,
            total: filteredArchiveRecords.length,
            records: filteredArchiveRecords,
          }
        : basePayload;

      if (payload.total === 0) {
        addToast('当前视图没有可导出的归档记录。', 'info');
        return;
      }

      downloadJsonFile(`data-center-archive-${timestamp}.json`, payload);
      addToast(`已导出 ${payload.total} 条归档记录`, 'success');
      return;
    }

    if (activeView === 'farewell') {
      const basePayload = exportView('farewell');
      const payload = normalizedKeyword
        ? {
            ...basePayload,
            total: filteredFarewellRecords.length,
            records: filteredFarewellRecords,
          }
        : basePayload;

      if (payload.total === 0) {
        addToast('当前视图没有可导出的告别记录。', 'info');
        return;
      }

      downloadJsonFile(`data-center-farewell-${timestamp}.json`, payload);
      addToast(`已导出 ${payload.total} 条告别记录`, 'success');
      return;
    }

    const basePayload = exportView('trial');
    const payload = normalizedKeyword
      ? {
          ...basePayload,
          total: filteredTrialRecords.length,
          records: filteredTrialRecords,
        }
      : basePayload;

    if (payload.total === 0) {
      addToast('当前视图没有可导出的试运营记录。', 'info');
      return;
    }

    downloadJsonFile(`data-center-trial-${timestamp}.json`, payload);
    addToast(`已导出 ${payload.total} 条试运营记录`, 'success');
  };

  return (
    <div className="min-h-[calc(100vh-200px)] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => navigate('/museum')} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回博物馆
          </Button>
          <span className="inline-flex items-center rounded-full border border-white/70 bg-white/65 px-4 py-2 text-xs text-gray-500">
            本地聚合视图已接入恢复、删除、清理与导出主流程
          </span>
        </div>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <Card variant="glass" className="border border-white/45 p-6 md:p-8">
            <span className="section-eyebrow">Data Center</span>
            <h1 className="mt-3 text-3xl font-bold text-gray-800 md:text-4xl">数据管理中心</h1>
            <p className="mt-4 max-w-3xl text-sm leading-8 text-gray-500 md:text-base">
              这里统一承接归档记录、告别记录与试运营记录的查看和管理。页面直接连接本地聚合层，
              让统计、Tabs、操作按钮、导出与列表内容保持同一份真实数据来源。
            </p>
          </Card>

          <Card variant="glass" className="border border-white/45 p-6 md:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100/80 text-primary-600">
                <Download className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">顶部主导出按钮</p>
                <p className="mt-2 text-sm leading-7 text-gray-500">
                  导出内容会按当前 Tab 输出 JSON；若工具条存在筛选词，则导出当前筛选后的可见记录。
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={currentVisibleCount === 0}
              className="mt-6 w-full justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              导出当前视图 JSON
            </Button>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <DataSummaryCard
            title="总记录入口"
            value={String(stats.archiveCount + stats.farewellCount + stats.trialCount)}
            description="作为三类本地记录的统一管理入口，统计会随操作即时刷新。"
            icon={Database}
          />
          <DataSummaryCard
            title="归档记录"
            value={String(stats.archiveCount)}
            description="直接从展品状态派生，可恢复为进行中，也可彻底删除。"
            icon={Archive}
          />
          <DataSummaryCard
            title="告别记录"
            value={String(stats.farewellCount)}
            description="集中管理只读保留态展品，恢复后详情页会重新开放编辑。"
            icon={HeartHandshake}
          />
          <DataSummaryCard
            title="试运营记录"
            value={String(stats.trialCount)}
            description="读取独立试运营日志结构，支持查看、筛选、清理与 JSON 导出。"
            icon={FlaskConical}
          />
        </section>

        <section className="space-y-4">
          <DataCenterTabs items={tabs} activeKey={activeView} onChange={setActiveView} />

          <Card variant="glass" className="border border-white/45 p-5 md:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">当前视图：{activeTab.label}</p>
                <p className="mt-2 text-sm leading-7 text-gray-500">{activeTab.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm text-gray-500">
                  当前显示 {currentVisibleCount} / {currentTotalCount} 条记录
                </span>
                <span className="inline-flex items-center rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs text-gray-500">
                  <ListFilter className="mr-2 h-4 w-4" />
                  工具条已接入搜索筛选，并与导出结果保持一致
                </span>
              </div>
            </div>
          </Card>

          <Card variant="glass" className="border border-white/45 p-5 md:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <label className="flex flex-1 items-center gap-3 rounded-[24px] border border-white/65 bg-white/75 px-4 py-3 text-sm text-gray-500 shadow-[0_18px_36px_rgba(139,111,202,0.08)]">
                <Search className="h-4 w-4 text-primary-500" />
                <input
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  placeholder={`搜索${activeTab.label}中的摘要、情绪、来源或状态`}
                  className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                {searchKeyword.trim() ? (
                  <Button variant="ghost" size="sm" onClick={() => setSearchKeyword('')} className="gap-2">
                    <X className="h-4 w-4" />
                    清空筛选
                  </Button>
                ) : null}

                {activeView === 'trial' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleClearTrials}
                    disabled={trialRecords.length === 0 || isClearingTrials}
                    isLoading={isClearingTrials}
                    className="gap-2"
                  >
                    <FlaskConical className="h-4 w-4" />
                    清理试运营记录
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>

          {activeView === 'archive' ? (
            <ArchiveList
              records={archiveListItems}
              onRestore={(id) => handleRestore('archive', id)}
              onDelete={(id) => handleDelete('archive', id)}
              busyRecordId={busyRecordId}
              emptyState={currentViewEmptyState}
            />
          ) : null}
          {activeView === 'farewell' ? (
            <FarewellList
              records={farewellListItems}
              onRestore={(id) => handleRestore('farewell', id)}
              onDelete={(id) => handleDelete('farewell', id)}
              busyRecordId={busyRecordId}
              emptyState={currentViewEmptyState}
            />
          ) : null}
          {activeView === 'trial' ? (
            <TrialRecordList
              records={trialListItems}
              onClear={handleClearTrials}
              isClearing={isClearingTrials}
              emptyState={currentViewEmptyState}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}

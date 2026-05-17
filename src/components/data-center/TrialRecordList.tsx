import { FlaskConical, Trash2 } from 'lucide-react';
import { Button, Card } from '../ui';
import { DataEmptyState } from './DataEmptyState';
import { DataCenterEmptyStateCopy, TrialRecordListItem } from './types';

interface TrialRecordListProps {
  records: TrialRecordListItem[];
  onClear?: () => void;
  isClearing?: boolean;
  emptyState?: DataCenterEmptyStateCopy;
}

export function TrialRecordList({
  records,
  onClear,
  isClearing = false,
  emptyState,
}: TrialRecordListProps) {
  if (records.length === 0) {
    return (
      <DataEmptyState
        icon={FlaskConical}
        title={emptyState?.title ?? '还没有试运营记录'}
        description={
          emptyState?.description
            ?? '试运营日志会记录关键输入与展品管理动作，便于在同一个入口回看调试痕迹。'
        }
        helper={
          emptyState?.helper
            ?? '当你在首页、结果页或详情页触发试运营埋点后，这里会自动同步展示。'
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card variant="glass" className="border border-white/45 p-5 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700">试运营记录列表</p>
            <p className="mt-2 text-sm leading-7 text-gray-500">
              试运营日志使用独立本地结构存储，可在这里集中查看并统一清理。
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClear}
            disabled={!onClear || records.length === 0 || isClearing}
            isLoading={isClearing}
            className="gap-2 self-start"
          >
            <Trash2 className="h-4 w-4" />
            清理记录
          </Button>
        </div>
      </Card>

      <Card variant="glass" className="overflow-hidden border border-white/45 p-0">
        <div className="hidden md:block">
          <table className="min-w-full table-fixed">
            <thead className="bg-white/70 text-left text-xs uppercase tracking-[0.16em] text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">记录标题</th>
                <th className="px-6 py-4 font-medium">来源</th>
                <th className="px-6 py-4 font-medium">时间</th>
                <th className="px-6 py-4 font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/55">
              {records.map((record) => (
                <tr key={record.id} className="bg-white/35 align-top text-sm text-gray-600">
                  <td className="px-6 py-5">
                    <p className="font-medium text-gray-700">{record.title}</p>
                    <p className="mt-2 line-clamp-2 leading-7 text-gray-500">{record.summary}</p>
                  </td>
                  <td className="px-6 py-5 text-gray-500">{record.source}</td>
                  <td className="px-6 py-5 text-gray-500">{record.createdAtLabel}</td>
                  <td className="px-6 py-5">
                    <span className="rounded-full bg-primary-50 px-3 py-1 text-xs text-primary-700">
                      {record.stateLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-4 p-4 md:hidden">
          {records.map((record) => (
            <div
              key={record.id}
              className="rounded-[26px] border border-white/65 bg-white/70 p-4 shadow-[0_18px_36px_rgba(139,111,202,0.1)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-700">{record.title}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-gray-500">{record.summary}</p>
                </div>
                <span className="rounded-full bg-primary-50 px-3 py-1 text-xs text-primary-700">
                  {record.stateLabel}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-xs text-gray-500">
                <div className="rounded-2xl bg-white/70 px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">来源</p>
                  <p className="mt-2 leading-6">{record.source}</p>
                </div>
                <div className="rounded-2xl bg-white/70 px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">时间</p>
                  <p className="mt-2 leading-6">{record.createdAtLabel}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

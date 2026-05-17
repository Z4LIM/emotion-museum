import { HeartHandshake, RotateCcw, Trash2 } from 'lucide-react';
import { Button, Card } from '../ui';
import { DataEmptyState } from './DataEmptyState';
import { DataCenterEmptyStateCopy, FarewellListItem } from './types';

interface FarewellListProps {
  records: FarewellListItem[];
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
  busyRecordId?: string | null;
  emptyState?: DataCenterEmptyStateCopy;
}

export function FarewellList({
  records,
  onRestore,
  onDelete,
  busyRecordId,
  emptyState,
}: FarewellListProps) {
  if (records.length === 0) {
    return (
      <DataEmptyState
        icon={HeartHandshake}
        title={emptyState?.title ?? '还没有告别记录'}
        description={
          emptyState?.description
            ?? '当展品完成释怀仪式后，这里会汇总道别时间、情绪摘要和只读保留态相关信息。'
        }
        helper={
          emptyState?.helper
            ?? '你仍可以在这里统一执行恢复或删除，并同步刷新本地展品状态。'
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card variant="glass" className="border border-white/45 p-5 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700">告别记录列表</p>
            <p className="mt-2 text-sm leading-7 text-gray-500">
              保留情绪摘要、创建时间、道别时间与只读状态提示，可在这里继续恢复或删除。
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs text-gray-500">
            恢复后会重新回到进行中，详情页也会同步解锁
          </span>
        </div>
      </Card>

      <Card variant="glass" className="overflow-hidden border border-white/45 p-0">
        <div className="hidden md:block">
          <table className="min-w-full table-fixed">
            <thead className="bg-white/70 text-left text-xs uppercase tracking-[0.16em] text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">展品摘要</th>
                <th className="px-6 py-4 font-medium">创建时间</th>
                <th className="px-6 py-4 font-medium">道别时间</th>
                <th className="px-6 py-4 font-medium">反思数</th>
                <th className="px-6 py-4 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/55">
              {records.map((record) => (
                <tr key={record.id} className="bg-white/35 align-top text-sm text-gray-600">
                  <td className="px-6 py-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-100/80 text-lg">
                        {record.emotionEmoji}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-700">{record.emotionLabel}</p>
                        <p className="mt-2 line-clamp-2 leading-7 text-gray-500">{record.content}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-gray-500">{record.createdAtLabel}</td>
                  <td className="px-6 py-5 text-gray-500">{record.farewelledAtLabel}</td>
                  <td className="px-6 py-5 text-gray-500">{record.reflectionCount} 条</td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onRestore?.(record.id)}
                        disabled={!onRestore || busyRecordId === record.id}
                        className="gap-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                        恢复
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete?.(record.id)}
                        disabled={!onDelete || busyRecordId === record.id}
                        className="gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        删除
                      </Button>
                    </div>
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
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-100/80 text-lg">
                  {record.emotionEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-gray-700">{record.emotionLabel}</p>
                    <span className="rounded-full bg-primary-50 px-3 py-1 text-xs text-primary-700">
                      {record.reflectionCount} 条反思
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-gray-500">{record.content}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-500">
                <div className="rounded-2xl bg-white/70 px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">创建</p>
                  <p className="mt-2 leading-6">{record.createdAtLabel}</p>
                </div>
                <div className="rounded-2xl bg-white/70 px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">道别</p>
                  <p className="mt-2 leading-6">{record.farewelledAtLabel}</p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onRestore?.(record.id)}
                  disabled={!onRestore || busyRecordId === record.id}
                  className="flex-1 gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  恢复
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete?.(record.id)}
                  disabled={!onDelete || busyRecordId === record.id}
                  className="flex-1 gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  删除
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

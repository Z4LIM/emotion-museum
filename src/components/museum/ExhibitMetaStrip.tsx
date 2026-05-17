interface ExhibitMetaStripProps {
  exhibitId: string;
  createdAt: string;
}

function formatArchiveNumber(exhibitId: string) {
  return exhibitId.replace('exhibit-', 'EM-').slice(0, 15).toUpperCase();
}

export function ExhibitMetaStrip({ exhibitId, createdAt }: ExhibitMetaStripProps) {
  return (
    <div className="archive-meta-strip">
      <span className="archive-number">{formatArchiveNumber(exhibitId)}</span>
      <span className="archive-subcopy text-right text-[11px] uppercase tracking-[0.18em]">
        {new Date(createdAt).toLocaleDateString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        })}
      </span>
    </div>
  );
}

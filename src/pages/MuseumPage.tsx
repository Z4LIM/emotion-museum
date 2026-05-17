import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMuseumStore } from '../stores';
import { ConstellationGallery } from '../components/museum';

export default function MuseumPage() {
  const exhibits = useMuseumStore(s => s.exhibits);
  const loadExhibits = useMuseumStore(s => s.loadExhibits);

  useEffect(() => { loadExhibits(); }, [loadExhibits]);

  const activeExhibits = exhibits.filter(e => e.status === 'active');

  return (
    <div className="px-4 py-8 max-w-6xl mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2" style={{ textShadow: '0 0 30px rgba(203,182,255,0.4)' }}>
          情绪星座
        </h1>
        <p className="text-sm text-white/50">
          {activeExhibits.length > 0 ? `${activeExhibits.length} 颗星` : '等待你的第一颗星星'}
        </p>
      </div>

      <ConstellationGallery />

      <div className="text-center mt-6">
        <Link to="/" className="text-sm text-white/40 hover:text-white/70 transition-colors">
          ← 记录新的情绪
        </Link>
      </div>
    </div>
  );
}

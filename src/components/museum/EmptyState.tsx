import { Link } from 'react-router-dom';
import { FadeIn } from '../motion';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <FadeIn preset="home">
        <p className="text-6xl mb-6">🌌</p>
        <h2 className="text-2xl font-bold gradient-text mb-3">
          等待你的第一颗星星
        </h2>
        <p className="text-sm text-gray-400 mb-8">
          记录一段情绪，安放一颗星辰
        </p>
        <Link
          to="/"
          className="btn-primary inline-block"
        >
          开始记录
        </Link>
      </FadeIn>
    </div>
  );
}

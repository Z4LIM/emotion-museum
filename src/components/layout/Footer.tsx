import { Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="py-8 px-4 border-t border-gray-100 bg-white/30">
      <div className="max-w-6xl mx-auto text-center">
        <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-2">
          <Heart className="w-4 h-4 text-primary-400" />
          <span>情绪博物馆</span>
        </div>
        <p className="text-gray-400 text-xs">
          你的情绪值得被看见，你不是一个人
        </p>
      </div>
    </footer>
  );
}

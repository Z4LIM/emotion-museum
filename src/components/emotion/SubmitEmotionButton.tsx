import { Button } from '../ui';
import { Send, VolumeX } from 'lucide-react';

interface SubmitEmotionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  silentMode?: boolean;
}

export function SubmitEmotionButton({ 
  onClick, 
  disabled = false, 
  isLoading = false,
  silentMode = false,
}: SubmitEmotionButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || isLoading}
      isLoading={isLoading}
      className="group w-full"
      size="lg"
    >
      <span className="flex items-center gap-2">
        {silentMode ? '安静地记录下来' : '点亮这份情绪'}
        {silentMode ? (
          <VolumeX className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        ) : (
          <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        )}
      </span>
    </Button>
  );
}

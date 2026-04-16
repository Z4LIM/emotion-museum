import React, { useState, useRef, useEffect } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import axios from 'axios';
import { FiMic, FiSend, FiX, FiCheck, FiMoon, FiSun, FiHeart, FiActivity, FiRefreshCw, FiPauseCircle, FiPlayCircle } from 'react-icons/fi';

// 定义情绪标签类型
type EmotionTag = {
  id: string;
  name: string;
  color: string;
};

// 定义回应模式类型
type ResponseMode = 'empathy' | 'action' | 'perspective';

// 定义情绪气泡类型
type EmotionBubble = {
  id: string;
  text: string;
  emotion: string;
  color: string;
  position: { x: number; y: number };
  size: number;
  opacity: number;
  velocity: { x: number; y: number };
};

function App() {
  // 状态管理
  const [message, setMessage] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{ emotion: string; empathy: string } | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [responseMode, setResponseMode] = useState<ResponseMode>('empathy');
  const [isSilentMode, setIsSilentMode] = useState<boolean>(false);
  const [isTrialMode, setIsTrialMode] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [emotionBubbles, setEmotionBubbles] = useState<EmotionBubble[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // 语音识别
  const { transcript, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();
  
  // 引用
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 情绪标签数据
  const emotionTags: EmotionTag[] = [
    { id: 'happy', name: '开心', color: '#4ade80' },
    { id: 'sad', name: '悲伤', color: '#60a5fa' },
    { id: 'angry', name: '愤怒', color: '#f87171' },
    { id: 'anxious', name: '焦虑', color: '#fbbf24' },
    { id: 'confused', name: '困惑', color: '#a78bfa' },
    { id: 'tired', name: '疲惫', color: '#94a3b8' },
  ];
  
  // 处理语音输入
  const handleStartRecording = () => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
      setIsRecording(true);
    }
  };
  
  const handleStopRecording = () => {
    SpeechRecognition.stopListening();
    setIsRecording(false);
    if (transcript) {
      setMessage(transcript);
      resetTranscript();
    }
  };
  
  // 处理文字输入提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    setIsLoading(true);
    try {
      // 调用 OpenAI API 进行情绪分析和共情重构
      // 注意：实际使用时需要替换为真实的 API 密钥和端点
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一个情绪分析和共情专家。请分析用户输入的情绪，并提供共情回应。'
          },
          {
            role: 'user',
            content: `分析以下文字的情绪，并提供共情回应：${message}`
          }
        ],
        temperature: 0.7
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer YOUR_OPENAI_API_KEY` // 替换为真实的 API 密钥
        }
      });
      
      // 解析响应
      const result = response.data.choices[0].message.content;
      // 这里简化处理，实际应用中需要更复杂的解析
      setAnalysisResult({
        emotion: '复杂情绪',
        empathy: result
      });
      
      // 创建情绪气泡
      createEmotionBubble(message, '复杂情绪');
    } catch (error) {
      console.error('API 调用失败:', error);
      // 模拟响应
      setAnalysisResult({
        emotion: '复杂情绪',
        empathy: '我理解你现在的感受，这一定很不容易。'
      });
      createEmotionBubble(message, '复杂情绪');
    } finally {
      setIsLoading(false);
    }
  };
  
  // 创建情绪气泡
  const createEmotionBubble = (text: string, emotion: string) => {
    if (!containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const bubble: EmotionBubble = {
      id: Date.now().toString(),
      text: text.substring(0, 20) + (text.length > 20 ? '...' : ''),
      emotion,
      color: getEmotionColor(emotion),
      position: {
        x: Math.random() * (containerRect.width - 100) + 50,
        y: containerRect.height - 100
      },
      size: Math.random() * 20 + 40,
      opacity: 1,
      velocity: {
        x: (Math.random() - 0.5) * 2,
        y: -Math.random() * 2 - 1
      }
    };
    
    setEmotionBubbles(prev => [...prev, bubble]);
  };
  
  // 根据情绪获取颜色
  const getEmotionColor = (emotion: string): string => {
    const emotionMap: Record<string, string> = {
      '开心': '#4ade80',
      '悲伤': '#60a5fa',
      '愤怒': '#f87171',
      '焦虑': '#fbbf24',
      '困惑': '#a78bfa',
      '疲惫': '#94a3b8'
    };
    return emotionMap[emotion] || '#94a3b8';
  };
  
  // 处理情绪标签选择
  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tagId)) {
        return prev.filter(id => id !== tagId);
      } else {
        return [...prev, tagId];
      }
    });
  };
  
  // 处理回应模式切换
  const handleModeChange = (mode: ResponseMode) => {
    setResponseMode(mode);
  };
  
  // 处理无声陪伴模式切换
  const handleSilentModeToggle = () => {
    setIsSilentMode(prev => !prev);
  };
  
  // 处理试运营模式切换
  const handleTrialModeToggle = () => {
    setIsTrialMode(prev => !prev);
  };
  
  // 处理深色模式切换
  const handleDarkModeToggle = () => {
    setDarkMode(prev => !prev);
  };
  
  // 更新情绪气泡
  useEffect(() => {
    const updateBubbles = () => {
      setEmotionBubbles(prev => {
        return prev
          .map(bubble => {
            // 更新位置
            const newPosition = {
              x: bubble.position.x + bubble.velocity.x,
              y: bubble.position.y + bubble.velocity.y
            };
            
            // 更新速度（添加重力）
            const newVelocity = {
              x: bubble.velocity.x * 0.99,
              y: bubble.velocity.y + 0.1
            };
            
            // 更新透明度
            const newOpacity = bubble.opacity - 0.005;
            
            return {
              ...bubble,
              position: newPosition,
              velocity: newVelocity,
              opacity: newOpacity
            };
          })
          .filter(bubble => bubble.opacity > 0);
      });
    };
    
    const interval = setInterval(updateBubbles, 30);
    return () => clearInterval(interval);
  }, []);
  
  // 渲染情绪气泡
  const renderEmotionBubbles = () => {
    return emotionBubbles.map(bubble => (
      <div
        key={bubble.id}
        className="absolute rounded-full flex items-center justify-center text-white text-xs font-medium"
        style={{
          left: `${bubble.position.x}px`,
          top: `${bubble.position.y}px`,
          width: `${bubble.size}px`,
          height: `${bubble.size}px`,
          backgroundColor: bubble.color,
          opacity: bubble.opacity,
          transform: `translate(-50%, -50%)`,
          transition: 'all 0.3s ease'
        }}
      >
        {bubble.text}
      </div>
    ));
  };
  
  // 获取当前模式的图标
  const getModeIcon = () => {
    switch (responseMode) {
      case 'empathy':
        return <FiHeart className="w-5 h-5" />;
      case 'action':
        return <FiActivity className="w-5 h-5" />;
      case 'perspective':
        return <FiRefreshCw className="w-5 h-5" />;
      default:
        return <FiHeart className="w-5 h-5" />;
    }
  };
  
  // 获取当前模式的描述
  const getModeDescription = () => {
    switch (responseMode) {
      case 'empathy':
        return '共情倾听';
      case 'action':
        return '微小行动';
      case 'perspective':
        return '视角转换';
      default:
        return '共情倾听';
    }
  };
  
  return (
    <div 
      ref={containerRef}
      className={`min-h-screen w-full flex flex-col items-center justify-center p-4 transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* 情绪气泡 */}
      {renderEmotionBubbles()}
      
      {/* 顶部控制栏 */}
      <div className="absolute top-4 right-4 flex space-x-2">
        <button
          onClick={handleDarkModeToggle}
          className={`p-2 rounded-full ${darkMode ? 'bg-gray-800 text-yellow-400' : 'bg-gray-200 text-gray-700'}`}
          aria-label="切换深色模式"
        >
          {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
        </button>
        <button
          onClick={handleSilentModeToggle}
          className={`p-2 rounded-full ${isSilentMode ? 'bg-gray-800 text-blue-400' : 'bg-gray-200 text-gray-700'}`}
          aria-label="切换无声陪伴模式"
        >
          {isSilentMode ? <FiPauseCircle className="w-5 h-5" /> : <FiPlayCircle className="w-5 h-5" />}
        </button>
        <button
          onClick={handleTrialModeToggle}
          className={`p-2 rounded-full ${isTrialMode ? 'bg-gray-800 text-green-400' : 'bg-gray-200 text-gray-700'}`}
          aria-label="切换试运营模式"
        >
          {isTrialMode ? <FiCheck className="w-5 h-5" /> : <FiX className="w-5 h-5" />}
        </button>
      </div>
      
      {/* 主容器 */}
      <div className={`w-full max-w-md mx-auto p-6 rounded-2xl shadow-lg ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h1 className="text-2xl font-bold mb-6 text-center">情绪输入</h1>
        
        {/* 试运营模式提示 */}
        {isTrialMode && (
          <div className="mb-4 p-3 rounded-lg bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 text-sm">
            试运营模式：部分功能可能有限制
          </div>
        )}
        
        {/* 情绪标签选择 */}
        <div className="mb-6">
          <h2 className="text-sm font-medium mb-2">选择情绪标签（可选）</h2>
          <div className="flex flex-wrap gap-2">
            {emotionTags.map(tag => (
              <button
                key={tag.id}
                onClick={() => handleTagToggle(tag.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${selectedTags.includes(tag.id) ? 'text-white' : 'text-gray-700 dark:text-gray-300'} ${selectedTags.includes(tag.id) ? `bg-[${tag.color}]` : 'bg-gray-100 dark:bg-gray-700'}`}
                style={selectedTags.includes(tag.id) ? { backgroundColor: tag.color } : {}}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
        
        {/* 输入区域 */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="请输入你的情绪..."
              className={`w-full p-4 pr-12 rounded-lg border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-300 bg-white'} focus:outline-none focus:ring-2 focus:ring-primary resize-none`}
              rows={4}
            />
            <div className="absolute right-2 bottom-2 flex space-x-2">
              <button
                type="button"
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`p-2 rounded-full ${isRecording ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}
                aria-label={isRecording ? "停止录音" : "开始录音"}
              >
                <FiMic className="w-5 h-5" />
              </button>
              <button
                type="submit"
                disabled={!message.trim() || isLoading}
                className={`p-2 rounded-full ${message.trim() && !isLoading ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500'}`}
                aria-label="发送"
              >
                <FiSend className="w-5 h-5" />
              </button>
            </div>
          </div>
        </form>
        
        {/* 语音输入提示 */}
        {isRecording && (
          <div className="mb-6 p-3 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-sm">
            正在录音...
          </div>
        )}
        
        {/* 回应模式选择 */}
        <div className="mb-6">
          <h2 className="text-sm font-medium mb-2">选择回应模式</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => handleModeChange('empathy')}
              className={`flex-1 p-2 rounded-lg flex items-center justify-center space-x-1 ${responseMode === 'empathy' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700'}`}
            >
              <FiHeart className="w-4 h-4" />
              <span className="text-xs">共情倾听</span>
            </button>
            <button
              onClick={() => handleModeChange('action')}
              className={`flex-1 p-2 rounded-lg flex items-center justify-center space-x-1 ${responseMode === 'action' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700'}`}
            >
              <FiActivity className="w-4 h-4" />
              <span className="text-xs">微小行动</span>
            </button>
            <button
              onClick={() => handleModeChange('perspective')}
              className={`flex-1 p-2 rounded-lg flex items-center justify-center space-x-1 ${responseMode === 'perspective' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700'}`}
            >
              <FiRefreshCw className="w-4 h-4" />
              <span className="text-xs">视角转换</span>
            </button>
          </div>
        </div>
        
        {/* 分析结果 */}
        {analysisResult && (
          <div className={`mb-6 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="flex items-center mb-2">
              {getModeIcon()}
              <span className="ml-2 font-medium">{getModeDescription()}</span>
            </div>
            <p className="text-sm">{analysisResult.empathy}</p>
          </div>
        )}
        
        {/* 无声陪伴模式提示 */}
        {isSilentMode && (
          <div className="p-3 rounded-lg bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-sm text-center">
            无声陪伴模式已开启，我们会默默陪伴你
          </div>
        )}
      </div>
      
      {/* 底部信息 */}
      <div className="mt-6 text-xs text-gray-500 dark:text-gray-400 text-center">
        © 2026 情绪输入应用 | 试运营版本
      </div>
    </div>
  );
}

export default App;
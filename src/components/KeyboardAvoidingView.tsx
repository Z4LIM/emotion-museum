import React, { useState, useEffect, useRef } from 'react';

interface KeyboardAvoidingViewProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const KeyboardAvoidingView: React.FC<KeyboardAvoidingViewProps> = ({ children, style }) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.clientHeight;
      const heightDifference = windowHeight - documentHeight;

      if (heightDifference > 100) {
        // 键盘弹出
        setKeyboardHeight(heightDifference);
      } else {
        // 键盘收起
        setKeyboardHeight(0);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div 
      ref={contentRef}
      style={{
        ...style,
        paddingBottom: keyboardHeight,
        transition: 'padding-bottom 0.3s ease'
      }}
    >
      {children}
    </div>
  );
};

export default KeyboardAvoidingView;
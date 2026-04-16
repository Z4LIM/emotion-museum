import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';

interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
}

const BadgeTest: React.FC = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  // 模拟测试问题
  const questions: Question[] = [
    {
      id: '1',
      text: '以下哪种情绪属于积极情绪？',
      options: ['焦虑', '快乐', '悲伤', '愤怒'],
      correctAnswer: '快乐',
    },
    {
      id: '2',
      text: '情绪邮票的作用是什么？',
      options: ['记录情绪时刻', '兑换奖品', '提高等级', '解锁成就'],
      correctAnswer: '记录情绪时刻',
    },
    {
      id: '3',
      text: '如何获得共鸣达人徽章？',
      options: ['发送5次共鸣', '收藏10个情绪邮票', '连续7天记录情绪', '完成第一次情绪记录'],
      correctAnswer: '发送5次共鸣',
    },
  ];

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer) {
      if (selectedAnswer === questions[currentQuestionIndex].correctAnswer) {
        setScore(prevScore => prevScore + 1);
      }

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prevIndex => prevIndex + 1);
        setSelectedAnswer(null);
      } else {
        setShowResult(true);
      }
    }
  };

  const handleRestartTest = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
  };

  if (showResult) {
    return (
      <View style={styles.container}>
        <Text style={styles.resultTitle}>测试结果</Text>
        <Text style={styles.scoreText}>你的得分：{score} / {questions.length}</Text>
        <Text style={styles.feedbackText}>
          {score === questions.length 
            ? '太棒了！你对情绪博物馆非常了解！' 
            : score >= questions.length / 2 
            ? '不错！继续努力了解情绪博物馆的更多功能。' 
            : '加油！多使用情绪博物馆的功能，你会更了解它。'
          }
        </Text>
        <TouchableOpacity 
          style={styles.restartBtn}
          onPress={handleRestartTest}
        >
          <Text style={styles.restartBtnText}>重新测试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.questionContainer}>
        <Text style={styles.questionNumber}>问题 {currentQuestionIndex + 1} / {questions.length}</Text>
        <Text style={styles.questionText}>{currentQuestion.text}</Text>
        
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionBtn,
                selectedAnswer === option && styles.selectedOptionBtn,
              ]}
              onPress={() => handleAnswerSelect(option)}
            >
              <Text 
                style={[
                  styles.optionText,
                  selectedAnswer === option && styles.selectedOptionText,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <TouchableOpacity 
          style={[
            styles.submitBtn,
            !selectedAnswer && styles.disabledSubmitBtn
          ]}
          onPress={handleSubmitAnswer}
          disabled={!selectedAnswer}
        >
          <Text style={styles.submitBtnText}>
            {currentQuestionIndex < questions.length - 1 ? '下一题' : '提交'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  questionContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionBtn: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedOptionBtn: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  selectedOptionText: {
    color: '#1976d2',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledSubmitBtn: {
    backgroundColor: '#e9ecef',
  },
  submitBtnText: {
    color: 'white',
    fontWeight: '600',
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  scoreText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  feedbackText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  restartBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  restartBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default BadgeTest;

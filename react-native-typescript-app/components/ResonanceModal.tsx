import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Modal, KeyboardAvoidingView, Platform } from 'react-native';

interface EmotionExhibit {
  id: string;
  content: string;
  emotionTags: string[];
  intensity: number;
  aiResponse: string;
  createdAt: string;
  isPublic: boolean;
  resonanceCount: number;
  image: string;
}

interface ResonanceModalProps {
  exhibit: EmotionExhibit;
  onClose: () => void;
  onResonanceSent: () => void;
}

const ResonanceModal: React.FC<ResonanceModalProps> = ({ exhibit, onClose, onResonanceSent }) => {
  const [resonanceMessage, setResonanceMessage] = useState('');

  const handleSendResonance = () => {
    // 模拟发送共鸣
    if (resonanceMessage.trim()) {
      console.log('发送共鸣:', resonanceMessage);
      onResonanceSent();
    }
  };

  return (
    <Modal
      visible={true}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>发送共鸣</Text>
            
            <Text style={styles.exhibitContent}>{exhibit.content}</Text>
            
            <View style={styles.tagsContainer}>
              {exhibit.emotionTags.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
            
            <TextInput
              style={styles.textInput}
              placeholder="分享你的共鸣..."
              multiline
              value={resonanceMessage}
              onChangeText={setResonanceMessage}
            />
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.sendButton]}
                onPress={handleSendResonance}
              >
                <Text style={styles.sendButtonText}>发送共鸣</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardAvoid: {
    width: '100%',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  exhibitContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e9ecef',
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: '#007bff',
    marginLeft: 8,
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: '600',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default ResonanceModal;

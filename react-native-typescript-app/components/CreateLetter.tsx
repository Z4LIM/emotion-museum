import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Home: undefined;
  LetterList: undefined;
  CreateLetter: undefined;
  LetterDetail: { id: string };
};

type CreateLetterNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CreateLetter'>;

const CreateLetter: React.FC = () => {
  const navigation = useNavigation<CreateLetterNavigationProp>();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-31');
  const [isPublic, setIsPublic] = useState(false);

  const handleSubmit = () => {
    // 模拟创建信笺
    console.log('创建信笺:', { title, content, scheduledDate, isPublic });
    navigation.navigate('LetterList');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.formContainer}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>标题</Text>
            <TextInput
              style={styles.input}
              placeholder="输入信笺标题"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>内容</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="输入信笺内容"
              multiline
              value={content}
              onChangeText={setContent}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>计划发送日期</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={scheduledDate}
              onChangeText={setScheduledDate}
            />
          </View>

          <View style={styles.formGroup}>
            <View style={styles.switchContainer}>
              <Text style={styles.label}>公开信笺</Text>
              <Switch
                value={isPublic}
                onValueChange={setIsPublic}
                trackColor={{ false: '#e9ecef', true: '#007bff' }}
                thumbColor="#ffffff"
              />
            </View>
          </View>

          <TouchableOpacity 
            style={styles.submitBtn}
            onPress={handleSubmit}
          >
            <Text style={styles.submitBtnText}>创建信笺</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  textArea: {
    minHeight: 150,
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  submitBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default CreateLetter;

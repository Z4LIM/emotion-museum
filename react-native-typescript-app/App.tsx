import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Home from './components/Home';
import LetterList from './components/LetterList';
import CreateLetter from './components/CreateLetter';
import LetterDetail from './components/LetterDetail';
import NFTGalleryScreen from './src/screens/NFTGalleryScreen';
import NFTDetailScreen from './src/screens/NFTDetailScreen';

const Stack = createNativeStackNavigator();

interface User {
  id: string;
  name: string;
  email: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  // 检查本地存储中的用户信息
  useEffect(() => {
    // 模拟自动登录为测试用户
    const mockUser: User = {
      id: '1',
      name: '测试用户',
      email: 'test@example.com'
    };
    setUser(mockUser);
  }, []);

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    // 模拟登录/注册界面
    return (
      <View style={styles.container}>
        <Text style={styles.loginText}>登录/注册界面</Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => {
            const mockUser: User = {
              id: '1',
              name: '测试用户',
              email: 'test@example.com'
            };
            setUser(mockUser);
          }}
        >
          <Text style={styles.loginButtonText}>模拟登录</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#f8f9fa',
          },
          headerTintColor: '#333',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={Home} 
          options={{
            title: '情绪博物馆',
            headerRight: () => (
              <View style={styles.headerRight}>
                <Text style={styles.welcomeText}>欢迎，{user.name}</Text>
                <TouchableOpacity 
                  style={styles.logoutButton}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutButtonText}>退出</Text>
                </TouchableOpacity>
              </View>
            ),
          }}
        />
        <Stack.Screen 
          name="LetterList" 
          component={LetterList} 
          options={{ title: '时光信笺' }} 
        />
        <Stack.Screen 
          name="CreateLetter" 
          component={CreateLetter} 
          options={{ title: '创建信笺' }} 
        />
        <Stack.Screen 
          name="LetterDetail" 
          component={LetterDetail} 
          options={{ title: '信笺详情' }} 
        />
        <Stack.Screen 
          name="NFTGallery" 
          component={NFTGalleryScreen} 
          options={{ title: 'NFT画廊' }} 
        />
        <Stack.Screen 
          name="NFTDetail" 
          component={NFTDetailScreen} 
          options={{ title: 'NFT详情' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  loginButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  welcomeText: {
    marginRight: 16,
    fontSize: 14,
    color: '#666',
  },
  logoutButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
  },
  logoutButtonText: {
    fontSize: 14,
    color: '#333',
  },
});

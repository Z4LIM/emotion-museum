import CryptoJS from 'crypto-js';

// 加密密钥，实际应用中应该从环境变量中获取
const SECRET_KEY = 'your_secure_secret_key_here';

/**
 * 加密数据并存储到 localStorage
 * @param key 存储键名
 * @param data 要存储的数据
 */
export const setSecureItem = (key: string, data: any): void => {
  try {
    const jsonData = JSON.stringify(data);
    const encryptedData = CryptoJS.AES.encrypt(jsonData, SECRET_KEY).toString();
    localStorage.setItem(key, encryptedData);
  } catch (error) {
    console.error('Error storing secure data:', error);
  }
};

/**
 * 从 localStorage 获取并解密数据
 * @param key 存储键名
 * @returns 解密后的数据，如果不存在或解密失败则返回 null
 */
export const getSecureItem = (key: string): any => {
  try {
    const encryptedData = localStorage.getItem(key);
    if (!encryptedData) return null;
    
    const decryptedData = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY).toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedData);
  } catch (error) {
    console.error('Error retrieving secure data:', error);
    return null;
  }
};

/**
 * 从 localStorage 删除数据
 * @param key 存储键名
 */
export const removeSecureItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing secure data:', error);
  }
};

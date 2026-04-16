// IndexedDB存储工具
class IndexedDBStorage {
  private dbName: string;
  private dbVersion: number;
  private db: IDBDatabase | null = null;

  constructor(dbName: string = 'emotion-museum', dbVersion: number = 1) {
    this.dbName = dbName;
    this.dbVersion = dbVersion;
    this.initDB();
  }

  // 初始化数据库
  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        resolve(this.db);
        return;
      }

      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // 创建徽章存储
        if (!db.objectStoreNames.contains('badges')) {
          db.createObjectStore('badges', { keyPath: 'userId' });
        }

        // 创建缓存存储
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        reject(new Error('IndexedDB初始化失败'));
      };
    });
  }

  // 存储数据
  async setItem(key: string, value: any): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('cache', 'readwrite');
      const store = transaction.objectStore('cache');
      const request = store.put({
        key,
        value,
        timestamp: Date.now()
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('存储数据失败'));
    });
  }

  // 获取数据
  async getItem(key: string): Promise<any> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('cache', 'readonly');
      const store = transaction.objectStore('cache');
      const request = store.get(key);

      request.onsuccess = () => {
        if (request.result) {
          // 检查数据是否过期（7天）
          const sevenDays = 7 * 24 * 60 * 60 * 1000;
          if (Date.now() - request.result.timestamp < sevenDays) {
            resolve(request.result.value);
          } else {
            // 数据过期，删除并返回null
            this.removeItem(key);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      };

      request.onerror = () => reject(new Error('获取数据失败'));
    });
  }

  // 删除数据
  async removeItem(key: string): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('cache', 'readwrite');
      const store = transaction.objectStore('cache');
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('删除数据失败'));
    });
  }

  // 清除所有数据
  async clear(): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('cache', 'readwrite');
      const store = transaction.objectStore('cache');
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('清除数据失败'));
    });
  }

  // 存储用户徽章
  async storeUserBadges(userId: string, badges: any): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('badges', 'readwrite');
      const store = transaction.objectStore('badges');
      const request = store.put({
        userId,
        badges,
        timestamp: Date.now()
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('存储徽章失败'));
    });
  }

  // 获取用户徽章
  async getUserBadges(userId: string): Promise<any> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('badges', 'readonly');
      const store = transaction.objectStore('badges');
      const request = store.get(userId);

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result.badges);
        } else {
          resolve(null);
        }
      };

      request.onerror = () => reject(new Error('获取徽章失败'));
    });
  }

  // 清理过期数据
  async cleanupExpiredData(): Promise<void> {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('cache', 'readwrite');
      const store = transaction.objectStore('cache');
      const request = store.openCursor();

      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      const now = Date.now();

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          if (now - cursor.value.timestamp > sevenDays) {
            cursor.delete();
          }
          cursor.continue();
        } else {
          resolve();
        }
      };

      request.onerror = () => reject(new Error('清理过期数据失败'));
    });
  }
}

export default new IndexedDBStorage();

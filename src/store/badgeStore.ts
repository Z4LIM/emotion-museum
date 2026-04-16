import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import badgeService from '../services/badgeService';
import { Badge, UserBadge, BadgeEvent } from '../data/badges';

interface BadgeState {
  userBadges: UserBadge[];
  loading: boolean;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSync: Date | null;
  
  // 操作方法
  fetchUserBadges: (userId: string) => Promise<void>;
  processBadgeEvent: (event: BadgeEvent) => Promise<void>;
  getBadgeById: (badgeId: string) => Badge | undefined;
  getUserBadgeProgress: (badgeId: string) => UserBadge | undefined;
  getBadgeProgressAsync: (userId: string, badgeId: string) => Promise<UserBadge | null>;
  syncWithBackend: (userId: string) => Promise<void>;
  resolveConflicts: (localBadges: UserBadge[], backendBadges: any[]) => Promise<UserBadge[]>;
  clearCache: () => void;
}

export const useBadgeStore = create<BadgeState>()(
  persist(
    (set, get) => ({
      userBadges: [],
      loading: false,
      error: null,
      syncStatus: 'idle',
      lastSync: null,

      fetchUserBadges: async (userId: string) => {
        set({ loading: true, error: null });
        try {
          // 先从本地获取
          const localBadges = await badgeService.getUserBadges(userId);
          set({ userBadges: localBadges });
          
          // 然后同步后端数据
          await get().syncWithBackend(userId);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : '获取徽章失败' });
        } finally {
          set({ loading: false });
        }
      },

      processBadgeEvent: async (event: BadgeEvent) => {
        set({ loading: true, error: null });
        try {
          // 处理徽章事件
          const updatedBadges = await badgeService.processBadgeEvent(event);
          set({ userBadges: updatedBadges });
          
          // 同步到后端
          await get().syncWithBackend(event.userId);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : '处理徽章事件失败' });
        } finally {
          set({ loading: false });
        }
      },

      getBadgeById: (badgeId: string) => {
        return badgeService.getBadgeById(badgeId);
      },

      getUserBadgeProgress: (badgeId: string) => {
        const { userBadges } = get();
        return userBadges.find(badge => badge.badgeId === badgeId);
      },

      // 异步版本的获取徽章进度
      getBadgeProgressAsync: async (userId: string, badgeId: string) => {
        try {
          return await badgeService.getUserBadgeProgress(userId, badgeId);
        } catch (error) {
          console.error('获取徽章进度失败:', error);
          return null;
        }
      },

      syncWithBackend: async (userId: string) => {
        set({ syncStatus: 'syncing', error: null });
        try {
          // 1. 从后端获取最新的徽章数据
          const response = await fetch(`/api/badges/${userId}`);
          if (!response.ok) {
            throw new Error('获取后端徽章数据失败');
          }
          const backendBadges = await response.json();
          
          // 2. 获取本地徽章数据
          const localBadges = await badgeService.getUserBadges(userId);
          
          // 3. 解决数据冲突，合并数据
          const mergedBadges = await get().resolveConflicts(localBadges, backendBadges);
          
          // 4. 将合并后的数据保存到本地
          await badgeService.storeUserBadges(userId, mergedBadges);
          
          // 5. 将合并后的数据同步到后端
          const syncResponse = await fetch('/api/badges/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              userId,
              badges: mergedBadges
            })
          });
          
          if (!syncResponse.ok) {
            throw new Error('同步到后端失败');
          }
          
          const syncResult = await syncResponse.json();
          
          // 6. 更新状态
          set({
            userBadges: syncResult.badges,
            syncStatus: 'synced',
            lastSync: new Date()
          });
          
          console.log('徽章数据同步成功');
        } catch (error) {
          console.error('同步后端失败:', error);
          set({
            syncStatus: 'error',
            error: error instanceof Error ? error.message : '同步失败'
          });
        }
      },

      // 解决数据冲突
      resolveConflicts: async (localBadges: UserBadge[], backendBadges: any[]): Promise<UserBadge[]> => {
        const mergedBadges: UserBadge[] = [];
        const backendBadgeMap = new Map(backendBadges.map(badge => [badge.badgeId, badge]));
        
        for (const localBadge of localBadges) {
          const backendBadge = backendBadgeMap.get(localBadge.badgeId);
          
          if (backendBadge) {
            // 比较版本号或最后更新时间
            const localVersion = localBadge.version || 0;
            const backendVersion = backendBadge.version || 0;
            
            if (localVersion > backendVersion) {
              // 本地版本更新，使用本地数据
              mergedBadges.push({
                ...localBadge,
                version: localVersion
              });
            } else if (backendVersion > localVersion) {
              // 后端版本更新，使用后端数据
              mergedBadges.push({
                badgeId: backendBadge.badgeId,
                currentLevel: backendBadge.currentLevel,
                progress: backendBadge.progress,
                isUnlocked: backendBadge.isUnlocked,
                unlockedAt: backendBadge.unlockedAt ? new Date(backendBadge.unlockedAt) : undefined,
                version: backendBadge.version
              });
            } else {
              // 版本号相同，使用本地数据
              mergedBadges.push(localBadge);
            }
            
            // 从后端徽章映射中移除已处理的徽章
            backendBadgeMap.delete(localBadge.badgeId);
          } else {
            // 本地有但后端没有的徽章，添加到合并结果
            mergedBadges.push({
              ...localBadge,
              version: localBadge.version || 1
            });
          }
        }
        
        // 处理后端有但本地没有的徽章
        for (const [badgeId, backendBadge] of backendBadgeMap) {
          mergedBadges.push({
            badgeId: backendBadge.badgeId,
            currentLevel: backendBadge.currentLevel,
            progress: backendBadge.progress,
            isUnlocked: backendBadge.isUnlocked,
            unlockedAt: backendBadge.unlockedAt ? new Date(backendBadge.unlockedAt) : undefined,
            version: backendBadge.version
          });
        }
        
        return mergedBadges;
      },

      clearCache: () => {
        // 清除本地存储的徽章数据
        const userId = localStorage.getItem('userId');
        if (userId) {
          localStorage.removeItem(`user_badges_${userId}`);
        }
        set({ userBadges: [] });
      }
    }),
    {
      name: 'badge-storage',
      storage: createJSONStorage(() => localStorage),
      // 添加缓存过期机制
      partialize: (state) => ({
        userBadges: state.userBadges,
        lastUpdated: Date.now()
      }),
      onRehydrateStorage: (state) => {
        return (persistedState, error) => {
          if (error) {
            console.error('恢复徽章数据失败:', error);
          } else if (persistedState) {
            // 检查缓存是否过期（7天）
            const lastUpdated = persistedState.lastUpdated as number;
            const now = Date.now();
            const sevenDays = 7 * 24 * 60 * 60 * 1000;
            
            if (lastUpdated && now - lastUpdated > sevenDays) {
              console.log('徽章缓存已过期，清除缓存');
              // 清除过期缓存
              state?.clearCache();
            }
          }
        };
      }
    }
  )
);

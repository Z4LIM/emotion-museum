import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署基础路径 - 根据实际仓库名修改
  base: process.env.GITHUB_PAGES ? '/emotion-museum/' : '/',
  server: {
    port: 3000
  },
  build: {
    // 启用代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          utilities: ['axios', 'web3'],
        },
      },
    },
    // 启用压缩
    minify: 'terser',
    // 生成源映射
    sourcemap: false,
    // 优化构建大小
    chunkSizeWarningLimit: 1000,
  },
  // 优化静态资源
  assetsInclude: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif'],
  // 启用预加载
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'axios'],
  },
})
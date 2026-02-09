import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
      open: true, // 构建完成后自动打开浏览器
      filename: 'stats.html', // 生成的分析文件名称
      gzipSize: true, // 显示 gzip 后的体积
      brotliSize: true, // 显示 brotli 后的体积
    }),
  ],
  build: {
    minify: 'terser', // 使用 terser 进行深度压缩
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除 console
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        // 将公共库（node_modules）单独打包到 vendor chunk 中
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // 返回 'vendor' 字符串，Rollup 会自动处理 [name]-[hash].js
            return 'vendor';
          }
        },
        // 显式指定 chunk 文件名格式，确保包含 [name] 和 [hash]
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      }
    }
  }
})

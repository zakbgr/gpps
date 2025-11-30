import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  // إضافة إعدادات CSS لإصلاح تحذيرات Sass
  css: {
    preprocessorOptions: {
      scss: {
        // استخدام API الحديث لـ Sass
        api: 'modern',
        // تعطيل التحذيرات المؤقتاً
        silenceDeprecations: [
          'legacy-js-api', 
          'import', 
          'global-builtin', 
          'color-functions'
        ],
        // إضافة متغيرات عالمية
        additionalData: `
          @use "@/assets/styles/variables" as *;
          @use "@/assets/styles/mixins" as *;
        `
      }
    }
  }
})
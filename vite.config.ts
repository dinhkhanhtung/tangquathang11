import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, (process as any).cwd(), '');

  return {
    plugins: [react()],
    define: {
      // Polyfill global cho các thư viện cũ
      global: 'window',
      
      // Định nghĩa cụ thể từng biến môi trường để code có thể truy cập process.env.KEY trực tiếp
      'process.env.NOTION_TOKEN': JSON.stringify(env.NOTION_TOKEN),
      'process.env.NOTION_DATABASE_ID': JSON.stringify(env.NOTION_DATABASE_ID),
      'process.env.API_KEY': JSON.stringify(env.API_KEY || process.env.API_KEY),

      // Định nghĩa process.env thành object chứa các keys để hỗ trợ truy cập động process.env[key]
      'process.env': JSON.stringify({
        NOTION_TOKEN: env.NOTION_TOKEN,
        NOTION_DATABASE_ID: env.NOTION_DATABASE_ID,
        API_KEY: env.API_KEY || process.env.API_KEY,
      }),
    },
    build: {
      outDir: 'dist',
    },
    server: {
      port: 3000,
    }
  };
});
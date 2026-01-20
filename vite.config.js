import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

// 自定义文件系统编辑器中间件
const fileSystemEditorPlugin = () => {
  return {
    name: 'vite-plugin-fs-editor',
    configureServer(server) {
      server.middlewares.use('/api/fs/update-block', async (req, res, next) => {
        if (req.method !== 'POST') return next();

        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const { filePath, key, content } = JSON.parse(body);
            const fullPath = path.resolve(__dirname, filePath);

            if (!fs.existsSync(fullPath)) {
              throw new Error('File not found');
            }

            let fileContent = fs.readFileSync(fullPath, 'utf-8');
            const startMarker = `// [REGION_START:${key}]`;
            const endMarker = `// [REGION_END:${key}]`;

            const startIndex = fileContent.indexOf(startMarker);
            const endIndex = fileContent.indexOf(endMarker);

            if (startIndex === -1 || endIndex === -1) {
              throw new Error(`Marker [${key}] not found in ${filePath}`);
            }

            // 转义特殊字符，确保生成的 JS 字符串合法且内容原样保留
            const escapedContent = content
              .replace(/\\/g, '\\\\')   // 转义反斜杠
              .replace(/`/g, '\\`')     // 转义反引号
              .replace(/\${/g, '\\${'); // 转义模板插值

            // 构造新的代码块
            const newBlock = `${startMarker}\nconst ${key} = \`${escapedContent}\`;\n${endMarker}`;

            // 替换文件内容
            // 注意：我们要保留 endMarker 及其长度
            const newFileContent =
              fileContent.substring(0, startIndex) +
              newBlock +
              fileContent.substring(endIndex + endMarker.length);

            fs.writeFileSync(fullPath, newFileContent);

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (err) {
            console.error('FS Update Error:', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message }));
          }
        });
      });
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fileSystemEditorPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

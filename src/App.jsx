import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/Layout';
import { TheaterMode, CoordinationMode, ScreenwriterMode, DirectorMode } from './pages';

/**
 * My Story 应用主入口
 * 四大模式：剧场 / 调度 / 编剧 / 导演
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {/* 默认重定向到剧场模式 */}
          <Route index element={<Navigate to="/theater" replace />} />

          {/* 四大模式路由 */}
          <Route path="theater" element={<TheaterMode />} />
          <Route path="coordination" element={<CoordinationMode />} />
          <Route path="screenwriter" element={<ScreenwriterMode />} />
          <Route path="director" element={<DirectorMode />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

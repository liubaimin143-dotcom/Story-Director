import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

/**
 * 全局导航栏组件
 * 四大模式：剧场 / 调度 / 编剧 / 导演
 */
export default function Navbar() {
  const [showSettings, setShowSettings] = useState(false);
  const [apiConfig, setApiConfig] = useState({
    type: 'openai',
    url: '',
    key: '',
  });

  // Init from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('apiConfig');
    if (saved) {
      try {
        setApiConfig({ ...apiConfig, ...JSON.parse(saved) });
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    }
  }, []);

  const handleSaveSettings = () => {
    localStorage.setItem('apiConfig', JSON.stringify(apiConfig));
    setShowSettings(false);
  };

  return (
    <>
      <nav className="navbar">
        {/* 品牌标识 */}
        <div className="navbar-brand">
          <h1 className="brand-title">My Story</h1>
        </div>

        {/* 视图模式切换器 */}
        <div className="navbar-modes">
          <NavLink
            to="/theater"
            className={({ isActive }) => `mode-btn ${isActive ? 'active' : ''}`}
          >
            <span className="mode-icon">🎭</span>
            <span className="mode-label">剧场模式</span>
          </NavLink>

          <NavLink
            to="/coordination"
            className={({ isActive }) => `mode-btn ${isActive ? 'active' : ''}`}
          >
            <span className="mode-icon">🗺️</span>
            <span className="mode-label">调度模式</span>
          </NavLink>

          <NavLink
            to="/screenwriter"
            className={({ isActive }) => `mode-btn ${isActive ? 'active' : ''}`}
          >
            <span className="mode-icon">✍️</span>
            <span className="mode-label">编剧模式</span>
          </NavLink>

          <NavLink
            to="/director"
            className={({ isActive }) => `mode-btn ${isActive ? 'active' : ''}`}
          >
            <span className="mode-icon">🎬</span>
            <span className="mode-label">导演模式</span>
          </NavLink>
        </div>

        {/* 右侧设置按钮 */}
        <div className="navbar-actions">
          <button
            className="settings-btn"
            onClick={() => setShowSettings(true)}
            title="API 设置"
          >
            <span className="settings-icon">⚙️</span>
            <span className="settings-label">设置</span>
          </button>
        </div>
      </nav>

      {/* 设置弹窗 */}
      {showSettings && (
        <div className="settings-overlay" onClick={() => setShowSettings(false)}>
          <div className="settings-modal" onClick={e => e.stopPropagation()}>
            <div className="settings-header">
              <h2 className="settings-title">API 配置</h2>
              <button
                className="settings-close"
                onClick={() => setShowSettings(false)}
              >
                ✕
              </button>
            </div>

            <div className="settings-body">
              <div className="form-group">
                <label className="form-label">API Base URL</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://api.openai.com/v1"
                  value={apiConfig.url}
                  onChange={e => setApiConfig({ ...apiConfig, url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">API Key</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="sk-..."
                  value={apiConfig.key}
                  onChange={e => setApiConfig({ ...apiConfig, key: e.target.value })}
                />
              </div>
            </div>

            <div className="settings-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowSettings(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveSettings}
              >
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

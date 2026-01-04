/**
 * 预设 API 服务
 * 与后端预设服务器通信
 */

const API_BASE = 'http://localhost:3001/api';

/**
 * 获取所有预设文件夹及其内容
 */
export async function fetchAllPresets() {
    const response = await fetch(`${API_BASE}/presets`);
    if (!response.ok) {
        throw new Error('Failed to fetch presets');
    }
    return response.json();
}

/**
 * 刷新预设（重新扫描文件夹）
 */
export async function refreshPresets() {
    const response = await fetch(`${API_BASE}/presets/refresh`, {
        method: 'POST',
    });
    if (!response.ok) {
        throw new Error('Failed to refresh presets');
    }
    return response.json();
}

/**
 * 获取单个预设详情
 */
export async function fetchPresetDetail(folderId, filename) {
    const response = await fetch(`${API_BASE}/preset/${folderId}/${encodeURIComponent(filename)}`);
    if (!response.ok) {
        throw new Error('Failed to fetch preset detail');
    }
    return response.json();
}

/**
 * 获取所有正则脚本
 */
export async function fetchRegexScripts() {
    const response = await fetch(`${API_BASE}/regex-scripts`);
    if (!response.ok) {
        throw new Error('Failed to fetch regex scripts');
    }
    return response.json();
}

/**
 * 健康检查
 */
export async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        return response.ok;
    } catch {
        return false;
    }
}

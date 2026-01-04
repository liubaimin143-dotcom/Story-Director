import { useState, useEffect, useCallback } from 'react';
import { fetchAllPresets, refreshPresets, checkHealth } from '../services/presetApi';
import { detectCategory } from '../utils/presetParser';

/**
 * 预设数据 Hook
 * 管理预设文件夹的加载和刷新
 */
export function usePresets() {
    // 预设文件夹列表
    const [folders, setFolders] = useState([]);
    // 加载状态
    const [loading, setLoading] = useState(true);
    // 错误信息
    const [error, setError] = useState(null);
    // 服务器连接状态
    const [connected, setConnected] = useState(false);
    // 上次扫描时间
    const [lastScanned, setLastScanned] = useState(null);

    // 重新计算分类（本地覆盖后端数据）
    const reclassifyFolders = (foldersData) => {
        return foldersData.map(folder => ({
            ...folder,
            presets: folder.presets.map(preset => ({
                ...preset,
                prompts: preset.prompts.map(prompt => ({
                    ...prompt,
                    category: detectCategory(prompt.name, prompt.identifier, prompt.content)
                }))
            }))
        }));
    };

    // 加载预设
    const loadPresets = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchAllPresets();
            if (result.success) {
                // 应用本地分类逻辑覆盖可能的旧后端数据
                const processedData = reclassifyFolders(result.data);
                setFolders(processedData);
                setLastScanned(result.scannedAt);
                setConnected(true);
            } else {
                throw new Error(result.error || 'Unknown error');
            }
        } catch (e) {
            setError(e.message);
            setConnected(false);
        } finally {
            setLoading(false);
        }
    }, []);

    // 刷新预设
    const refresh = useCallback(async () => {
        setLoading(true);
        try {
            const result = await refreshPresets();
            if (result.success) {
                // 应用本地分类逻辑覆盖可能的旧后端数据
                const processedData = reclassifyFolders(result.data);
                setFolders(processedData);
                setLastScanned(result.scannedAt);
                return true;
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
        return false;
    }, []);

    // 检查服务器连接
    const checkConnection = useCallback(async () => {
        const isHealthy = await checkHealth();
        setConnected(isHealthy);
        return isHealthy;
    }, []);

    // 初始化加载
    useEffect(() => {
        loadPresets();
    }, [loadPresets]);

    // 获取所有预设（扁平化）
    const getAllPresets = useCallback(() => {
        return folders.flatMap(folder =>
            folder.presets.map(preset => ({
                ...preset,
                folderId: folder.id,
                folderName: folder.name,
                folderColor: folder.color,
            }))
        );
    }, [folders]);

    // 获取所有模块（扁平化）
    const getAllModules = useCallback(() => {
        return folders.flatMap(folder =>
            folder.presets.flatMap(preset =>
                preset.prompts.map(module => ({
                    ...module,
                    presetName: preset.name,
                    presetFilename: preset.filename,
                    folderId: folder.id,
                    folderName: folder.name,
                    folderColor: folder.color,
                }))
            )
        );
    }, [folders]);

    // 获取所有正则脚本
    const getAllRegexScripts = useCallback(() => {
        return folders.flatMap(folder =>
            (folder.regexScripts || []).map(script => ({
                ...script,
                folderName: folder.name,
                folderColor: folder.color,
            }))
        );
    }, [folders]);

    // 获取所有世界书
    const getAllWorldbooks = useCallback(() => {
        return folders.flatMap(folder =>
            (folder.worldbooks || []).map(wb => ({
                ...wb,
                folderName: folder.name,
                folderColor: folder.color,
            }))
        );
    }, [folders]);

    // 统计信息
    const stats = {
        folderCount: folders.length,
        presetCount: folders.reduce((acc, f) => acc + (f.presets?.length || 0), 0),
        moduleCount: folders.reduce((acc, f) =>
            acc + (f.presets || []).reduce((a, p) => a + (p.prompts?.length || 0), 0), 0),
        regexCount: folders.reduce((acc, f) => acc + (f.regexScripts?.length || 0), 0),
        worldbookCount: folders.reduce((acc, f) => acc + (f.worldbooks?.length || 0), 0),
    };

    return {
        folders,
        loading,
        error,
        connected,
        lastScanned,
        stats,
        loadPresets,
        refresh,
        checkConnection,
        getAllPresets,
        getAllModules,
        getAllRegexScripts,
        getAllWorldbooks,
    };
}

export default usePresets;

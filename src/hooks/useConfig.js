import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'director_mode_config';

/**
 * 配置持久化 Hook
 * 管理导演模式配置的保存和加载
 */
export function useConfig() {
    // 已保存的配置列表
    const [savedConfigs, setSavedConfigs] = useState({});
    // 当前激活的配置名称
    const [activeConfigName, setActiveConfigName] = useState('默认配置');
    // 自动保存定时器 (Use ref to avoid re-renders on timer change)
    const autoSaveTimer = useRef(null);
    // 保存状态
    const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved

    // 初始化：从 localStorage 加载
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const data = JSON.parse(stored);
                setSavedConfigs(data.configs || {});
                setActiveConfigName(data.activeConfig || '默认配置');
            }
        } catch (e) {
            console.error('Failed to load config:', e);
        }
    }, []);

    // 保存到 localStorage
    const saveToStorage = useCallback((configs, activeName) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                configs,
                activeConfig: activeName,
                lastModified: new Date().toISOString(),
            }));
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (e) {
            console.error('Failed to save config:', e);
        }
    }, []);

    // 保存当前配置 (Stable callback)
    const saveConfig = useCallback((name, config) => {
        setSavedConfigs(prev => {
            const newConfigs = {
                ...prev,
                [name]: {
                    ...config,
                    lastModified: new Date().toISOString(),
                },
            };
            // Side effect: save to storage
            saveToStorage(newConfigs, name);
            return newConfigs;
        });
        setActiveConfigName(name);
    }, [saveToStorage]);

    // 加载配置
    const loadConfig = useCallback((name) => {
        if (savedConfigs[name]) {
            setActiveConfigName(name);
            return savedConfigs[name];
        }
        return null;
    }, [savedConfigs]);

    // 删除配置
    const deleteConfig = useCallback((name) => {
        const newConfigs = { ...savedConfigs };
        delete newConfigs[name];
        setSavedConfigs(newConfigs);
        saveToStorage(newConfigs, activeConfigName === name ? '默认配置' : activeConfigName);
    }, [savedConfigs, activeConfigName, saveToStorage]);

    // 自动保存（防抖）
    const autoSave = useCallback((config) => {
        setSaveStatus('saving');
        if (autoSaveTimer.current) {
            clearTimeout(autoSaveTimer.current);
        }
        autoSaveTimer.current = setTimeout(() => {
            saveConfig(activeConfigName, config);
        }, 1000);
    }, [activeConfigName, saveConfig]);

    // 获取配置列表
    const getConfigList = useCallback(() => {
        return Object.keys(savedConfigs).map(name => ({
            name,
            lastModified: savedConfigs[name].lastModified,
        }));
    }, [savedConfigs]);

    // 导出配置为 JSON
    const exportConfig = useCallback((name) => {
        const config = savedConfigs[name];
        if (!config) return null;

        const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${name}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }, [savedConfigs]);

    return {
        savedConfigs,
        activeConfigName,
        saveStatus,
        saveConfig,
        loadConfig,
        deleteConfig,
        autoSave,
        getConfigList,
        exportConfig,
    };
}

export default useConfig;

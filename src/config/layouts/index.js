/**
 * 卡片布局配置中心
 *
 * 导出所有预设布局模板，方便在不同小说项目中选择使用
 */

import { sixColumnLayout } from './sixColumnLayout';
import { fourColumnLayout } from './fourColumnLayout';
import { threeColumnLayout } from './threeColumnLayout';
import { LayoutTypes } from '../../types/cardLayout';

/**
 * 布局配置注册表
 */
export const layoutRegistry = {
  [LayoutTypes.SIX_COLUMN]: sixColumnLayout,
  [LayoutTypes.FOUR_COLUMN]: fourColumnLayout,
  [LayoutTypes.THREE_COLUMN]: threeColumnLayout
};

/**
 * 获取布局配置
 * @param {string} layoutType - 布局类型
 * @returns {Object} 布局配置对象
 */
export function getLayoutConfig(layoutType) {
  const config = layoutRegistry[layoutType];
  if (!config) {
    console.warn(`未找到布局配置: ${layoutType}，使用默认六列布局`);
    return sixColumnLayout;
  }
  return config;
}

/**
 * 获取左右镜像后的布局配置
 * @param {Object} config - 原始布局配置
 * @param {'left'|'right'} side - 位置（左侧或右侧）
 * @returns {Object} 处理后的布局配置
 */
export function getMirroredConfig(config, side) {
  if (!config.mirrorForRightSide || side === 'left') {
    return config;
  }

  // 右侧需要镜像：反转 areas 数组顺序
  return {
    ...config,
    areas: [...config.areas].reverse()
  };
}

export { sixColumnLayout, fourColumnLayout, threeColumnLayout };

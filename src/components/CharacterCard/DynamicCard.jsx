/**
 * 动态网格角色卡片组件
 *
 * 根据布局配置动态渲染角色卡片
 */

import React from 'react';
import { componentMap } from './FieldComponents';
import './DynamicCard.css';

/**
 * 渲染单个组件
 */
function renderComponent(componentConfig, characterData, index) {
  const Component = componentMap[componentConfig.type];

  if (!Component) {
    console.warn(`未知组件类型: ${componentConfig.type}`);
    return null;
  }

  return (
    <Component
      key={index}
      data={characterData}
      {...componentConfig.props}
    />
  );
}

/**
 * 渲染单列
 */
function renderColumn(columnConfig, characterData, columnIndex) {
  const { column, width, flex, align, components } = columnConfig;

  // 计算列样式
  const columnStyle = {
    gridColumn: column,
    textAlign: align || 'left'
  };

  if (width) {
    columnStyle.width = `${width}px`;
  } else if (flex) {
    columnStyle.flex = flex;
  }

  return (
    <div
      key={columnIndex}
      className="dynamic-card-column"
      style={columnStyle}
    >
      {components.map((comp, idx) => renderComponent(comp, characterData, idx))}
    </div>
  );
}

/**
 * 生成 Grid 模板列定义
 */
function generateGridTemplateColumns(areas) {
  return areas.map(area => {
    if (area.width) {
      return `${area.width}px`;
    } else if (area.flex) {
      return `${area.flex}fr`;
    }
    return 'auto';
  }).join(' ');
}

/**
 * 动态卡片组件
 *
 * @param {Object} props
 * @param {Object} props.character - 角色数据
 * @param {Object} props.layoutConfig - 布局配置
 * @param {'left'|'right'} props.side - 卡片位置（左侧或右侧）
 * @param {string} props.className - 自定义样式类
 */
export function DynamicCard({ character, layoutConfig, side = 'left', className, ...props }) {
  if (!character || !layoutConfig) {
    return null;
  }

  const { columns, gap = 12, areas } = layoutConfig;

  // 根据左右位置决定是否镜像
  const finalAreas = layoutConfig.mirrorForRightSide && side === 'right'
    ? [...areas].reverse()
    : areas;

  const gridStyle = {
    gridTemplateColumns: generateGridTemplateColumns(finalAreas),
    gap: `${gap}px`
  };

  return (
    <div
      className={`dynamic-card dynamic-card-${side} ${className || ''}`}
      style={gridStyle}
      data-columns={columns}
      {...props}
    >
      {finalAreas.map((area, index) => renderColumn(area, character, index))}
    </div>
  );
}

export default DynamicCard;

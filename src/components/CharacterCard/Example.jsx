/**
 * 动态网格卡片使用示例
 *
 * 演示如何使用不同布局渲染角色卡片
 */

import React, { useState } from 'react';
import { DynamicCard } from './DynamicCard';
import { getLayoutConfig } from '../../config/layouts';
import { LayoutTypes } from '../../types/cardLayout';
import { getMockCharacters } from '../../data/mockCharacters';
import './Example.css';

export function CharacterCardExample() {
  const [layoutType, setLayoutType] = useState(LayoutTypes.SIX_COLUMN);

  const layout = getLayoutConfig(layoutType);
  const characters = getMockCharacters(layoutType);

  return (
    <div className="card-example-container">
      <div className="card-example-header">
        <h2>动态网格卡片系统演示</h2>
        <div className="layout-switcher">
          <label>切换布局: </label>
          <select value={layoutType} onChange={(e) => setLayoutType(e.target.value)}>
            <option value={LayoutTypes.SIX_COLUMN}>六列布局（现代都市）</option>
            <option value={LayoutTypes.FOUR_COLUMN}>四列布局（修仙玄幻）</option>
            <option value={LayoutTypes.THREE_COLUMN}>三列布局（轻小说）</option>
          </select>
          <span className="layout-info">
            当前: {layout.layoutName} - {layout.columns}列
          </span>
        </div>
      </div>

      <div className="card-example-grid">
        <div className="card-example-section">
          <h3>左侧卡片</h3>
          <DynamicCard
            character={characters[0]}
            layoutConfig={layout}
            side="left"
          />
        </div>

        {characters[1] && (
          <div className="card-example-section">
            <h3>右侧卡片（镜像）</h3>
            <DynamicCard
              character={characters[1]}
              layoutConfig={layout}
              side="right"
            />
          </div>
        )}
      </div>

      <div className="card-example-info">
        <h3>📋 数据结构</h3>
        <pre>{JSON.stringify(characters[0], null, 2)}</pre>

        <h3>🎨 布局配置</h3>
        <pre>{JSON.stringify(layout, null, 2)}</pre>
      </div>
    </div>
  );
}

export default CharacterCardExample;

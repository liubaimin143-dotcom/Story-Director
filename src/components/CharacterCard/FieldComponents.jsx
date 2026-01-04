/**
 * 角色卡片字段组件库
 *
 * 提供可复用的原子组件，用于渲染角色卡片的各种字段类型
 */

import React from 'react';
import './FieldComponents.css';

/**
 * 获取嵌套字段值
 * @param {Object} data - 数据对象
 * @param {string} path - 字段路径（如 'core.name', 'stats.height'）
 */
function getFieldValue(data, path) {
  if (!path) return null;
  return path.split('.').reduce((obj, key) => obj?.[key], data);
}

/**
 * 头像组件
 */
export function Avatar({ data, field, size = 64, ...props }) {
  const avatarUrl = getFieldValue(data, field);
  return (
    <div className="fc-avatar" style={{ width: size, height: size }} {...props}>
      {avatarUrl ? (
        <img src={avatarUrl} alt="avatar" />
      ) : (
        <div className="fc-avatar-placeholder">?</div>
      )}
    </div>
  );
}

/**
 * 姓名组件
 */
export function Name({ data, field, style, ...props }) {
  const name = getFieldValue(data, field);
  return (
    <div className="fc-name" style={style} {...props}>
      {name || '未命名'}
    </div>
  );
}

/**
 * 文本组件
 */
export function Text({ data, field, content, prefix, suffix, style, className, ...props }) {
  const value = content || getFieldValue(data, field);
  if (!value) return null;

  return (
    <div className={`fc-text ${className || ''}`} style={style} {...props}>
      {prefix && <span className="fc-text-prefix">{prefix}</span>}
      {value}
      {suffix && <span className="fc-text-suffix">{suffix}</span>}
    </div>
  );
}

/**
 * 徽章/标签组件
 */
export function Badge({ data, field, icon, className, ...props }) {
  const value = getFieldValue(data, field);
  if (!value) return null;

  return (
    <div className={`fc-badge ${className || ''}`} {...props}>
      {icon && <span className="fc-badge-icon">{icon}</span>}
      <span className="fc-badge-text">{value}</span>
    </div>
  );
}

/**
 * 统计数据列表组件
 */
export function Stats({ data, label, items, ...props }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="fc-stats" {...props}>
      {label && <div className="fc-stats-label">{label}</div>}
      <div className="fc-stats-list">
        {items.map((item, index) => {
          const value = item.field ? getFieldValue(data, item.field) : item.value;
          if (!value) return null;

          const displayValue = item.formatter ? item.formatter(value) : value;

          return (
            <div key={index} className="fc-stats-item">
              {item.icon && <span className="fc-stats-icon">{item.icon}</span>}
              <span className="fc-stats-value">{displayValue}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 进度条组件
 */
export function Progress({
  data,
  field,
  label,
  color = 'var(--accent-color)',
  showValue = false,
  compact = false,
  dynamicLabel = false,
  ...props
}) {
  const value = getFieldValue(data, field);
  if (value === null || value === undefined) return null;

  const percentage = Math.max(0, Math.min(100, value));

  // 动态标签逻辑（如主导度/怒气值根据正负值切换）
  let displayLabel = label;
  if (dynamicLabel && typeof value === 'number') {
    displayLabel = value >= 0 ? label : (label === '主导' ? '怒气' : label);
  }

  return (
    <div className={`fc-progress ${compact ? 'compact' : ''}`} {...props}>
      <div className="fc-progress-header">
        <span className="fc-progress-label">{displayLabel}</span>
        {showValue && <span className="fc-progress-value">{percentage}%</span>}
      </div>
      <div className="fc-progress-bar">
        <div
          className="fc-progress-fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );
}

/**
 * 特殊标记框组件（如特殊能力、体质等）
 */
export function Special({ data, field, label, className, ...props }) {
  const value = getFieldValue(data, field);
  if (!value) return null;

  return (
    <div className={`fc-special ${className || ''}`} {...props}>
      {label && <div className="fc-special-label">{label}</div>}
      <div className="fc-special-content">{value}</div>
    </div>
  );
}

/**
 * 叙事文本组件（内心独白等）
 */
export function Narrative({ data, field, icon, maxLines, className, style, ...props }) {
  const value = getFieldValue(data, field);
  if (!value) return null;

  const lineClampStyle = maxLines ? {
    display: '-webkit-box',
    WebkitLineClamp: maxLines,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  } : {};

  return (
    <div className={`fc-narrative ${className || ''}`} style={{ ...style, ...lineClampStyle }} {...props}>
      {icon && <span className="fc-narrative-icon">{icon}</span>}
      <span className="fc-narrative-text">{value}</span>
    </div>
  );
}

/**
 * 注意力指向组件
 */
export function Attention({ data, field, prefix = '→ ', ...props }) {
  const value = getFieldValue(data, field);
  if (!value) return null;

  return (
    <div className="fc-attention" {...props}>
      <span className="fc-attention-prefix">{prefix}</span>
      <span className="fc-attention-target">{value}</span>
    </div>
  );
}

/**
 * 组件映射表 - 根据类型字符串获取对应组件
 */
export const componentMap = {
  avatar: Avatar,
  name: Name,
  text: Text,
  badge: Badge,
  stats: Stats,
  progress: Progress,
  special: Special,
  narrative: Narrative,
  attention: Attention
};

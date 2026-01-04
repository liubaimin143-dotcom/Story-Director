/**
 * 预设数据统一导出
 */

// 分类定义
export { CATEGORIES, CATEGORY_ORDER } from './categories';

// 预设定义
export { DEER_PRESET } from './presets/deer';
export { MINGYUE_PRESET } from './presets/mingyue';
export { SUPER_JAILBREAK_PRESET } from './presets/super-jailbreak';
export { SUPER_STITCH_PRESET } from './presets/super-stitch';
export { ASSISTANT_PRESET } from './presets/assistant';

// 预设列表（按显示顺序）
import { DEER_PRESET } from './presets/deer';
import { MINGYUE_PRESET } from './presets/mingyue';
import { SUPER_STITCH_PRESET } from './presets/super-stitch';
import { SUPER_JAILBREAK_PRESET } from './presets/super-jailbreak';
import { ASSISTANT_PRESET } from './presets/assistant';

export const PRESETS = [
    DEER_PRESET,
    MINGYUE_PRESET,
    SUPER_STITCH_PRESET,
    SUPER_JAILBREAK_PRESET,
    ASSISTANT_PRESET,
];

// 模块定义
export { default as SYSTEM_MODULES } from './modules/system';
export { default as JAILBREAK_MODULES } from './modules/jailbreak';
export { default as STYLE_MODULES } from './modules/style';
export { default as BEHAVIOR_MODULES } from './modules/behavior';
export { default as REASONING_MODULES } from './modules/reasoning';
export { default as STRUCTURE_MODULES } from './modules/structure';
export { default as NSFW_MODULES } from './modules/nsfw';



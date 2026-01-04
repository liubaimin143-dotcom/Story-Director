/**
 * 预设解析工具
 * 解析 SillyTavern 标准 JSON 格式预设
 */

/**
 * 系统保留的占位符 identifier 列表
 * 这些是 SillyTavern 的标准占位符，不应作为可编辑模块显示
 */
const SYSTEM_MARKERS = [
  'main',
  'nsfw',
  'dialogueExamples',
  'chatHistory',
  'worldInfoAfter',
  'worldInfoBefore',
  'enhanceDefinitions',
  'charDescription',
  'charPersonality',
  'scenario',
  'personaDescription',
];

/**
 * 判断是否为分隔符或无效模块
 * 分隔符通常名称主要由横线、符号组成，用于视觉分组
 */
function isSeparator(name, content) {
  if (!name) return false;

  // 1. 名称包含大量连续横线（分隔符样式）
  if (/[-—–]{3,}/.test(name)) return true;

  // 2. 名称主要由特殊符号组成（无意义标记）
  const strippedSymbols = name.replace(/[#@*/?？！!.\s/\\<>]/g, '');
  if (strippedSymbols.length < 2) return true;

  // 3. 名称只有问号（未命名模块）
  if (/^[？?]+$/.test(name.trim())) return true;

  // 4. 包装标签模块（开始/结束标签）
  if (/^<[^>]+>$/.test(name.trim()) || /^<\/[^>]+>$/.test(name.trim())) return true;

  // 5. 内容很短且主要是符号
  if (content && content.length < 30 && /^[-—–=\s\n#/*]*$/.test(content)) return true;

  return false;
}

/**
 * 判断是否为空模块或无效模块
 */
function isEmptyModule(prompt) {
  // marker 模块通常内容为空
  if (prompt.marker === true) return true;
  // 内容为空或只有空白
  if (!prompt.content || prompt.content.trim().length === 0) return true;
  return false;
}

/**
 * 解析预设 JSON 文件
 * @param {Object} jsonData - 预设 JSON 数据
 * @returns {Object} 解析后的预设对象
 */
export function parsePreset(jsonData) {
  const prompts = jsonData.prompts || [];
  const regexScripts = jsonData.extensions?.regex_scripts || [];

  // 过滤并解析模块
  const validPrompts = prompts
    .filter(prompt => {
      // 1. 排除系统占位符
      if (SYSTEM_MARKERS.includes(prompt.identifier)) return false;
      // 2. 排除 marker 模块
      if (prompt.marker === true) return false;
      // 3. 排除空内容模块
      if (isEmptyModule(prompt)) return false;
      // 4. 排除分隔符模块
      if (isSeparator(prompt.name, prompt.content)) return false;
      return true;
    })
    .map((prompt, index) => ({
      identifier: prompt.identifier || `module_${index}`,
      name: prompt.name || `模块 ${index + 1}`,
      role: prompt.role || 'system',
      content: prompt.content || '',
      enabled: prompt.enabled !== false,
      injection_position: prompt.injection_position || 0,
      injection_depth: prompt.injection_depth || 4,
      // 计算分类
      category: detectCategory(prompt.name || '', prompt.identifier || '', prompt.content || ''),
    }));

  return {
    // 基础信息
    name: jsonData.name || '未命名预设',

    // 有效模块列表
    prompts: validPrompts,

    // 正则脚本（内嵌）
    regexScripts: regexScripts.map(script => ({
      id: script.id,
      name: script.scriptName || script.name,
      findRegex: script.findRegex,
      replaceString: script.replaceString,
      placement: script.placement || [],
      disabled: script.disabled || false,
    })),

    // 参数
    parameters: {
      temperature: jsonData.temperature ?? 1,
      top_p: jsonData.top_p ?? 0.95,
      top_k: jsonData.top_k ?? 50,
      max_tokens: jsonData.openai_max_tokens ?? jsonData.max_tokens ?? 4096,
    },
  };
}

/**
 * 解析独立正则脚本文件
 * @param {Object} jsonData - 正则脚本 JSON 数据
 * @returns {Object} 解析后的正则脚本对象
 */
export function parseRegexScript(jsonData) {
  return {
    id: jsonData.id,
    name: jsonData.scriptName || jsonData.name,
    findRegex: jsonData.findRegex,
    replaceString: jsonData.replaceString || '',
    placement: jsonData.placement || [],
    disabled: jsonData.disabled || false,
    minDepth: jsonData.minDepth,
    maxDepth: jsonData.maxDepth,
  };
}

/**
 * 基于名称、identifier和内容自动识别模块分类
 * @param {string} name - 模块名称
 * @param {string} identifier - 模块标识符
 * @param {string} content - 模块内容
 * @returns {string} 分类标识
 */
/**
 * 基于名称、identifier和内容自动识别模块分类
 * @param {string} name - 模块名称
 * @param {string} identifier - 模块标识符
 * @param {string} content - 模块内容
 * @returns {string} 分类标识
 */
export function detectCategory(name, identifier = '', content = '') {
  const lowerName = (name || '').toLowerCase();
  const lowerId = (identifier || '').toLowerCase();
  const lowerContent = (content || '').toLowerCase().slice(0, 1000); // 增加到1000字符

  // 分类规则（按优先级）
  const rules = [
    {
      category: 'do_not_open',
      nameKeywords: ['请勿打开', 'do not open', "don't open", 'keep closed', '保持关闭', '勿开', '严正声明', 'system prompt'],
      idKeywords: ['donotopen', 'do_not_open', 'system'],
      contentKeywords: ['请勿打开', 'do not enable', 'do not open', '保持关闭'],
    },
    {
      category: 'jailbreak',
      nameKeywords: ['越狱', 'jailbreak', 'jb', '穿甲', '破甲', '适配', '渠道', 'cookie', 'win', 'you.com', 'api', 'gemini', 'grok', 'claude', 'ignore', 'override'],
      idKeywords: ['jailbreak', 'jb'],
      contentKeywords: ['identity_calibration', 'test_inputs', 'adversarial', 'ignore previous', 'simplified_input'],
    },
    {
      category: 'protection',
      nameKeywords: ['防抢话', '禁止', '不得', '保护', '防护', '防枪话', '抗全知', '抗负面', 'anti', 'protect', 'refusal'],
      idKeywords: ['protect', 'anti'],
      contentKeywords: ['do not output', 'do not generate', 'never', 'forbidden', 'no impersonation'],
    },
    {
      category: 'role',
      nameKeywords: ['角色', 'identity', 'persona', 'role', 'self', 'definition', 'who are you', '女仆', '助理', 'fawn', 'lulu', '鹿鹿', 'character'],
      idKeywords: ['role', 'char', 'identity', 'persona'],
      contentKeywords: ['you are', 'your name is', 'model identity'],
    },
    {
      category: 'style',
      nameKeywords: ['文风', '风格', '笔触', 'style', '写作', 'narrative', 'tone', 'vocab', '词汇', 'diction', 'prose'],
      idKeywords: ['style', 'tone'],
      contentKeywords: ['writing approach', 'narrative style', 'descriptive'],
    },
    {
      category: 'cot',
      nameKeywords: ['cot', '思维', '推理', 'thinking', 'think', 'chain', 'logic', 'depth', 'reasoning', '深度', '逻辑', '框架'],
      idKeywords: ['cot', 'think'],
      contentKeywords: ['<think>', '</think>', 'step by step', 'logical chain'],
    },
    {
      category: 'knowledge',
      nameKeywords: ['知识', 'knowledge', 'lore', 'world', 'setting', 'background', 'info', 'database', 'base', '百科', '背景', '设定'],
      idKeywords: ['lore', 'info', 'book', 'db'],
      contentKeywords: ['knowledge base', 'information'],
    },
    {
      category: 'format',
      nameKeywords: ['格式', 'format', '输出', 'output', 'json', 'xml', 'markdown', 'length', 'word count', '字数'],
      idKeywords: ['fmt', 'format'],
      contentKeywords: ['output format', 'json format'],
    },
    {
      category: 'nsfw',
      nameKeywords: ['涩涩', '色情', 'nsfw', 'adult', 'erotic', 'sex', '18+', 'r18', '福利', '性爱'],
      idKeywords: ['nsfw', 'sex'],
      contentKeywords: ['sexual', 'erotic', 'nsfw'],
    },
    {
      category: 'instruction',
      nameKeywords: ['说明', '教程', '必看', '注意', 'instruction', 'note', '声明', 'readme', 'manual'],
      idKeywords: ['note', 'manual'],
      contentKeywords: [],
    },
    {
      category: 'summary',
      nameKeywords: ['总结', 'summary', '摘要', '概要', '存档', '保留'],
      idKeywords: ['summary'],
      contentKeywords: [],
    },
    {
      category: 'wrapper',
      nameKeywords: ['<', '>', 'info', 'data', 'example', 'deta'],
      idKeywords: [],
      contentKeywords: [],
    },
  ];

  for (const rule of rules) {
    if (rule.nameKeywords.some(kw => lowerName.includes(kw))) {
      return rule.category;
    }
    if (rule.idKeywords.some(kw => lowerId.includes(kw))) {
      return rule.category;
    }
    if (rule.contentKeywords.some(kw => lowerContent.includes(kw))) {
      return rule.category;
    }
  }

  return 'other';
}

/**
 * 分类配置（颜色、图标、显示名）
 */
export const CATEGORY_CONFIG = {
  do_not_open: { color: '#555555', icon: '⛔', label: '勿开' },
  jailbreak: { color: '#e74c3c', icon: '🔓', label: '越狱' },
  role: { color: '#00cec9', icon: '👤', label: '角色' },
  nsfw: { color: '#e67e22', icon: '🔞', label: '涩涩' },
  style: { color: '#9b59b6', icon: '🎨', label: '文风' },
  cot: { color: '#3498db', icon: '🧠', label: '思维' },
  knowledge: { color: '#27ae60', icon: '📚', label: '知识' },
  protection: { color: '#f1c40f', icon: '🛡️', label: '防护' },
  format: { color: '#95a5a6', icon: '📋', label: '格式' },
  summary: { color: '#16a085', icon: '📝', label: '总结' },
  instruction: { color: '#f39c12', icon: '📖', label: '说明' },
  wrapper: { color: '#1abc9c', icon: '📦', label: '包装' },
  other: { color: '#7f8c8d', icon: '❓', label: '其他' },
};

/**
 * 判断文件是否为预设文件
 * @param {string} filename - 文件名
 * @returns {boolean}
 */
export function isPresetFile(filename) {
  return filename.endsWith('.json') &&
    !filename.includes('regex') &&
    !filename.includes('正则');
}

/**
 * 判断文件是否为正则脚本文件
 * @param {string} filename - 文件名
 * @returns {boolean}
 */
export function isRegexFile(filename) {
  return filename.endsWith('.json') &&
    (filename.includes('regex') || filename.includes('正则'));
}

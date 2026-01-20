-- My Story 数据库 Schema
-- 版本: 1.0
-- 日期: 2025-11-15

-- ============================================
-- projects（项目/小说）
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,                              -- UUID格式
  name TEXT NOT NULL,                               -- 项目名称（如"野性与服从"）
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  config_json TEXT                                  -- 导演配置、预设配置等（JSON字符串）
);

-- 索引：按更新时间排序
CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects(updated_at DESC);

-- ============================================
-- characters（角色基础设定）
-- ============================================
CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,                              -- UUID格式
  project_id TEXT NOT NULL,                         -- 所属项目ID
  name TEXT NOT NULL,                               -- 中文名（如"李思雨"）
  name_en TEXT,                                     -- 英文名（如"Li Siyu"）
  setting_json TEXT,                                -- 完整角色设定JSON（Basic/Face/Body/Hook等）
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 索引：按项目查询角色
CREATE INDEX IF NOT EXISTS idx_characters_project ON characters(project_id);

-- ============================================
-- character_states（角色实时状态）
-- ============================================
CREATE TABLE IF NOT EXISTS character_states (
  id TEXT PRIMARY KEY,                              -- UUID格式
  project_id TEXT NOT NULL,                         -- 所属项目ID
  character_id TEXT NOT NULL,                       -- 对应角色ID
  day INTEGER DEFAULT 1,                            -- 游戏内当前天数
  
  -- 四维度驯化度 (-100=完全服从 ~ +100=野性MAX，0=中间状态)
  dim_body INTEGER DEFAULT 100,                     -- 身驯化度：生理反应+肢体行为+动作礼仪
  dim_heart INTEGER DEFAULT 100,                    -- 心驯化度：情绪态度+语言语气+情感依恋
  dim_cognition INTEGER DEFAULT 100,                -- 认知驯化度：思维方式+逻辑+自我说服
  dim_social INTEGER DEFAULT 100,                   -- 社会驯化度：外界身份+公众形象+曝光风险
  
  -- 野性等级 (0=驯化完成 ~ 10=野性MAX)
  level_external INTEGER DEFAULT 0,                 -- 对外野性等级（开局设定后保持不变）
  level_internal INTEGER DEFAULT 10,                -- 对内野性等级（随驯化进程持续变化）
  
  -- 等级映射权重（由AI1初始化时设定，每个角色不同）
  level_weights_json TEXT,                          -- 如 {"body":0.2,"heart":0.4,"cognition":0.3,"social":0.1}
  
  -- 念头系统
  dominant_thought TEXT,                            -- 当前主导念头（综合后的结果）
  thoughts_json TEXT,                               -- 当天产生的所有念头（JSON数组）
  thoughts_history_json TEXT,                       -- 念头历史记录（按天存储）
  
  -- 阶段系统（AI1初始化时为每个维度设定至少20个阶段）
  stages_json TEXT,                                 -- 四维度的阶段定义（阶段名+数值区间+行为锚点）
  
  -- 其他状态
  extra_json TEXT,                                  -- 扩展字段（服装、器官开发、特殊状态等）
  
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

-- 索引：按项目查询所有角色状态
CREATE INDEX IF NOT EXISTS idx_states_project ON character_states(project_id);
-- 索引：按角色查询状态（唯一）
CREATE UNIQUE INDEX IF NOT EXISTS idx_states_character ON character_states(character_id);

-- ============================================
-- influence_matrix（角色间影响力矩阵）
-- ============================================
CREATE TABLE IF NOT EXISTS influence_matrix (
  id TEXT PRIMARY KEY,                              -- UUID格式
  project_id TEXT NOT NULL,                         -- 所属项目ID
  from_character_id TEXT NOT NULL,                  -- 发起者（"她的话"）
  to_character_id TEXT NOT NULL,                    -- 接收者（"我多大程度会听"）
  influence_value INTEGER DEFAULT 50,               -- 影响力数值 (0~100)，越高=越愿意听
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 索引：按项目查询影响力矩阵
CREATE INDEX IF NOT EXISTS idx_influence_project ON influence_matrix(project_id);
-- 唯一约束：每对关系只有一条记录
CREATE UNIQUE INDEX IF NOT EXISTS idx_influence_pair ON influence_matrix(from_character_id, to_character_id);

-- ============================================
-- events（事件日志）
-- ============================================
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,                              -- UUID格式
  project_id TEXT NOT NULL,                         -- 所属项目ID
  day INTEGER NOT NULL,                             -- 发生在第几天
  event_type TEXT NOT NULL,                         -- 事件强度：'大事件'/'中事件'/'小事件'
  description TEXT,                                 -- 事件描述
  affected_characters TEXT,                         -- 受影响角色ID数组（JSON）
  state_changes_json TEXT,                          -- 状态变更记录（JSON）
  thoughts_generated_json TEXT,                     -- 因此事件产生的念头（按角色分组）
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 索引：按项目和天数查询事件
CREATE INDEX IF NOT EXISTS idx_events_project_day ON events(project_id, day);

-- ============================================
-- chapters（章节/正文）
-- ============================================
CREATE TABLE IF NOT EXISTS chapters (
  id TEXT PRIMARY KEY,                              -- UUID格式
  project_id TEXT NOT NULL,                         -- 所属项目ID
  day INTEGER,                                      -- 对应游戏内天数
  sequence INTEGER,                                 -- 当天内的顺序号
  command_json TEXT,                                -- AI1发出的命令（给AI2的指令）
  script_json TEXT,                                 -- 演出脚本JSON（五女主台词/立绘/动作）
  content TEXT,                                     -- AI2生成的正文内容
  word_count INTEGER DEFAULT 0,                     -- 正文字数
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 索引：按项目和天数查询章节
CREATE INDEX IF NOT EXISTS idx_chapters_project_day ON chapters(project_id, day, sequence);

-- ============================================
-- preset_modules（预设模块）
-- ============================================
CREATE TABLE IF NOT EXISTS preset_modules (
  id TEXT PRIMARY KEY,                              -- 模块ID（如 systemPrompt, writingStyle）
  name TEXT NOT NULL,                               -- 模块名称（如 "系统提示", "写作风格"）
  content TEXT NOT NULL,                            -- 模块内容
  char_count INTEGER DEFAULT 0,                     -- 字符数
  category TEXT,                                    -- 分类（core/style/jailbreak/vocab/other）
  description TEXT,                                 -- 模块描述
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- preset_configs（预设配置/组合）
-- ============================================
CREATE TABLE IF NOT EXISTS preset_configs (
  id TEXT PRIMARY KEY,                              -- UUID
  name TEXT NOT NULL,                               -- 配置名称（如 "小说预设", "聊天预设"）
  preset_type TEXT NOT NULL,                        -- 类型：novel/chat/stitch/custom
  enabled_modules TEXT NOT NULL,                    -- JSON数组：启用的模块ID列表
  description TEXT,                                 -- 配置描述
  is_default INTEGER DEFAULT 0,                     -- 是否为默认配置
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- project_presets（项目预设关联）
-- ============================================
CREATE TABLE IF NOT EXISTS project_presets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  ai_type TEXT NOT NULL,                            -- ai1/ai2/ai3
  preset_config_id TEXT,                            -- 使用的预设配置ID
  custom_modules TEXT,                              -- JSON：项目级自定义模块覆盖
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (preset_config_id) REFERENCES preset_configs(id)
);

CREATE INDEX IF NOT EXISTS idx_project_presets ON project_presets(project_id, ai_type);

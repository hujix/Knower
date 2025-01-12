export enum IntentType {
  QUERY = "QUERY",
  CODE = "CODE",
  EXPLANATION = "EXPLANATION",
  URL = "URL",
  CHAT = "CHAT",
}

/**
 * 场景类型
 * @description 用于确定用户当前的场景和需求
 */
export enum SituationType {
  /** 专业场景：技术细节、专业术语为主 */
  PROFESSIONAL = "PROFESSIONAL",
  /** 学习场景：教育性、解释性为主 */
  LEARNING = "LEARNING",
  /** 日常场景：通俗易懂、对话式交流 */
  CASUAL = "CASUAL",
}

/**
 * 响应模式
 * @description 根据用户状态和需求调整响应方式
 */
export enum ResponseMode {
  /** 详细模式：完整的解释和丰富的示例 */
  DETAILED = "DETAILED",
  /** 标准模式：核心信息和必要的解释 */
  STANDARD = "STANDARD",
  /** 简洁模式：关键点和快速答案 */
  CONCISE = "CONCISE",
}

/**
 * 用户意图上下文
 * @description 用于描述用户当前的场景和需求
 */
export interface IntentContext {
  /** 场景类型：专业、学习、日常 */
  situation: SituationType;
  /** 响应模式：详细、标准、简洁 */
  mode: ResponseMode;
}

/**
 * 用户意图信息
 * @description 完整的用户意图，包含类型、描述和上下文信息
 */
export interface Intent {
  /** 意图类型：查询、代码、解释等 */
  type: IntentType;
  /** 意图描述：清晰的目标描述 */
  description: string;
  /** 上下文信息：场景和响应模式 */
  context: IntentContext;
  /** 时间限制：搜索结果的时间范围（天数），0表示不限制 */
  timeLimit?: number;
}

export interface CheckResult {
  questions: string[];
  intent: Intent;
  urls: string[];
  queries: string[];
}

export interface LLMConfig {
  baseUrl: string;
  apiKeys?: string[];
  generateModel: string;
  chatModel: string;
  temperature: number;
  maxTokens: number;
}

export interface GenerateResult {
  model: string;
  content: string;
  done_reason: string;
  created_at: Date;
}

export interface ChatResult {
  model: string;
  chunk: string;
  done: boolean;
  created_at: Date;
}

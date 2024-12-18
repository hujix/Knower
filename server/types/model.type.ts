export enum IntentType {
  QUERY = "QUERY",
  CODE_HELP = "CODE_HELP",
  EXPLANATION = "EXPLANATION",
  URL_ANALYSIS = "URL_ANALYSIS",
  GENERAL_CHAT = "GENERAL_CHAT",
}

export interface CheckResult {
  questions: string[];
  intent: {
    type: IntentType;
    description: string;
  };
  urls: string[];
  queries: string[];
}

export interface Model {
  _id?: string;
  name: string;
  description: string;
  apiEndpoint: string;
  status: 'active' | 'inactive';
}

export interface Plugin {
  _id?: string;
  name: string;
  description: string;
  version: string;
  enabled: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  modelId: string;
  pluginIds: string[];
  message: string;
}

export interface ChatResponse {
  response: string;
}

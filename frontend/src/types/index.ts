export interface User {
  id: string;
  email: string;
  name?: string;
  created_at: string;
  updated_at: string;
}

export interface ChatSession {
  id: string;
  title: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  token_count?: number;
  created_at: string;
  updated_at: string;
}

export interface LLMSetting {
  id: string;
  user_id: string;
  provider: 'ollama' | 'gemini';
  model_name: string;
  api_key?: string;
  temperature: number;
  top_p: number;
  max_tokens: number;
  system_prompt?: string;
  created_at: string;
  updated_at: string;
}


export interface Document {
  id: string;
  filename: string;
  title?: string;
  file_path: string;
  metadata_json?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Artifact {
  id: string;
  message_id?: string;
  title: string;
  content: string;
  type: 'markdown' | 'html' | 'css';
  version: number;
  created_at: string;
  updated_at: string;
}

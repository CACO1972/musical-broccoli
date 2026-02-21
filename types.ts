
export interface Scene {
  title: string;
  description: string;
  duration: number;
}

export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: Role;
  content: string;
  attachments?: string[];
  type?: 'text' | 'image' | 'video' | 'map' | 'search';
  grounding?: any[];
}

export type AppMode = 'CHAT' | 'GENERATE' | 'ANALYZE' | 'LIVE';

export interface GenConfig {
  aspectRatio: string;
  imageSize: string;
  model: string;
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

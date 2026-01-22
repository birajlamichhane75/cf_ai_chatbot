export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  topic: string | null;
}

export interface WorkerResponse {
  response: string;
}
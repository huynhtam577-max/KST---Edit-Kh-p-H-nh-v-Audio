export enum Sender {
  Bot = 'bot',
  User = 'user'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isTyping?: boolean;
  isFileUpload?: boolean;
  fileName?: string;
}

export enum AppStep {
  RequestContext = 0,
  RequestContextUpload = 1,
  RequestSRT = 2,
  RequestSRTUpload = 3,
  Processing = 4,
  Completed = 5
}

export interface ProcessingState {
  sourceContext: string | null;
  srtContent: string | null;
}
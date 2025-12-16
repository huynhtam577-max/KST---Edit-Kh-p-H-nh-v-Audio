import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender, AppStep, ProcessingState } from './types';
import { ChatBubble } from './components/ChatBubble';
import { FileUpload } from './components/FileUpload';
import { generateTimeline } from './services/geminiService';
import { Sparkles } from 'lucide-react';

const INITIAL_MESSAGE: Message = {
  id: 'init',
  text: "Xin chào! Cho tôi file Source Context của bạn?",
  sender: Sender.Bot,
  timestamp: new Date()
};

function App() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.RequestContextUpload);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    sourceContext: null,
    srtContent: null
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (text: string, sender: Sender, isFileUpload = false, fileName?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date(),
      isFileUpload,
      fileName
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSourceContextUpload = async (file: File) => {
    // 1. User uploads Source Context
    addMessage("Gởi file Source Context lên", Sender.User, true, file.name);
    setCurrentStep(AppStep.RequestSRT); // Move strictly to waiting state logic, but here we process immediately

    // Read File
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      setProcessingState(prev => ({ ...prev, sourceContext: text }));

      // Simulate Bot processing delay slightly for realism
      setTimeout(() => {
        addMessage("Ok. Tôi đã nhận được Source Context. Tiếp theo hãy cung cấp file SRT cho tôi.", Sender.Bot);
        setCurrentStep(AppStep.RequestSRTUpload);
      }, 600);
    };
    reader.readAsText(file);
  };

  const handleSrtUpload = async (file: File) => {
    // 2. User uploads SRT
    addMessage("Gởi file SRT lên", Sender.User, true, file.name);
    setCurrentStep(AppStep.Processing);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const srtText = e.target?.result as string;
      const updatedState = { ...processingState, srtContent: srtText };
      setProcessingState(updatedState);

      // Trigger final processing
      setTimeout(() => {
        processFiles(updatedState.sourceContext!, srtText);
      }, 600);
    };
    reader.readAsText(file);
  };

  const processFiles = async (sourceContext: string, srt: string) => {
    addMessage("Ok, cảm ơn bạn, tôi đã nhận đủ Source Context và SRT. Bây giờ tôi sẽ tiến hành tạo SOURCE CONTEXT TIMELINE.\n\nĐang xử lý...", Sender.Bot);
    
    // Show typing/loading indicator
    const loadingId = "loading-" + Date.now();
    setMessages(prev => [...prev, {
      id: loadingId,
      text: "",
      sender: Sender.Bot,
      timestamp: new Date(),
      isTyping: true
    }]);

    // Call Gemini
    const result = await generateTimeline(sourceContext, srt);

    // Remove loading, add result
    setMessages(prev => prev.filter(m => m.id !== loadingId));
    addMessage(result, Sender.Bot);
    setCurrentStep(AppStep.Completed);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setCurrentStep(AppStep.RequestContextUpload);
    setProcessingState({ sourceContext: null, srtContent: null });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[100px]"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-4xl bg-slate-900/80 backdrop-blur-md flex flex-col h-[90vh] rounded-3xl border border-slate-700 shadow-2xl z-10 overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-4 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="text-indigo-400" size={24} />
            <h1 className="text-xl font-bold text-white tracking-tight">Context Aligner AI</h1>
          </div>
          {currentStep === AppStep.Completed && (
            <button 
              onClick={handleReset}
              className="text-xs font-medium text-slate-400 hover:text-white transition-colors uppercase tracking-wider"
            >
              Start New Session
            </button>
          )}
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide space-y-2">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-slate-800/30 border-t border-slate-700">
           {currentStep === AppStep.RequestContextUpload && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <FileUpload 
                  label="Upload Source Context File (.txt)" 
                  onFileSelect={handleSourceContextUpload}
                  accept=".txt"
               />
             </div>
           )}

           {currentStep === AppStep.RequestSRTUpload && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <FileUpload 
                  label="Upload SRT File (.srt, .txt)" 
                  onFileSelect={handleSrtUpload}
                  accept=".srt,.txt"
               />
             </div>
           )}

           {currentStep === AppStep.Processing && (
             <div className="text-center text-slate-400 py-4 animate-pulse">
               AI is aligning your content...
             </div>
           )}
           
           {currentStep === AppStep.Completed && (
             <div className="text-center text-slate-500 text-sm">
               Process complete. Start a new session to process more files.
             </div>
           )}
        </div>

      </div>
    </div>
  );
}

export default App;
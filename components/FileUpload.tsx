import React, { useRef } from 'react';
import { Upload, FileText } from 'lucide-react';

interface FileUploadProps {
  label: string;
  onFileSelect: (file: File) => void;
  accept?: string;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ label, onFileSelect, accept = ".txt,.srt", disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-4 animate-fade-in-up">
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept={accept}
        className="hidden"
        disabled={disabled}
      />
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`group relative w-full flex items-center justify-center py-4 px-6 border-2 border-dashed rounded-xl transition-all duration-300
          ${disabled 
            ? 'border-slate-700 bg-slate-800/50 cursor-not-allowed opacity-50' 
            : 'border-indigo-500/50 bg-slate-800/50 hover:bg-slate-800 hover:border-indigo-400 cursor-pointer shadow-lg hover:shadow-indigo-500/10'
          }
        `}
      >
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className={`p-3 rounded-full transition-colors ${disabled ? 'bg-slate-700 text-slate-500' : 'bg-indigo-500/20 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white'}`}>
             <Upload size={24} />
          </div>
          <div className="flex flex-col">
            <span className={`font-medium ${disabled ? 'text-slate-500' : 'text-slate-200'}`}>{label}</span>
            <span className="text-xs text-slate-500">Supports .txt, .srt</span>
          </div>
        </div>
      </button>
    </div>
  );
};
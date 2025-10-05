import React, { useRef, useState } from 'react';
import { Case } from '../types';

interface CaseDetailProps {
  selectedCase: Case | null;
  prompt: string;
  onPromptChange: (value: string) => void;
  additionalPrompt: string;
  onAdditionalPromptChange: (value: string) => void;
  onImageUpload: (file: File) => void;
  onGenerate: () => void;
  isLoading: boolean;
  onSuggestPrompt: () => void;
  isSuggesting: boolean;
}

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1.158a3.001 3.001 0 013.832 3.832L10 8.158V10a1 1 0 11-2 0V8.158l-.168-.168a3.001 3.001 0 01-3.664-4.832L4 2zm10 0a1 1 0 011 1v1.158a3.001 3.001 0 01-4.832 3.664L11.842 8l.168.168a3.001 3.001 0 013.832-3.832V3a1 1 0 011-1zm-5 8a1 1 0 011 1v1.158a3.001 3.001 0 013.832 3.832L15 16.158V18a1 1 0 11-2 0v-1.842l-.168-.168a3.001 3.001 0 01-4.832-3.664L8 12V9a1 1 0 011-1z" clipRule="evenodd" />
  </svg>
);

const ImageUpload: React.FC<{ onImageUpload: (file: File) => void; caseName: string; }> = ({ onImageUpload, caseName }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        setPreview(null);
    }, [caseName]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImageUpload(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        const file = event.dataTransfer.files?.[0];
        if (file) {
            onImageUpload(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
    };

    return (
        <div 
            className="relative h-48 bg-gray-800/60 rounded-lg border-2 border-dashed border-gray-600 flex justify-center items-center cursor-pointer hover:border-blue-500 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            {preview ? (
                <img src={preview} alt="Upload preview" className="h-full w-full object-contain rounded-lg p-1" />
            ) : (
                <div className="text-center">
                    <UploadIcon />
                    <p className="mt-2 text-sm text-gray-400">이미지를 업로드하세요</p>
                    <p className="text-xs text-gray-500">클릭 또는 드래그 앤 드롭</p>
                </div>
            )}
        </div>
    );
};

const CaseDetail: React.FC<CaseDetailProps> = ({ selectedCase, prompt, onPromptChange, additionalPrompt, onAdditionalPromptChange, onImageUpload, onGenerate, isLoading, onSuggestPrompt, isSuggesting }) => {
  if (!selectedCase) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-6 flex justify-center items-center">
        <p>왼쪽 목록에서 케이스를 선택하세요.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 flex flex-col space-y-4">
      <div>
        <label className="text-sm font-semibold text-gray-400">CASE</label>
        <p className="mt-1 text-lg font-bold">#{selectedCase.caseNumber}: {selectedCase.name}</p>
      </div>
      <div>
        <label className="text-sm font-semibold text-gray-400">CASE 설명</label>
        <p className="mt-1 text-gray-300">{selectedCase.description}</p>
      </div>
      
      {selectedCase.requiresImage && (
        <div>
            <label className="text-sm font-semibold text-gray-400">이미지 업로드</label>
            <div className="mt-1">
                <ImageUpload onImageUpload={onImageUpload} caseName={selectedCase.name} />
            </div>
            {selectedCase.isMultiModal && (
                <p className="text-xs text-gray-500 mt-1">이 케이스는 이미지와 텍스트 프롬프트를 함께 사용합니다. 스케치나 레퍼런스 이미지를 업로드하세요.</p>
            )}
        </div>
      )}

      <div className="flex flex-col flex-grow space-y-4">
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="additional-prompt" className="text-sm font-semibold text-gray-400">
              추가 입력 (AI 프롬프트 제안용)
            </label>
            <button
              onClick={onSuggestPrompt}
              disabled={isLoading || isSuggesting}
              className="flex items-center space-x-1 text-xs bg-purple-600/50 text-purple-300 px-2 py-1 rounded-md hover:bg-purple-600/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="AI를 사용하여 프롬프트 개선"
            >
              <SparklesIcon className="h-4 w-4" />
              <span>{isSuggesting ? '생성 중...' : 'AI 프롬프트 제안'}</span>
            </button>
          </div>
            <textarea
                id="additional-prompt"
                value={additionalPrompt}
                onChange={(e) => onAdditionalPromptChange(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all resize-none"
                rows={3}
                placeholder="예: '이것을 사이버펑크 스타일로 바꿔주세요', '배경을 밤으로 변경'"
            />
            <p className="text-xs text-gray-500 mt-1">AI 프롬프트 제안 기능에만 사용됩니다.</p>
        </div>
        
        <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="prompt" className="text-sm font-semibold text-gray-400">
                CASE 별 프롬프트
              </label>
            </div>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
              rows={6}
            />
        </div>
      </div>
      
      <button
        onClick={onGenerate}
        disabled={isLoading || isSuggesting}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
      >
        {isLoading ? '생성 중...' : '결과물 생성'}
      </button>
    </div>
  );
};

export default CaseDetail;
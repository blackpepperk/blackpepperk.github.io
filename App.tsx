import React, { useState, useCallback } from 'react';
import { Case, Category } from './types';
import { CATEGORIZED_CASES } from './constants';
import Header from './components/Header';
import CaseList from './components/CaseList';
import CaseDetail from './components/CaseDetail';
import ResultDisplay from './components/ResultDisplay';
import { generateImage, suggestPrompt } from './services/geminiService';

const App: React.FC = () => {
  const firstCase = CATEGORIZED_CASES?.[0]?.cases?.[0] || null;
  const [selectedCase, setSelectedCase] = useState<Case | null>(firstCase);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageMimeType, setUploadedImageMimeType] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>(firstCase?.prompt || '');
  const [additionalPrompt, setAdditionalPrompt] = useState<string>('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectCase = useCallback((caseItem: Case) => {
    setSelectedCase(caseItem);
    setPrompt(caseItem.prompt);
    setAdditionalPrompt('');
    setResultImage(null);
    setUploadedImage(null);
    setUploadedImageMimeType(null);
    setError(null);
  }, []);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setUploadedImage(base64String);
      setUploadedImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  }, []);
  
  const getEnglishPrompt = (bilingualPrompt: string): string => {
    const parts = bilingualPrompt.split('---');
    if (parts.length > 1) {
      return parts[1].trim();
    }
    return bilingualPrompt;
  };

  const handleGenerate = async () => {
    if (!selectedCase) return;

    if (selectedCase.requiresImage && !uploadedImage) {
        setError("이 케이스를 사용하려면 이미지를 업로드해야 합니다. (An image must be uploaded to use this case.)");
        return;
    }

    setIsLoading(true);
    setError(null);
    setResultImage(null);

    const englishPrompt = getEnglishPrompt(prompt);

    try {
      const imageData = await generateImage(
        englishPrompt,
        uploadedImage,
        uploadedImageMimeType
      );
      setResultImage(imageData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestPrompt = async () => {
    setIsSuggesting(true);
    setError(null);
    try {
      const newPrompt = await suggestPrompt(
        prompt,
        uploadedImage,
        uploadedImageMimeType,
        additionalPrompt
      );
      setPrompt(newPrompt);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans">
      <Header />
      <main className="flex-grow grid grid-cols-1 md:grid-cols-[320px,1fr] lg:grid-cols-[320px,2fr,3fr] gap-6 p-6">
        <CaseList
          categories={CATEGORIZED_CASES}
          selectedCase={selectedCase}
          onSelectCase={handleSelectCase}
        />
        <CaseDetail
          selectedCase={selectedCase}
          prompt={prompt}
          onPromptChange={setPrompt}
          additionalPrompt={additionalPrompt}
          onAdditionalPromptChange={setAdditionalPrompt}
          onImageUpload={handleImageUpload}
          onGenerate={handleGenerate}
          isLoading={isLoading}
          onSuggestPrompt={handleSuggestPrompt}
          isSuggesting={isSuggesting}
        />
        <ResultDisplay
          resultImage={resultImage}
          isLoading={isLoading}
          error={error}
        />
      </main>
    </div>
  );
};

export default App;
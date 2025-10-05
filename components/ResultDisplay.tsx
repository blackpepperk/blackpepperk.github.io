import React, { useState } from 'react';

interface ResultDisplayProps {
  resultImage: string | null;
  isLoading: boolean;
  error: string | null;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
        <p className="text-lg text-gray-300">AI가 이미지를 생성하고 있습니다...</p>
    </div>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const CloseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const ImageModal: React.FC<{ imageUrl: string; onClose: () => void; }> = ({ imageUrl, onClose }) => {
    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = imageUrl;
        const mimeType = imageUrl.split(';')[0].split(':')[1];
        const extension = mimeType ? mimeType.split('/')[1] : 'png';
        link.download = `gemini-generated-image.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center"
                onClick={(e) => e.stopPropagation()} 
            >
                <img src={imageUrl} alt="Generated result zoomed" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
                <div className="absolute top-0 right-0 m-4 flex space-x-2">
                     <button
                        onClick={handleDownload}
                        className="p-2 bg-gray-800/70 rounded-full text-white hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                        aria-label="Download image"
                        title="Download image"
                    >
                        <DownloadIcon />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 bg-gray-800/70 rounded-full text-white hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                        aria-label="Close modal"
                        title="Close"
                    >
                        <CloseIcon />
                    </button>
                </div>
            </div>
        </div>
    );
};


const ResultDisplay: React.FC<ResultDisplayProps> = ({ resultImage, isLoading, error }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
        <div className="bg-gray-900 rounded-lg p-6 flex flex-col items-center justify-center h-full border border-gray-700">
            <h2 className="text-xl font-bold mb-4 self-start text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">결과물</h2>
            <div className="w-full h-full bg-black/30 rounded-md flex items-center justify-center">
            {isLoading ? (
                <LoadingSpinner />
            ) : error ? (
                <div className="text-center text-red-400 p-4">
                    <p className="font-bold">오류가 발생했습니다</p>
                    <p className="text-sm mt-2">{error}</p>
                </div>
            ) : resultImage ? (
                <button onClick={() => setIsModalOpen(true)} className="w-full h-full flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 rounded-lg" aria-label="View generated image in full screen">
                    <img src={resultImage} alt="Generated result" className="max-w-full max-h-full object-contain rounded-lg" />
                </button>
            ) : (
                <div className="text-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="mt-4">생성된 이미지가 여기에 표시됩니다.</p>
                    <p className="text-xs text-gray-600 mt-1">(결과물을 클릭하여 확대/다운로드)</p>
                </div>
            )}
            </div>
        </div>
        {isModalOpen && resultImage && <ImageModal imageUrl={resultImage} onClose={() => setIsModalOpen(false)} />}
    </>
  );
};

export default ResultDisplay;

import React, { useState } from 'react';
import { GenerationResult } from '../types';
import { SparklesIcon, DownloadIcon, EyeIcon } from './icons';

interface ImageCardProps {
  result: GenerationResult;
  onRefine: (basePrompt: string, refineInstruction: string) => void;
  onPreview: (base64Image: string) => void;
  isGenerating: boolean;
}

type DownloadFormat = 'jpg' | 'png';

const ImageCard: React.FC<ImageCardProps> = ({ result, onRefine, onPreview, isGenerating }) => {
  const [refineInstruction, setRefineInstruction] = useState('');
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('jpg');

  const handleRefine = () => {
    if (refineInstruction.trim() && !isGenerating) {
      onRefine(result.prompt, refineInstruction);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    const fileName = `${result.prompt.slice(0, 30)}...`.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    if (downloadFormat === 'png') {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        link.href = canvas.toDataURL('image/png');
        link.download = `${fileName}.png`;
        link.click();
      };
      img.src = `data:image/jpeg;base64,${result.base64Image}`;
    } else {
      link.href = `data:image/jpeg;base64,${result.base64Image}`;
      link.download = `${fileName}.jpg`;
      link.click();
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transform transition-all duration-300 hover:shadow-indigo-500/20 hover:scale-[1.02]">
      <div className="relative group">
        <img
          src={`data:image/jpeg;base64,${result.base64Image}`}
          alt={result.prompt}
          className="w-full h-auto object-cover aspect-square"
        />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
            <div className="w-full flex justify-between items-center">
                <button
                    onClick={() => onPreview(result.base64Image)}
                    className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
                    aria-label="Preview image"
                >
                    <EyeIcon className="w-5 h-5" />
                </button>

                <div className="flex items-center space-x-2">
                    <div className="flex text-xs font-bold rounded-md bg-black/50 overflow-hidden">
                        <button 
                            onClick={() => setDownloadFormat('jpg')}
                            className={`px-3 py-1.5 transition-colors ${downloadFormat === 'jpg' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-white/20'}`}
                        >
                            JPG
                        </button>
                        <button 
                            onClick={() => setDownloadFormat('png')}
                            className={`px-3 py-1.5 transition-colors ${downloadFormat === 'png' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-white/20'}`}
                        >
                            PNG
                        </button>
                    </div>
                    <button
                        onClick={handleDownload}
                        className="p-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
                        aria-label="Download image"
                    >
                        <DownloadIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-400 bg-gray-900 p-2 rounded-md mb-3 font-mono">
          {result.prompt}
        </p>
        <div className="flex space-x-2">
          <input
            type="text"
            value={refineInstruction}
            onChange={(e) => setRefineInstruction(e.target.value)}
            placeholder="Refine instruction (e.g., 'make it cyberpunk')"
            className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            disabled={isGenerating}
          />
          <button
            onClick={handleRefine}
            disabled={isGenerating || !refineInstruction.trim()}
            className="flex items-center justify-center bg-indigo-600 text-white font-semibold px-4 py-2 rounded-md text-sm hover:bg-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            <SparklesIcon className="w-4 h-4 mr-2" />
            Refine
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;

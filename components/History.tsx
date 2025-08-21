
import React from 'react';
import { HistoryItem, GenerationOptions } from '../types';
import { RerunIcon, TrashIcon } from './icons';

interface HistoryProps {
  history: HistoryItem[];
  onRerun: (options: GenerationOptions) => void;
  onDelete: (id: string) => void;
}

const History: React.FC<HistoryProps> = ({ history, onRerun, onDelete }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-gray-800/50 rounded-lg border border-gray-700">
        <h3 className="text-xl font-semibold text-gray-300">No History Yet</h3>
        <p className="mt-2 text-gray-400">
          Start creating images in the 'Generator' tab to see your history here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {history.map((item) => (
        <div
          key={item.id}
          className="flex flex-col md:flex-row items-start md:items-center bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-700 transition-all duration-300 hover:border-indigo-500/50"
        >
          <img
            src={`data:image/jpeg;base64,${item.previewImage}`}
            alt="Generated preview"
            className="w-24 h-24 rounded-md object-cover mr-0 md:mr-6 mb-4 md:mb-0 flex-shrink-0"
          />
          <div className="flex-grow">
            <p className="text-sm text-gray-200 line-clamp-2">{item.prompt}</p>
            <div className="flex items-center flex-wrap gap-2 text-xs text-gray-400 mt-2">
              <span>{new Date(item.timestamp).toLocaleString()}</span>
              <span className="bg-gray-700 px-2 py-1 rounded">{item.model}</span>
              <span className="bg-gray-700 px-2 py-1 rounded">{item.imageSize}</span>
              <span className="bg-gray-700 px-2 py-1 rounded">{item.aspectRatio}</span>
              <span className="bg-gray-700 px-2 py-1 rounded">{item.numberOfImages} image{item.numberOfImages > 1 ? 's' : ''}</span>
            </div>
          </div>
           {item.referenceImage && (
            <img
                src={item.referenceImage}
                alt="Reference"
                className="w-16 h-16 rounded-md object-cover ml-0 md:ml-4 mt-4 md:mt-0 flex-shrink-0"
            />
          )}
          <div className="flex-shrink-0 mt-4 md:mt-0 md:ml-6 flex items-center space-x-2 w-full md:w-auto">
            <button
                onClick={() => onRerun({
                prompt: item.prompt,
                model: item.model,
                imageSize: item.imageSize,
                numberOfImages: item.numberOfImages,
                aspectRatio: item.aspectRatio,
                referenceImage: item.referenceImage,
                })}
                className="flex-grow flex items-center justify-center bg-indigo-600 text-white font-semibold px-4 py-2 rounded-md text-sm hover:bg-indigo-500 transition-colors"
            >
                <RerunIcon className="w-4 h-4 mr-2" />
                Re-run
            </button>
            <button
                onClick={() => onDelete(item.id)}
                title="Delete this item"
                className="p-2.5 bg-gray-700 text-gray-400 rounded-md hover:bg-red-600 hover:text-white transition-colors"
                aria-label="Delete history item"
            >
                <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default History;

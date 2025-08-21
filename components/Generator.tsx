
import React, { useState, useCallback } from 'react';
import { ImageModel, ImageSize, AspectRatio, GenerationOptions, GenerationResult, HistoryItem } from '../types';
import { generateImages } from '../services/geminiService';
import ImageCard from './ImageCard';
import Spinner from './Spinner';
import { SparklesIcon, SpinnerIcon, UploadIcon, ResetIcon, RefreshIcon } from './icons';

interface GeneratorProps {
  onGenerationComplete: (item: HistoryItem) => void;
  rerunOptions: GenerationOptions | null;
  apiKey: string;
  onPreview: (base64Image: string) => void;
}

// Mapping from user-friendly names to API model identifiers.
// As per current API availability, all models map to 'imagen-3.0-generate-002'.
const modelMapping: Record<ImageModel, string> = {
  'Imagen 3': 'imagen-3.0-generate-002',
  'Imagen 4': 'imagen-3.0-generate-002',
  'Imagen 4 Ultra': 'imagen-3.0-generate-002',
  'Imagen 4 Fast': 'imagen-3.0-generate-002',
};

const defaultOptions: GenerationOptions = {
  prompt: 'A majestic lion wearing a crown, cinematic lighting, ultra detailed',
  model: 'Imagen 3',
  imageSize: '1K',
  numberOfImages: 2,
  aspectRatio: '1:1',
  referenceImage: null,
};


const Generator: React.FC<GeneratorProps> = ({ onGenerationComplete, rerunOptions, apiKey, onPreview }) => {
  const [options, setOptions] = useState<GenerationOptions>(
    rerunOptions || defaultOptions
  );
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (rerunOptions) {
      setOptions(rerunOptions);
      setResults([]);
      setError(null);
    }
  }, [rerunOptions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setOptions({ ...options, referenceImage: reader.result as string });
        };
        reader.readAsDataURL(file);
    } else {
        setError("Please upload a valid image file.");
    }
  };

  const handleImageReset = () => {
      setOptions({ ...options, referenceImage: null });
      const fileInput = document.getElementById('image-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
  };

  const handleFormReset = () => {
    setOptions(defaultOptions);
    setResults([]);
    setError(null);
    const fileInput = document.getElementById('image-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }


  const handleGenerate = useCallback(async (currentOptions: GenerationOptions) => {
    if (!currentOptions.prompt.trim()) {
      setError("Prompt cannot be empty.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResults([]);

    const apiOptions = {
        ...currentOptions,
        model: modelMapping[currentOptions.model],
    };

    try {
      const generatedResults = await generateImages(apiOptions, apiKey);
      setResults(generatedResults);
      if (generatedResults.length > 0) {
        onGenerationComplete({
          ...currentOptions,
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          previewImage: generatedResults[0].base64Image,
        });
      }
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [onGenerationComplete, apiKey]);
  
  const handleInitialGenerate = () => {
    handleGenerate(options);
  };

  const handleRefine = useCallback((basePrompt: string, refineInstruction: string) => {
    const refinedPrompt = `${basePrompt}, ${refineInstruction}`;
    const newOptions: GenerationOptions = { ...options, prompt: refinedPrompt };
    setOptions(newOptions);
    handleGenerate(newOptions);
  }, [options, handleGenerate]);
  

  const models: ImageModel[] = ['Imagen 3', 'Imagen 4', 'Imagen 4 Ultra', 'Imagen 4 Fast'];
  const imageSizes: ImageSize[] = ['1K', '2K'];
  const aspectRatios: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
  const numImagesOptions = [1, 2, 3, 4];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Control Panel */}
      <div className="lg:col-span-2 bg-gray-800/50 p-6 rounded-lg shadow-xl space-y-6 border border-gray-700 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
                <label htmlFor="prompt" className="block text-sm font-medium text-indigo-300 mb-2">
                    Prompt
                </label>
                <textarea
                    id="prompt"
                    rows={7}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="e.g., A futuristic city skyline at dusk, with flying cars and neon signs..."
                    value={options.prompt}
                    onChange={(e) => setOptions({ ...options, prompt: e.target.value })}
                    disabled={isLoading}
                />
            </div>
            <div>
                 <label htmlFor="image-upload" className="block text-sm font-medium text-indigo-300 mb-2">
                    Reference Image (Optional)
                </label>
                <input type="file" id="image-upload" className="hidden" onChange={handleFileChange} accept="image/*" disabled={isLoading} />
                {options.referenceImage ? (
                    <div className="relative group">
                        <img src={options.referenceImage} alt="Reference preview" className="w-full h-full object-cover rounded-md max-h-48" />
                        <button 
                            onClick={handleImageReset}
                            disabled={isLoading}
                            className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white"
                            aria-label="Remove reference image"
                        >
                            <ResetIcon className="w-5 h-5" />
                        </button>
                    </div>
                ) : (
                    <label htmlFor="image-upload" className={`flex flex-col items-center justify-center w-full h-full p-4 border-2 border-dashed border-gray-600 rounded-md text-center transition ${isLoading ? 'cursor-not-allowed bg-gray-800' : 'cursor-pointer hover:border-indigo-500 hover:bg-gray-800'}`}>
                        <UploadIcon className="w-8 h-8 text-gray-500 mb-2" />
                        <span className="text-sm text-gray-400">Click to upload image</span>
                        <p className="text-xs text-gray-500 mt-1">
                            Note: Not yet used by the API.
                        </p>
                    </label>
                )}
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">Model</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {models.map((model) => (
                <button
                  key={model}
                  onClick={() => setOptions({ ...options, model: model })}
                  disabled={isLoading}
                  className={`py-2 px-3 text-sm font-semibold rounded-md transition ${
                    options.model === model
                      ? 'bg-indigo-600 text-white ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {model}
                </button>
              ))}
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">Image Size</label>
            <div className="grid grid-cols-2 gap-2">
              {imageSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setOptions({ ...options, imageSize: size })}
                  disabled={isLoading}
                  className={`py-2 px-3 text-sm font-semibold rounded-md transition ${
                    options.imageSize === size
                      ? 'bg-indigo-600 text-white ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">Aspect Ratio</label>
            <div className="grid grid-cols-5 gap-2">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setOptions({ ...options, aspectRatio: ratio })}
                  disabled={isLoading}
                  className={`py-2 px-3 text-sm font-semibold rounded-md transition ${
                    options.aspectRatio === ratio
                      ? 'bg-indigo-600 text-white ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">Number of Images</label>
            <div className="grid grid-cols-4 gap-2">
              {numImagesOptions.map((num) => (
                <button
                  key={num}
                  onClick={() => setOptions({ ...options, numberOfImages: num })}
                  disabled={isLoading}
                  className={`py-2 px-3 text-sm font-semibold rounded-md transition ${
                    options.numberOfImages === num
                      ? 'bg-indigo-600 text-white ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-stretch space-x-4">
            <button
              onClick={handleInitialGenerate}
              disabled={isLoading}
              className="w-full flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:from-indigo-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {isLoading ? (
                <><SpinnerIcon className="animate-spin h-5 w-5 mr-3" /> Generating...</>
              ) : (
                <><SparklesIcon className="w-6 h-6 mr-2" /> Generate</>
              )}
            </button>
            <button
                onClick={handleFormReset}
                disabled={isLoading}
                title="Reset all options to default"
                className="flex items-center justify-center bg-gray-700 text-gray-300 font-semibold p-4 rounded-lg hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
                aria-label="Reset options"
            >
                <RefreshIcon className="w-6 h-6"/>
            </button>
        </div>
      </div>

      {/* Results Section */}
      <div className="lg:col-span-3">
        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {isLoading && <Spinner message="Conjuring pixels... this may take a moment." />}

        {results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {results.map((result) => (
              <ImageCard key={result.id} result={result} onRefine={handleRefine} onPreview={onPreview} isGenerating={isLoading}/>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Generator;


import React, { useState, useEffect, useCallback } from 'react';
import Generator from './components/Generator';
import History from './components/History';
import { HistoryItem, GenerationOptions } from './types';
import { SparklesIcon, HistoryIcon, CloseIcon } from './components/icons';

type Tab = 'generator' | 'history';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('generator');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [rerunOptions, setRerunOptions] = useState<GenerationOptions | null>(null);
  // Simplified API key state. This state is bound to the input and used directly for API calls.
  const [apiKey, setApiKey] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('imageGenHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
      // Load the API key from local storage on initial render
      const storedApiKey = localStorage.getItem('googleApiKey');
      if (storedApiKey) {
        setApiKey(storedApiKey);
      }
    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewImage(null);
      }
    };

    if (previewImage) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewImage]);


  const handleApiKeySave = () => {
    setSaveStatus('saving');
    // The "Save" button now only persists the current API key to local storage.
    localStorage.setItem('googleApiKey', apiKey);
    setTimeout(() => {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
    }, 500);
  };

  const handleGenerationComplete = useCallback((item: HistoryItem) => {
    setHistory(prevHistory => {
      const newHistory = [item, ...prevHistory];
      try {
        localStorage.setItem('imageGenHistory', JSON.stringify(newHistory));
      } catch (error) {
        console.error("Failed to save history to localStorage", error);
      }
      return newHistory;
    });
  }, []);

  const handleDeleteHistoryItem = useCallback((idToDelete: string) => {
    setHistory(prevHistory => {
        const newHistory = prevHistory.filter(item => item.id !== idToDelete);
        try {
            localStorage.setItem('imageGenHistory', JSON.stringify(newHistory));
        } catch (error) {
            console.error("Failed to update history in localStorage", error);
        }
        return newHistory;
    });
  }, []);

  const handleRerun = (options: GenerationOptions) => {
    setRerunOptions(options);
    setActiveTab('generator');
  };
  
  const handlePreview = (base64Image: string) => {
      setPreviewImage(base64Image);
  }

  const TabButton: React.FC<{ tabName: Tab; label: string; icon: React.ReactNode; }> = ({ tabName, label, icon }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`flex items-center space-x-2 px-6 py-3 font-semibold rounded-t-lg transition-colors duration-300 focus:outline-none ${
        activeTab === tabName
          ? 'bg-gray-800/60 text-indigo-300 border-b-2 border-indigo-500'
          : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <div className="p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            GYU IMAGE GENERATOR 2
          </h1>
        </header>
        
        <div className="mb-8 p-6 bg-gray-800/50 rounded-lg border border-gray-700">
            <div className="max-w-lg">
                <label htmlFor="api-key" className="block text-sm font-medium text-indigo-300 mb-2">
                    API Key
                </label>
                <div className="flex space-x-2">
                    <input
                        id="api-key"
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Enter your API Key"
                        className="flex-grow bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                    <button
                        onClick={handleApiKeySave}
                        disabled={saveStatus === 'saving'}
                        className={`flex items-center justify-center font-semibold px-4 py-2 rounded-md text-sm text-white transition-colors ${
                            saveStatus === 'saved' ? 'bg-green-600' : 'bg-green-700 hover:bg-green-600'
                        } disabled:bg-gray-500 disabled:cursor-not-allowed`}
                    >
                        {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : 'Save'}
                    </button>
                </div>
            </div>
        </div>

        <main>
          <div className="border-b border-gray-700 mb-8">
            <nav className="flex space-x-2">
              <TabButton tabName="generator" label="Generator" icon={<SparklesIcon className="w-5 h-5" />} />
              <TabButton tabName="history" label="History" icon={<HistoryIcon className="w-5 h-5" />} />
            </nav>
          </div>

          <div className="transition-opacity duration-500">
            {activeTab === 'generator' && (
              <Generator 
                onGenerationComplete={handleGenerationComplete} 
                rerunOptions={rerunOptions} 
                apiKey={apiKey} 
                onPreview={handlePreview}
              />
            )}
            {activeTab === 'history' && (
              <History history={history} onRerun={handleRerun} onDelete={handleDeleteHistoryItem} />
            )}
          </div>
        </main>
      </div>

      {previewImage && (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setPreviewImage(null)}
            role="dialog"
            aria-modal="true"
        >
            <div className="relative max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <img 
                    src={`data:image/jpeg;base64,${previewImage}`} 
                    alt="Image preview"
                    className="w-full h-full object-contain rounded-lg shadow-2xl"
                />
                <button
                    onClick={() => setPreviewImage(null)}
                    className="absolute -top-3 -right-3 bg-gray-800 text-white p-2 rounded-full hover:bg-gray-700 transition-colors"
                    aria-label="Close preview"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;

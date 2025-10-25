import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import Spinner from './Spinner';
import ZoomableImage from './ZoomableImage';
import { generatePrompts as defaultGeneratePrompts } from '../data/prompts';
import { PromptIcon } from './icons/PromptIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { usePrompts } from '../hooks/usePrompts';
import { CogIcon } from './icons/CogIcon';
import ManagePromptsModal from './ManagePromptsModal';

type DownloadFormat = 'png' | 'jpeg';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('png');

  const {
    prompts: availablePrompts, 
    addPrompt, 
    updatePrompt, 
    deletePrompt
  } = usePrompts('gemini-image-studio-generate-prompts', defaultGeneratePrompts);
  
  const isCustomPrompt = prompt && !availablePrompts.includes(prompt);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const imageData = await generateImage(prompt);
      setGeneratedImage(imageData);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPrompt = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPrompt = e.target.value;
    if (selectedPrompt) {
      setPrompt(selectedPrompt);
    }
  };
  
  const handleDownload = () => {
    if (!generatedImage) return;

    const imageSrc = `data:image/png;base64,${generatedImage}`;
    const image = new Image();
    image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(image, 0, 0);

        const mimeType = `image/${downloadFormat}`;
        const dataUrl = canvas.toDataURL(mimeType, downloadFormat === 'jpeg' ? 0.9 : undefined);
        
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `generated-image.${downloadFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    image.src = imageSrc;
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">Describe the image you want to create</h2>
            <p className="text-gray-400">Be as descriptive as possible for the best results.</p>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A photorealistic image of a cat wearing a tiny wizard hat..."
            className="w-full h-32 p-3 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-white"
            disabled={isLoading}
          />
          
          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-indigo-500"
          >
            {isLoading ? <Spinner /> : <SparklesIcon />}
            {isLoading ? 'Generating...' : 'Generate Image'}
          </button>

          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

          <div className="pt-2">
            <label htmlFor="prompt-select" className="block text-lg font-medium text-white mb-3">
              Feeling uninspired? Try one of these:
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-grow">
                <PromptIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                      id="prompt-select"
                      value={isCustomPrompt ? "custom" : prompt}
                      onChange={handleSelectPrompt}
                      className="w-full appearance-none pl-10 p-3 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-white"
                  >
                      <option value="" disabled={!isCustomPrompt}>Select a prompt idea...</option>
                        {availablePrompts.map((p, index) => (
                          <option key={index} value={p}>{p}</option>
                      ))}
                      {isCustomPrompt && <option value="custom" disabled>Custom Prompt</option>}
                  </select>
              </div>
              <button
                  onClick={() => setIsModalOpen(true)}
                  className="p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-indigo-500"
                  title="Manage Prompts"
              >
                  <CogIcon />
              </button>
            </div>
          </div>
        </div>

        <div className="relative aspect-square bg-gray-800/50 rounded-xl border border-gray-700 flex items-center justify-center">
          {isLoading && (
              <div className="flex flex-col items-center gap-4 text-gray-400">
                  <Spinner />
                  <p>Generating your masterpiece...</p>
              </div>
          )}
          {!isLoading && generatedImage && (
            <>
              <ZoomableImage src={`data:image/png;base64,${generatedImage}`} alt="Generated image" />
              <div className="absolute top-2 right-2 flex items-center gap-2 bg-gray-900/60 p-1.5 rounded-lg backdrop-blur-sm z-10">
                  <select
                      value={downloadFormat}
                      onChange={(e) => setDownloadFormat(e.target.value as DownloadFormat)}
                      className="bg-transparent text-white text-sm border-0 focus:ring-0 appearance-none cursor-pointer"
                  >
                      <option value="png" className="bg-gray-800">PNG</option>
                      <option value="jpeg" className="bg-gray-800">JPEG</option>
                  </select>
                  <button
                      onClick={handleDownload}
                      className="p-2 text-white hover:bg-white/20 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      title="Download Image"
                  >
                      <DownloadIcon />
                  </button>
              </div>
            </>
          )}
          {!isLoading && !generatedImage && (
            <div className="text-center text-gray-500">
              <SparklesIcon className="mx-auto h-12 w-12" />
              <p className="mt-2 text-sm">Your generated image will appear here.</p>
            </div>
          )}
        </div>
      </div>
      {isModalOpen && (
          <ManagePromptsModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Manage Generation Prompts"
              prompts={availablePrompts}
              addPrompt={addPrompt}
              updatePrompt={updatePrompt}
              deletePrompt={deletePrompt}
          />
      )}
    </>
  );
};

export default ImageGenerator;
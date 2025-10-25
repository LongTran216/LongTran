import React, { useState, useCallback } from 'react';
import FileUploader from './FileUploader';
import { editImage } from '../services/geminiService';
import Spinner from './Spinner';
import ZoomableImage from './ZoomableImage';
import { DownloadIcon } from './icons/DownloadIcon';
import { ImageIcon } from './icons/ImageIcon';
import { EditIcon } from './icons/EditIcon';
import { PromptIcon } from './icons/PromptIcon';
import { editPrompts as defaultEditPrompts } from '../data/prompts';
import { usePrompts } from '../hooks/usePrompts';
import ManagePromptsModal from './ManagePromptsModal';
import { CogIcon } from './icons/CogIcon';
import { SharpenIcon } from './icons/SharpenIcon';
import { RefreshIcon } from './icons/RefreshIcon';

type DownloadFormat = 'png' | 'jpeg';

const ImageEditor: React.FC = () => {
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [loadingAction, setLoadingAction] = useState<'edit' | 'sharpen' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('png');

  const {
    prompts: availablePrompts, 
    addPrompt, 
    updatePrompt, 
    deletePrompt
  } = usePrompts('gemini-image-studio-edit-prompts', defaultEditPrompts);

  const isCustomPrompt = prompt && !availablePrompts.includes(prompt);

  const handleFileSelect = useCallback((file: File) => {
    setOriginalImageFile(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setEditedImageUrl(null);
    setError(null);
  }, []);

  const handleEdit = async (editPrompt: string, action: 'edit' | 'sharpen') => {
    if (!originalImageFile) {
        setError('Please select an image.');
        return;
    }
    if (!editPrompt.trim()) {
        setError('Please enter a prompt.');
        return;
    }
    setLoadingAction(action);
    setError(null);
    try {
        const imageData = await editImage(editPrompt, originalImageFile);
        setEditedImageUrl(`data:image/png;base64,${imageData}`);
    } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
    } finally {
        setLoadingAction(null);
    }
  };

  const handleDownload = () => {
    if (!editedImageUrl) return;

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
        link.download = `edited-image.${downloadFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    image.src = editedImageUrl;
  };
  
  const handleSelectPrompt = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPrompt = e.target.value;
    if (selectedPrompt) {
      setPrompt(selectedPrompt);
    }
  };

  const handleStartOver = () => {
    setOriginalImageFile(null);
    setOriginalImageUrl(null);
    setEditedImageUrl(null);
    setPrompt('');
    setError(null);
  };

  if (!originalImageUrl) {
    return <FileUploader onFileSelect={handleFileSelect} />;
  }

  return (
    <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="relative aspect-square bg-gray-800/50 rounded-xl border border-gray-700">
                <h3 className="absolute top-2 left-3 text-sm font-medium text-white/80 bg-gray-900/50 px-2 py-1 rounded-md z-10">Original</h3>
                <button
                    onClick={handleStartOver}
                    className="absolute top-2 right-2 p-2 bg-gray-900/60 rounded-lg backdrop-blur-sm text-white hover:bg-white/20 transition-colors z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    title="Start Over"
                >
                    <RefreshIcon />
                </button>
                <ZoomableImage src={originalImageUrl} alt="Original image" />
            </div>
            <div className="relative aspect-square bg-gray-800/50 rounded-xl border border-gray-700 flex items-center justify-center">
                <h3 className="absolute top-2 left-3 text-sm font-medium text-white/80 bg-gray-900/50 px-2 py-1 rounded-md z-10">Edited</h3>
                {!!loadingAction && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20 rounded-xl">
                        <div className="flex flex-col items-center gap-4 text-gray-300">
                            <Spinner />
                            <p>Applying your edits...</p>
                        </div>
                    </div>
                )}
                {editedImageUrl && !loadingAction && (
                    <>
                        <ZoomableImage src={editedImageUrl} alt="Edited image" />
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
                 {!editedImageUrl && !loadingAction && (
                    <div className="text-center text-gray-500">
                        <ImageIcon className="mx-auto h-12 w-12" />
                        <p className="mt-2 text-sm">Your edited image will appear here.</p>
                    </div>
                )}
            </div>
        </div>
        
        <div className="max-w-4xl mx-auto space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">Describe what you want to change</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Add a cat sitting on the bench"
                    className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-white"
                    disabled={!!loadingAction}
                />
                 <div className="flex items-center gap-3">
                    <button
                        onClick={() => handleEdit('Sharpen the image, increase clarity and detail.', 'sharpen')}
                        disabled={!!loadingAction}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-500 disabled:bg-gray-700/50 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-indigo-500"
                    >
                        {loadingAction === 'sharpen' ? <Spinner /> : <SharpenIcon />}
                        {loadingAction === 'sharpen' ? 'Sharpening...' : 'Sharpen'}
                    </button>
                    <button
                        onClick={() => handleEdit(prompt, 'edit')}
                        disabled={!!loadingAction || !prompt.trim()}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-indigo-500"
                    >
                        {loadingAction === 'edit' ? <Spinner /> : <EditIcon />}
                        {loadingAction === 'edit' ? 'Editing...' : 'Apply Edit'}
                    </button>
                 </div>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            
            <div className="pt-4">
                 <label htmlFor="prompt-select" className="block text-lg font-medium text-white mb-3">
                    Not sure what to try? Get inspired:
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
        {isModalOpen && (
            <ManagePromptsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Manage Edit Prompts"
                prompts={availablePrompts}
                addPrompt={addPrompt}
                updatePrompt={updatePrompt}
                deletePrompt={deletePrompt}
            />
        )}
    </div>
  );
};

export default ImageEditor;
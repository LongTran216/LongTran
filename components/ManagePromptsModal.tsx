import React, { useState } from 'react';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';

interface ManagePromptsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  prompts: string[];
  addPrompt: (prompt: string) => void;
  updatePrompt: (index: number, newPrompt: string) => void;
  deletePrompt: (index: number) => void;
}

const ManagePromptsModal: React.FC<ManagePromptsModalProps> = ({
  isOpen,
  onClose,
  title,
  prompts,
  addPrompt,
  updatePrompt,
  deletePrompt,
}) => {
  const [newPrompt, setNewPrompt] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');

  if (!isOpen) return null;

  const handleAddPrompt = () => {
    if (newPrompt.trim()) {
      addPrompt(newPrompt.trim());
      setNewPrompt('');
    }
  };

  const startEditing = (index: number, text: string) => {
    setEditingIndex(index);
    setEditingText(text);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setEditingText('');
  };

  const saveEditing = () => {
    if (editingIndex !== null && editingText.trim()) {
      updatePrompt(editingIndex, editingText.trim());
    }
    cancelEditing();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 text-white rounded-xl shadow-2xl w-full max-w-lg border border-gray-700 m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700">
            <XIcon className="w-6 h-6"/>
          </button>
        </header>

        <div className="p-6 space-y-4">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={newPrompt}
                    onChange={(e) => setNewPrompt(e.target.value)}
                    placeholder="Add a new prompt idea..."
                    className="flex-grow p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddPrompt()}
                />
                <button 
                    onClick={handleAddPrompt}
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50"
                    disabled={!newPrompt.trim()}
                >
                    Add
                </button>
            </div>
          
            <div className="max-h-80 overflow-y-auto space-y-2 pr-2">
            {prompts.map((prompt, index) => (
              <div key={index} className="flex items-center justify-between gap-2 p-2 bg-gray-900/50 rounded-lg group">
                {editingIndex === index ? (
                  <>
                    <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-grow bg-transparent focus:outline-none ring-1 ring-indigo-500 rounded px-1"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && saveEditing()}
                    />
                    <div className="flex items-center gap-1">
                        <button onClick={saveEditing} className="p-1 hover:text-green-400"><CheckIcon /></button>
                        <button onClick={cancelEditing} className="p-1 hover:text-gray-400"><XIcon /></button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm flex-grow">{prompt}</p>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditing(index, prompt)} className="p-1 hover:text-indigo-400" title="Edit"><EditIcon /></button>
                      <button onClick={() => deletePrompt(index)} className="p-1 hover:text-red-400" title="Delete"><TrashIcon /></button>
                    </div>
                  </>
                )}
              </div>
            ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ManagePromptsModal;

import React, { useState, useCallback } from 'react';
import { Tool } from './types';
import ImageEditor from './components/ImageEditor';
import ImageGenerator from './components/ImageGenerator';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { EditIcon } from './components/icons/EditIcon';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>(Tool.EDIT);

  const renderTool = useCallback(() => {
    switch (activeTool) {
      case Tool.EDIT:
        return <ImageEditor />;
      case Tool.GENERATE:
        return <ImageGenerator />;
      default:
        return <ImageEditor />;
    }
  }, [activeTool]);

  const TabButton: React.FC<{ tool: Tool; label: string; icon: React.ReactNode; }> = ({ tool, label, icon }) => (
    <button
      onClick={() => setActiveTool(tool)}
      className={`flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-indigo-500 ${
        activeTool === tool
          ? 'bg-indigo-600 text-white shadow-md'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-2xl font-bold text-white tracking-tight mb-4 sm:mb-0">
            Gemini <span className="text-indigo-400">Image Studio</span>
          </h1>
          <nav className="flex items-center gap-2 bg-gray-800 p-1.5 rounded-xl">
            <TabButton tool={Tool.EDIT} label="Edit Image" icon={<EditIcon />} />
            <TabButton tool={Tool.GENERATE} label="Generate Image" icon={<SparklesIcon />} />
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTool()}
      </main>
    </div>
  );
};

export default App;

import React, { useState, useRef, useCallback } from 'react';
import { ZoomInIcon } from './icons/ZoomInIcon';
import { ZoomOutIcon } from './icons/ZoomOutIcon';
import { ResetZoomIcon } from './icons/ResetZoomIcon';

interface ZoomableImageProps {
  src: string;
  alt: string;
}

const ZoomableImage: React.FC<ZoomableImageProps> = ({ src, alt }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const MAX_SCALE = 5;
  const MIN_SCALE = 1;

  const resetTransform = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (scale <= 1) return;
    e.preventDefault();
    isPanning.current = true;
    startPos.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    if(containerRef.current) {
        containerRef.current.style.cursor = 'grabbing';
    }
  }, [position, scale]);

  const handleMouseUp = useCallback(() => {
    isPanning.current = false;
    if(containerRef.current) {
      if (scale > 1) {
        containerRef.current.style.cursor = 'grab';
      } else {
        containerRef.current.style.cursor = 'default';
      }
    }
  }, [scale]);
  
  const handleMouseLeave = useCallback(() => {
    isPanning.current = false;
     if(containerRef.current) {
        if (scale > 1) {
          containerRef.current.style.cursor = 'grab';
        } else {
          containerRef.current.style.cursor = 'default';
        }
    }
  }, [scale]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning.current || scale === 1) return;
    const newX = e.clientX - startPos.current.x;
    const newY = e.clientY - startPos.current.y;
    setPosition({ x: newX, y: newY });
  }, [scale]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * -0.005;
    const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale + delta));
    
    if (newScale <= MIN_SCALE) {
        resetTransform();
    } else {
        setScale(newScale);
    }
  }, [scale, resetTransform]);
  
  const zoom = useCallback((direction: 'in' | 'out') => {
    const factor = 1.2;
    const newScale = direction === 'in' 
        ? Math.min(MAX_SCALE, scale * factor)
        : Math.max(MIN_SCALE, scale / factor);
    
    if (newScale <= MIN_SCALE) {
        resetTransform();
    } else {
        setScale(newScale);
    }
  }, [scale, resetTransform]);
  
  const getCursor = () => {
    if (scale > 1) return 'grab';
    return 'default';
  }

  return (
    <div 
        ref={containerRef}
        className="w-full h-full overflow-hidden relative"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        onWheel={handleWheel}
        style={{ cursor: getCursor() }}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-contain transition-transform duration-100 ease-out"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transformOrigin: 'center center',
          willChange: 'transform',
          pointerEvents: 'none' // To let parent div handle mouse events
        }}
        draggable="false"
      />
      <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-gray-900/60 p-1.5 rounded-lg backdrop-blur-sm">
        <button onClick={() => zoom('out')} disabled={scale <= MIN_SCALE} className="p-1 text-white rounded-md hover:bg-white/20 disabled:text-gray-500 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ZoomOutIcon className="w-5 h-5" />
        </button>
        <button onClick={resetTransform} disabled={scale === 1 && position.x === 0 && position.y === 0} className="p-1 text-white rounded-md hover:bg-white/20 disabled:text-gray-500 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ResetZoomIcon className="w-5 h-5" />
        </button>
        <button onClick={() => zoom('in')} disabled={scale >= MAX_SCALE} className="p-1 text-white rounded-md hover:bg-white/20 disabled:text-gray-500 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ZoomInIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ZoomableImage;

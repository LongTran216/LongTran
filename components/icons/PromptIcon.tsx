import React from 'react';

export const PromptIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className || "h-5 w-5"}
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M10 3a1 1 0 00-1 1v.217l-1.121.801A5.002 5.002 0 006 8c0 1.936.985 3.655 2.486 4.626l.16.107a.5.5 0 01.037.838l-.487.324A1.5 1.5 0 008.5 15.5h3a1.5 1.5 0 001.274-2.104l-.487-.324a.5.5 0 01.037-.838l.16-.107A4.98 4.98 0 0014 8a5.002 5.002 0 00-2.879-4.782L11 4.217V4a1 1 0 00-1-1zM9 16.5a1 1 0 112 0 1 1 0 01-2 0z"
      clipRule="evenodd"
    />
  </svg>
);

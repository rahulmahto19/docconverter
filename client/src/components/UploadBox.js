import React, { useRef, useState } from 'react';

const UploadBox = ({ onFileSelect, accept }) => {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFileSelect(files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onFileSelect(files);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
        isDragOver
          ? 'border-blue-500 bg-blue-50 scale-105 shadow-lg'
          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
    >
      <div className={`text-7xl mb-6 transition-transform duration-300 text-blue-500 ${isDragOver ? 'scale-110' : ''}`}>
        <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <p className="text-xl mb-3 font-medium text-gray-700">
        {isDragOver ? 'Drop your files here!' : 'Drag & drop your files here'}
      </p>
      <p className="text-gray-500 mb-4">or click to browse your computer</p>
      <div className="text-sm text-gray-400">
        Supported formats: {accept.replace(/\./g, '').toUpperCase()}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept={accept}
        multiple
      />
    </div>
  );
};

export default UploadBox;
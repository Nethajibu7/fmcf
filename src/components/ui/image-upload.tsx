import React, { useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { Button } from './button';

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (file: File | null) => void;
  onImageRemove?: () => void;
  className?: string;
  disabled?: boolean;
  uploading?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  currentImage,
  onImageChange,
  onImageRemove,
  className = "w-20 h-20",
  disabled = false,
  uploading = false
}) => {
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageChange(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <div
      className={`${className} relative rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden border-2 transition-all duration-300 ease-in-out ${
        dragOver 
          ? 'border-primary scale-105 shadow-lg shadow-primary/25 bg-gradient-to-br from-primary/10 to-primary/20' 
          : 'border-border/40 hover:border-primary/60 hover:shadow-md'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer group'}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {currentImage ? (
        <>
          <img 
            src={currentImage} 
            alt="Venture logo"
            className="w-full h-full object-cover"
          />
          {!disabled && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 ease-in-out">
              <div className="flex gap-3 items-center">
                <label htmlFor="image-upload" className="cursor-pointer">
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
                      <span className="text-white text-xs font-medium">Uploading...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-200">
                      <Camera className="h-6 w-6 text-white" />
                      <span className="text-white text-xs font-medium">Change</span>
                    </div>
                  )}
                </label>
                {onImageRemove && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onImageRemove}
                    className="h-10 w-10 p-2 text-white hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-all duration-200"
                    disabled={uploading}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <label htmlFor="image-upload" className={`cursor-pointer flex flex-col items-center justify-center w-full h-full text-white transition-all duration-200 ${!disabled ? 'group-hover:scale-105' : ''}`}>
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
              <span className="text-xs font-medium">Uploading...</span>
            </div>
          ) : (
            <>
              <Upload className="h-8 w-8 mb-2 transition-transform duration-200 group-hover:scale-110" />
              <span className="text-sm font-medium">Drop files here</span>
              <span className="text-xs opacity-75 mt-1">or click to browse</span>
            </>
          )}
        </label>
      )}
      
      <input
        id="image-upload"
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || uploading}
      />
    </div>
  );
};
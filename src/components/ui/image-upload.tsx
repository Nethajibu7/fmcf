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
      className={`${className} relative rounded-2xl bg-gray-900 flex items-center justify-center overflow-hidden border-2 ${
        dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
      }`}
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
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <div className="flex gap-2">
                <label htmlFor="image-upload" className="cursor-pointer">
                  {uploading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  ) : (
                    <Camera className="h-6 w-6 text-white hover:text-blue-300" />
                  )}
                </label>
                {onImageRemove && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onImageRemove}
                    className="h-6 w-6 p-0 text-white hover:text-red-300"
                    disabled={uploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center justify-center w-full h-full text-white">
          {uploading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
          ) : (
            <>
              <Upload className="h-6 w-6 mb-1" />
              <span className="text-xs">Upload</span>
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
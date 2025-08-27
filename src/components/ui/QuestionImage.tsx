/**
 * FarGuesser Lite - Question Image Component
 */

import React, { useState } from 'react';

interface QuestionImageProps {
  src: string;
  alt: string;
}

export const QuestionImage: React.FC<QuestionImageProps> = ({ src, alt }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  
  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };
  
  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };
  
  return (
    <div className="image-container" role="img" aria-describedby="question-title">
      {isLoading && (
        <div className="image-loading" aria-hidden="true">
          <div className="loading-spinner"></div>
          <span className="loading-text">Loading image...</span>
        </div>
      )}
      
      {hasError && (
        <div className="image-error" aria-hidden="true">
          <div className="error-icon">🖼️</div>
          <span className="error-text">Image unavailable</span>
        </div>
      )}
      
      <img
        className={`question-image ${isLoading ? 'loading' : ''} ${hasError ? 'error' : ''}`}
        src={src}
        alt={alt}
        onLoad={handleImageLoad}
        onError={handleImageError}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        style={{ display: hasError ? 'none' : 'block' }}
      />
    </div>
  );
};

/**
 * FarGuesser Lite - Loading Screen Component
 */

import React from 'react';

export const LoadingScreen: React.FC = () => {
  return (
    <section className="loading-screen" aria-label="Loading game content">
      <div className="loading-content">
        <div className="loading-spinner-large" aria-hidden="true">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        
        <div className="loading-text">
          <h2>Loading Game...</h2>
          <p>Preparing your questions</p>
        </div>
        
        <div className="loading-progress" role="progressbar" aria-label="Loading progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

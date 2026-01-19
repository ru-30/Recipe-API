import React from 'react';

// Hero Component
export const Hero: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-5xl font-bold mb-4">Discover Delicious Recipes</h1>
        <p className="text-xl opacity-90">Explore thousands of recipes from around the world</p>
      </div>
    </div>
  );
};
import React from 'react';

// Footer Component
export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-orange-500 mb-2">RecipeHub</h2>
          <p className="text-gray-400">Discover delicious recipes from around the world</p>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700">
          <p className="text-center text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} RecipeHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
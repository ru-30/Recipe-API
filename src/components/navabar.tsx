import React from 'react';

// Navbar Component
export const Navbar: React.FC = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <h1 className="text-3xl font-bold text-orange-600">RecipeHub</h1>
          </div>
        </div>
      </div>
    </nav>
  );
};
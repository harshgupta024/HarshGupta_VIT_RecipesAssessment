import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { XMarkIcon, ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import StarRating from './StarRating';

const RecipeDrawer = ({ recipe, isOpen, onClose }) => {
  const [isTimeExpanded, setIsTimeExpanded] = useState(false);

  if (!recipe) return null;

  const formatTime = (minutes) => {
    if (!minutes) return 'N/A';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const truncateText = (text, maxLength = 200) => {
    if (!text) return 'No description available';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const renderNutrients = () => {
    if (!recipe.nutrients) {
      return <p className="text-gray-500 italic">Nutrition information not available</p>;
    }

    const nutrients = [
      { key: 'calories', label: 'Calories' },
      { key: 'carbohydrateContent', label: 'Carbohydrates' },
      { key: 'cholesterolContent', label: 'Cholesterol' },
      { key: 'fiberContent', label: 'Fiber' },
      { key: 'proteinContent', label: 'Protein' },
      { key: 'saturatedFatContent', label: 'Saturated Fat' },
      { key: 'sodiumContent', label: 'Sodium' },
      { key: 'sugarContent', label: 'Sugar' },
      { key: 'fatContent', label: 'Total Fat' },
    ];

    return (
      <div className="grid grid-cols-2 gap-3">
        {nutrients.map(({ key, label }) => (
          <div key={key} className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-700">{label}:</span>
            <span className="text-sm text-gray-600">
              {recipe.nutrients[key] || 'N/A'}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      {/* Drawer */}
      <div className="fixed inset-0 flex">
        <div className="flex-1" onClick={onClose} />
        
        <Dialog.Panel className="w-full max-w-md bg-white shadow-xl h-full overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <Dialog.Title className="text-lg font-semibold text-gray-900 mb-2">
                  {recipe.title}
                </Dialog.Title>
                <p className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-full inline-block">
                  {recipe.cuisine || 'Unknown Cuisine'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="ml-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close drawer"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* Rating */}
            <div className="mb-6">
              <StarRating rating={recipe.rating} size="md" />
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description:</h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                {truncateText(recipe.description)}
              </p>
            </div>

            {/* Time Information */}
            <div className="mb-6">
              <button
                onClick={() => setIsTimeExpanded(!isTimeExpanded)}
                className="flex items-center justify-between w-full text-left"
              >
                <h3 className="font-semibold text-gray-900">
                  Total Time: {formatTime(recipe.total_time)}
                </h3>
                {(recipe.prep_time || recipe.cook_time) && (
                  <>
                    {isTimeExpanded ? (
                      <ChevronDownIcon className="h-4 w-4 text-gray-500" />
                    ) : (
                      <ChevronRightIcon className="h-4 w-4 text-gray-500" />
                    )}
                  </>
                )}
              </button>

              {isTimeExpanded && (recipe.prep_time || recipe.cook_time) && (
                <div className="mt-3 ml-4 space-y-2">
                  {recipe.prep_time && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Prep Time:</span>
                      <span className="font-medium">{formatTime(recipe.prep_time)}</span>
                    </div>
                  )}
                  {recipe.cook_time && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Cook Time:</span>
                      <span className="font-medium">{formatTime(recipe.cook_time)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Servings */}
            {recipe.serves && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Serves:</h3>
                <p className="text-gray-700">{recipe.serves}</p>
              </div>
            )}

            {/* Nutrition */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Nutrition Information</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                {renderNutrients()}
              </div>
            </div>

            {/* Recipe ID (for debugging) */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">Recipe ID: {recipe.id}</p>
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default RecipeDrawer;

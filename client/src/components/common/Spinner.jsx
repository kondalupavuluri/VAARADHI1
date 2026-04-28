import React from 'react';

const Spinner = ({ size = 'md', color = 'leaf', fullPage = false }) => {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-3', lg: 'w-12 h-12 border-4' };
  const colors = { leaf: 'border-leaf-500', earth: 'border-earth-400', white: 'border-white' };

  const spinner = (
    <div
      className={`${sizes[size]} ${colors[color]} border-t-transparent rounded-full animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center flex-col gap-3">
        {spinner}
        <p className="text-leaf-600 font-semibold text-sm">Loading...</p>
      </div>
    );
  }

  return spinner;
};

export const SkeletonCard = () => (
  <div className="card animate-pulse">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-12 h-12 rounded-full shimmer" />
      <div className="flex-1">
        <div className="h-4 shimmer rounded mb-2 w-3/4" />
        <div className="h-3 shimmer rounded w-1/2" />
      </div>
    </div>
    <div className="space-y-2">
      <div className="h-3 shimmer rounded w-full" />
      <div className="h-3 shimmer rounded w-5/6" />
    </div>
    <div className="flex gap-2 mt-4">
      <div className="h-6 shimmer rounded-full w-16" />
      <div className="h-6 shimmer rounded-full w-20" />
    </div>
  </div>
);

export default Spinner;

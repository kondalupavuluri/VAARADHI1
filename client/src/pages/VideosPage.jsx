import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchYouTubeVideos, getVideoUrl } from '../services/youtube.service';
import { Play, Search, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const FARMER_CATEGORIES = [
  { label: 'All', query: 'modern farming techniques India' },
  { label: 'Organic', query: 'organic farming India hindi' },
  { label: 'Irrigation', query: 'drip irrigation farming India' },
  { label: 'Pest Control', query: 'crop pest control India' },
  { label: 'Machinery', query: 'farm machinery tractor India' },
];

const LABOR_CATEGORIES = [
  { label: 'All', query: 'farm labour skills India' },
  { label: 'Harvesting', query: 'harvesting techniques agriculture India' },
  { label: 'Tractor', query: 'tractor operation skills India' },
  { label: 'Safety', query: 'farm safety pesticide India' },
  { label: 'Tools', query: 'farm tools usage India' },
];

const VideoCard = ({ video }) => {
  const [imgErr, setImgErr] = useState(false);

  return (
    <a
      href={getVideoUrl(video.id)}
      target="_blank"
      rel="noopener noreferrer"
      className="card-hover block group"
    >
      <div className="relative rounded-xl overflow-hidden mb-3 aspect-video bg-gray-100">
        {!imgErr ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <Play className="w-8 h-8 text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>
        {video.duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {video.duration}
          </span>
        )}
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 text-sm leading-snug line-clamp-2">{video.title}</h3>
          <p className="text-gray-400 text-xs mt-1">{video.channel}</p>
          {video.views && (
            <p className="text-gray-400 text-xs">{video.views} views</p>
          )}
        </div>
        <ExternalLink className="w-3.5 h-3.5 text-gray-300 flex-shrink-0 mt-0.5" />
      </div>
    </a>
  );
};

const VideoSkeleton = () => (
  <div className="card animate-pulse">
    <div className="aspect-video bg-gray-100 rounded-xl shimmer mb-3" />
    <div className="h-4 shimmer rounded w-4/5 mb-1" />
    <div className="h-3 shimmer rounded w-2/5" />
  </div>
);

const VideosPage = () => {
  const { role } = useAuth();
  const categories = role === 'farmer' ? FARMER_CATEGORIES : LABOR_CATEGORIES;
  const [selectedCat, setSelectedCat] = useState(0);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customSearch, setCustomSearch] = useState('');
  const [searching, setSearching] = useState(false);

  const load = async (query) => {
    setLoading(true);
    try {
      const vids = await fetchYouTubeVideos(query, 6);
      setVideos(vids);
    } catch (e) {
      toast.error('Could not load videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(categories[selectedCat].query);
  }, [selectedCat, role]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!customSearch.trim()) return;
    setSearching(true);
    await load(`${customSearch} farming India`);
    setSearching(false);
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className={`${role === 'farmer' ? 'hero-gradient' : 'bg-gradient-to-br from-red-600 to-red-500'} px-4 pt-6 pb-8`}>
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-white">
            {role === 'farmer' ? 'Expert Farming Videos' : 'Skill Training Videos'}
          </h1>
          <p className="text-white/70 text-xs">Learn from agriculture experts</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={customSearch}
              onChange={e => setCustomSearch(e.target.value)}
              placeholder="Search farming videos..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary py-2 px-4 text-sm" disabled={searching}>
            {searching ? '...' : 'Search'}
          </button>
        </form>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
          {categories.map((cat, i) => (
            <button
              key={i}
              onClick={() => { setSelectedCat(i); setCustomSearch(''); }}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                selectedCat === i && !customSearch
                  ? 'bg-leaf-500 text-white border-leaf-500'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 gap-4">
          {loading
            ? Array(4).fill(0).map((_,i) => <VideoSkeleton key={i} />)
            : videos.length === 0
              ? (
                <div className="text-center py-12">
                  <Play className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500 font-semibold">No videos found</p>
                  <p className="text-gray-400 text-xs mt-1">Try a different search term</p>
                </div>
              )
              : videos.map((video, i) => <VideoCard key={i} video={video} />)
          }
        </div>

        <p className="text-center text-xs text-gray-400 pb-2">
          Videos open in YouTube. Verify information with local experts.
        </p>
      </div>
    </div>
  );
};

export default VideosPage;

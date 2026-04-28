const YT_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

const FALLBACK_VIDEOS = {
  farmer: [
    { id: 'dQw4w9WgXcQ', title: 'Modern Farming Techniques 2024', channel: 'Krishi Channel', views: '2.3M', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '12:34' },
    { id: 'dQw4w9WgXcQ', title: 'Organic Farming for High Yield', channel: 'Agri India', views: '1.8M', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '18:22' },
    { id: 'dQw4w9WgXcQ', title: 'Drip Irrigation System Setup', channel: 'Smart Kisan', views: '956K', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '9:45' },
    { id: 'dQw4w9WgXcQ', title: 'Crop Disease Identification', channel: 'Farm Doctor', views: '1.2M', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '15:10' },
  ],
  labor: [
    { id: 'dQw4w9WgXcQ', title: 'Tractor Operation Skills', channel: 'Skill India', views: '3.1M', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '22:18' },
    { id: 'dQw4w9WgXcQ', title: 'Safe Pesticide Application', channel: 'Krishi Vigyan', views: '780K', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '11:30' },
    { id: 'dQw4w9WgXcQ', title: 'Harvesting Techniques', channel: 'Agri Skills', views: '2.0M', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '16:45' },
    { id: 'dQw4w9WgXcQ', title: 'Farm Safety Best Practices', channel: 'Safe Work', views: '540K', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', duration: '8:55' },
  ],
};

export const fetchYouTubeVideos = async (query, maxResults = 6) => {
  if (!YT_API_KEY) {
    console.warn('YouTube API key not set. Using fallback videos.');
    const type = query.toLowerCase().includes('skill') || query.toLowerCase().includes('labor') ? 'labor' : 'farmer';
    return FALLBACK_VIDEOS[type] || FALLBACK_VIDEOS.farmer;
  }

  try {
    const searchQuery = encodeURIComponent(`${query} farming India hindi`);
    const res = await fetch(
      `${BASE_URL}/search?part=snippet&q=${searchQuery}&type=video&maxResults=${maxResults}&regionCode=IN&key=${YT_API_KEY}`
    );

    if (!res.ok) throw new Error('YouTube API error');
    const data = await res.json();

    if (!data.items?.length) throw new Error('No videos found');

    return data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
      publishedAt: item.snippet.publishedAt,
    }));
  } catch (error) {
    console.warn('YouTube API failed:', error.message);
    const type = query.toLowerCase().includes('skill') ? 'labor' : 'farmer';
    return FALLBACK_VIDEOS[type] || FALLBACK_VIDEOS.farmer;
  }
};

export const getVideoUrl = (videoId) =>
  `https://www.youtube.com/watch?v=${videoId}`;

export const getEmbedUrl = (videoId) =>
  `https://www.youtube.com/embed/${videoId}`;

import React, { useState, useEffect, useRef } from 'react';
import { useGeolocation } from '../hooks';
import { useAuth } from '../context/AuthContext';
import { MapPin, Phone, Clock, Navigation, AlertCircle } from 'lucide-react';

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Fallback center data when API not available
const FALLBACK_CENTERS = [
  { name: 'Krishi Vigyan Kendra', address: 'District Agricultural Office', type: 'KVK', phone: '1800-180-1551', distance: '2.3 km', hours: 'Mon–Sat, 9am–5pm' },
  { name: 'Primary Agriculture Credit Society', address: 'Village Panchayat Area', type: 'PACS', phone: '1800-180-1551', distance: '3.7 km', hours: 'Mon–Fri, 10am–4pm' },
  { name: 'Soil Testing Laboratory', address: 'State Agriculture Department', type: 'Lab', phone: '1800-200-7174', distance: '5.1 km', hours: 'Mon–Sat, 9am–6pm' },
  { name: 'Agri Input Store', address: 'Main Market Road', type: 'Store', phone: null, distance: '1.2 km', hours: 'Daily, 8am–8pm' },
  { name: 'Pradhan Mantri Kisan Seva Kendra', address: 'Block Office Area', type: 'PMKSK', phone: '155261', distance: '6.8 km', hours: 'Mon–Sat, 9am–5pm' },
];

const LABOR_CENTERS = [
  { name: 'ITI Agricultural Training', address: 'Near District HQ', type: 'Training', phone: '1800-123-4567', distance: '4.2 km', hours: 'Mon–Sat, 8am–5pm' },
  { name: 'Skill India Centre', address: 'Town Hall Road', type: 'Skill Dev', phone: '1800-123-9626', distance: '2.8 km', hours: 'Mon–Fri, 9am–6pm' },
  { name: 'MNREGA Office', address: 'Gram Panchayat Building', type: 'MNREGA', phone: null, distance: '1.5 km', hours: 'Mon–Fri, 10am–5pm' },
  { name: 'Labour Welfare Board', address: 'District Collectorate', type: 'Labour', phone: '1800-233-0555', distance: '7.1 km', hours: 'Mon–Fri, 10am–5pm' },
];

const typeColors = {
  KVK: 'badge-green',
  PACS: 'badge-blue',
  Lab: 'badge-amber',
  Store: 'badge-green',
  PMKSK: 'badge-blue',
  Training: 'badge-green',
  'Skill Dev': 'badge-blue',
  MNREGA: 'badge-amber',
  Labour: 'badge-blue',
};

const CenterCard = ({ center, onNavigate }) => (
  <div className="card-hover">
    <div className="flex items-start justify-between mb-2">
      <div className="flex-1">
        <h3 className="font-bold text-gray-800 text-sm">{center.name}</h3>
        <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
          <MapPin className="w-3 h-3" /> {center.address}
        </p>
      </div>
      <span className={`badge ${typeColors[center.type] || 'badge-blue'} text-[10px] ml-2 flex-shrink-0`}>
        {center.type}
      </span>
    </div>

    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
      {center.distance && (
        <span className="flex items-center gap-1">
          <Navigation className="w-3 h-3 text-leaf-500" /> {center.distance}
        </span>
      )}
      {center.hours && (
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-sky-500" /> {center.hours}
        </span>
      )}
    </div>

    <div className="flex gap-2">
      {center.phone && (
        <a
          href={`tel:${center.phone}`}
          className="flex items-center gap-1 text-xs font-semibold text-leaf-600 bg-leaf-50 px-3 py-1.5 rounded-lg"
        >
          <Phone className="w-3 h-3" /> Call
        </a>
      )}
      <button
        onClick={() => onNavigate(center)}
        className="flex items-center gap-1 text-xs font-semibold text-sky-600 bg-sky-50 px-3 py-1.5 rounded-lg"
      >
        <Navigation className="w-3 h-3" /> Navigate
      </button>
    </div>
  </div>
);

const NearbyPage = () => {
  const { role } = useAuth();
  const { location, loading: geoLoading } = useGeolocation();
  const mapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [activeTab, setActiveTab] = useState('list');

  const centers = role === 'farmer' ? FALLBACK_CENTERS : LABOR_CENTERS;

  useEffect(() => {
    if (!MAPS_KEY || !location || activeTab !== 'map') return;

    const loadMap = async () => {
      try {
        if (!window.google) {
          const script = document.createElement('script');
          script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_KEY}&libraries=places`;
          script.async = true;
          script.onerror = () => setMapError(true);
          script.onload = () => initMap();
          document.head.appendChild(script);
        } else {
          initMap();
        }
      } catch (e) {
        setMapError(true);
      }
    };

    const initMap = () => {
      try {
        if (!mapRef.current) return;
        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: location.lat, lng: location.lng },
          zoom: 13,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        // User location marker
        new window.google.maps.Marker({
          position: { lat: location.lat, lng: location.lng },
          map,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#279649',
            fillOpacity: 1,
            strokeColor: '#fff',
            strokeWeight: 2,
          },
          title: 'Your Location',
        });

        // Search nearby agricultural centers
        const service = new window.google.maps.places.PlacesService(map);
        const types = role === 'farmer'
          ? ['agricultural_establishment', 'government_office']
          : ['university', 'school', 'local_government_office'];

        service.nearbySearch({
          location: { lat: location.lat, lng: location.lng },
          radius: 10000,
          keyword: role === 'farmer' ? 'krishi kendra agricultural' : 'skill training labor',
        }, (results, status) => {
          if (status === 'OK' && results) {
            results.slice(0, 8).forEach(place => {
              new window.google.maps.Marker({
                position: place.geometry.location,
                map,
                title: place.name,
                icon: {
                  url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
                },
              });
            });
          }
        });

        setMapLoaded(true);
      } catch (e) {
        setMapError(true);
      }
    };

    loadMap();
  }, [location, activeTab, role]);

  const handleNavigate = (center) => {
    const query = encodeURIComponent(center.name + ' ' + center.address);
    if (location) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&origin=${location.lat},${location.lng}&destination=${query}`,
        '_blank'
      );
    } else {
      window.open(`https://www.google.com/maps/search/${query}`, '_blank');
    }
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className={`${role === 'farmer' ? 'hero-gradient' : 'bg-gradient-to-br from-sky-600 to-sky-500'} px-4 pt-6 pb-8`}>
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-white">
            {role === 'farmer' ? 'Nearby Agri Centers' : 'Training Centers'}
          </h1>
          <p className="text-white/70 text-xs">Services near your location</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        {/* Tab Toggle */}
        <div className="bg-gray-100 rounded-xl p-1 flex">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'list' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}
          >
            List View
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'map' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}
          >
            Map View
          </button>
        </div>

        {/* Location Status */}
        {geoLoading && (
          <div className="card flex items-center gap-2 text-sm text-gray-500">
            <div className="spinner w-4 h-4" />
            Detecting your location...
          </div>
        )}

        {/* Map View */}
        {activeTab === 'map' && (
          <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100">
            {!MAPS_KEY || mapError ? (
              <div className="h-64 bg-gray-100 flex flex-col items-center justify-center gap-2">
                <AlertCircle className="w-8 h-8 text-gray-300" />
                <p className="text-gray-400 text-sm font-semibold">Map not available</p>
                <p className="text-gray-400 text-xs">Set VITE_GOOGLE_MAPS_API_KEY to enable</p>
                <a
                  href={`https://www.google.com/maps/search/agricultural+center+near+me`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs py-1.5 px-3 mt-1"
                >
                  Open Google Maps
                </a>
              </div>
            ) : (
              <div ref={mapRef} className="h-64 w-full" />
            )}
          </div>
        )}

        {/* List View */}
        {activeTab === 'list' && (
          <>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <MapPin className="w-3 h-3 text-leaf-500" />
              <span>
                {location ? `Near ${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°` : 'Location not detected'}
                {!MAPS_KEY && ' • Demo data'}
              </span>
            </div>

            {centers.map((center, i) => (
              <CenterCard key={i} center={center} onNavigate={handleNavigate} />
            ))}

            {/* Helpline */}
            <div className="card bg-leaf-50 border-leaf-100">
              <h3 className="font-bold text-leaf-800 text-sm mb-2">🌾 Kisan Call Centre</h3>
              <p className="text-leaf-600 text-xs mb-3">Free agricultural helpline — get expert advice in your language</p>
              <a href="tel:1800-180-1551" className="flex items-center gap-2 text-sm font-bold text-leaf-700">
                <Phone className="w-4 h-4" /> 1800-180-1551 (Toll Free)
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NearbyPage;

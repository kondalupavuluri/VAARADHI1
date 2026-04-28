import React, { useEffect, useState } from 'react';
import { useGeolocation } from '../../hooks';
import { fetchWeather, getWeatherIconUrl } from '../../services/weather.service';
import { Cloud, Wind, Droplets, AlertCircle } from 'lucide-react';
import { SkeletonCard } from './Spinner';

const WeatherWidget = () => {
  const { location, loading: geoLoading } = useGeolocation();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!geoLoading && location) {
      fetchWeather(location.lat, location.lng)
        .then(data => {
          setWeather(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [location, geoLoading]);

  if (loading || geoLoading) return <SkeletonCard />;

  if (error && !weather) {
    return (
      <div className="card flex items-center gap-2 text-red-500 text-sm">
        <AlertCircle className="w-4 h-4" />
        Weather unavailable
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="card bg-gradient-to-br from-sky-500 to-sky-700 text-white overflow-hidden relative">
      {weather.isFallback && (
        <div className="absolute top-2 right-2 text-xs bg-white/20 rounded-full px-2 py-0.5">Demo</div>
      )}

      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sky-100 text-xs font-semibold uppercase tracking-wide">Weather</p>
          <h3 className="text-xl font-black">{weather.city}</h3>
          <p className="text-3xl font-black mt-1">{weather.temperature}°C</p>
          <p className="text-sky-100 text-sm capitalize">{weather.description}</p>
        </div>
        <img
          src={getWeatherIconUrl(weather.icon)}
          alt={weather.description}
          className="w-16 h-16 -mt-2"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Stats */}
      <div className="flex gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <Droplets className="w-3.5 h-3.5 text-sky-200" />
          <span className="text-sm">{weather.humidity}%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 text-sky-200" />
          <span className="text-sm">{weather.wind_speed} km/h</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Cloud className="w-3.5 h-3.5 text-sky-200" />
          <span className="text-sm">Feels {weather.feels_like}°C</span>
        </div>
      </div>

      {/* 5-day forecast */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {weather.forecast.map((day, i) => (
          <div key={i} className="flex-shrink-0 flex flex-col items-center bg-white/15 rounded-xl px-3 py-2 min-w-[60px]">
            <span className="text-[10px] font-semibold text-sky-100">{day.day}</span>
            <img
              src={getWeatherIconUrl(day.icon)}
              alt={day.description}
              className="w-8 h-8"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <span className="text-xs font-bold">{day.temp_max}°</span>
            <span className="text-[10px] text-sky-200">{day.temp_min}°</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeatherWidget;

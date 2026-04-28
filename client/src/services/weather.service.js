const WEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const FALLBACK_WEATHER = {
  city: 'Your Location',
  temperature: 28,
  feels_like: 30,
  description: 'Partly cloudy',
  humidity: 65,
  wind_speed: 12,
  icon: '02d',
  forecast: [
    { day: 'Today', temp_max: 30, temp_min: 22, description: 'Partly cloudy', icon: '02d' },
    { day: 'Tomorrow', temp_max: 32, temp_min: 24, description: 'Sunny', icon: '01d' },
    { day: 'Day 3', temp_max: 28, temp_min: 21, description: 'Light rain', icon: '10d' },
    { day: 'Day 4', temp_max: 26, temp_min: 20, description: 'Cloudy', icon: '03d' },
    { day: 'Day 5', temp_max: 29, temp_min: 22, description: 'Sunny', icon: '01d' },
  ],
  isFallback: true,
};

export const fetchWeather = async (lat, lon) => {
  if (!WEATHER_API_KEY) {
    console.warn('OpenWeather API key not set. Using fallback data.');
    return FALLBACK_WEATHER;
  }

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`),
      fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&cnt=40`),
    ]);

    if (!currentRes.ok || !forecastRes.ok) throw new Error('API error');

    const current = await currentRes.json();
    const forecastData = await forecastRes.json();

    // Process 5-day forecast (one per day)
    const days = ['Today'];
    const dayMap = {};
    forecastData.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dayName = date.toLocaleDateString('en-IN', { weekday: 'short' });
      if (!dayMap[dayName] && days.length < 5) {
        if (dayName !== new Date().toLocaleDateString('en-IN', { weekday: 'short' })) {
          dayMap[dayName] = item;
          days.push(dayName);
        }
      }
    });

    const forecast = forecastData.list
      .filter((_, i) => i % 8 === 0)
      .slice(0, 5)
      .map((item, i) => ({
        day: i === 0 ? 'Today' : new Date(item.dt * 1000).toLocaleDateString('en-IN', { weekday: 'short' }),
        temp_max: Math.round(item.main.temp_max),
        temp_min: Math.round(item.main.temp_min),
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      }));

    return {
      city: current.name,
      temperature: Math.round(current.main.temp),
      feels_like: Math.round(current.main.feels_like),
      description: current.weather[0].description,
      humidity: current.main.humidity,
      wind_speed: Math.round(current.wind.speed * 3.6), // m/s to km/h
      icon: current.weather[0].icon,
      forecast,
      isFallback: false,
    };
  } catch (error) {
    console.warn('Weather API failed, using fallback:', error.message);
    return FALLBACK_WEATHER;
  }
};

export const fetchWeatherByCity = async (city) => {
  if (!WEATHER_API_KEY) return FALLBACK_WEATHER;

  try {
    const res = await fetch(`${BASE_URL}/weather?q=${city},IN&appid=${WEATHER_API_KEY}&units=metric`);
    if (!res.ok) throw new Error('City not found');
    const data = await res.json();
    return fetchWeather(data.coord.lat, data.coord.lon);
  } catch (error) {
    return FALLBACK_WEATHER;
  }
};

export const getWeatherIconUrl = (icon) =>
  `https://openweathermap.org/img/wn/${icon}@2x.png`;

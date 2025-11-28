import React, { useState, useEffect } from 'react';

interface WeatherData {
    temp: number;
    condition: string;
    location: string;
    icon: string;
    humidity: number;
    windSpeed: number;
}

const WeatherWidget: React.FC = () => {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getWeather();
    }, []);


    const getWeather = async () => {
        setLoading(true);
        setError('');

        try {
            // Try to get user's actual location first
            if (navigator.geolocation) {
                console.log('🌍 Requesting your location...');
                navigator.geolocation.getCurrentPosition(
                    async (position) => {
                        const { latitude, longitude } = position.coords;
                        console.log(`📍 Location detected: Lat ${latitude.toFixed(4)}, Lon ${longitude.toFixed(4)}`);
                        await fetchWeatherByCoords(latitude, longitude);
                    },
                    async (error) => {
                        console.log('⚠️ Location access denied or unavailable');
                        console.log('Using fallback location: Freetown, Sierra Leone');
                        // Fallback to Freetown, Sierra Leone only if location is denied
                        await fetchWeatherByCity('Freetown', 'SL');
                    },
                    {
                        enableHighAccuracy: true, // Request precise location
                        timeout: 10000, // Wait up to 10 seconds
                        maximumAge: 300000 // Cache location for 5 minutes
                    }
                );
            } else {
                console.log('❌ Geolocation not supported by browser');
                // Geolocation not supported, use default location
                await fetchWeatherByCity('Freetown', 'SL');
            }
        } catch (err) {
            console.error('Weather fetch error:', err);
            setError('Failed to load weather');
            setLoading(false);
        }
    };


    const fetchWeatherByCoords = async (lat: number, lon: number) => {
        try {
            console.log(`🌤️ Fetching weather for coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
            // Using OpenWeatherMap API - You can get a free API key from https://openweathermap.org/api
            // For demo purposes, we'll use a public demo key (limited requests)
            const API_KEY = 'fe4feefa8543e06d4f3c66d92c61b69c'; // This is a demo key with limited usage
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                console.log(`✅ Weather loaded for: ${data.name}`);
                setWeather({
                    temp: Math.round(data.main.temp),
                    condition: data.weather[0].main,
                    location: data.name,
                    icon: data.weather[0].icon,
                    humidity: data.main.humidity,
                    windSpeed: Math.round(data.wind.speed * 3.6) // Convert m/s to km/h
                });
                setLoading(false);
            } else {
                throw new Error(data.message || 'API request failed');
            }
        } catch (err) {
            console.error('Weather API error:', err);
            // Fallback to default location
            await fetchWeatherByCity('Freetown', 'SL');
        }
    };

    const fetchWeatherByCity = async (city: string, country: string) => {
        try {
            console.log(`🌤️ Fetching weather for city: ${city}, ${country}`);
            const API_KEY = 'fe4feefa8543e06d4f3c66d92c61b69c';
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city},${country}&units=metric&appid=${API_KEY}`;

            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                console.log(`✅ Weather loaded for: ${data.name}`);
                setWeather({
                    temp: Math.round(data.main.temp),
                    condition: data.weather[0].main,
                    location: data.name,
                    icon: data.weather[0].icon,
                    humidity: data.main.humidity,
                    windSpeed: Math.round(data.wind.speed * 3.6)
                });
                setLoading(false);
            } else {
                throw new Error(data.message || 'API request failed');
            }
        } catch (err) {
            console.error('Weather API error:', err);
            setError('Unable to fetch weather data');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="widget weather-widget">
                <h3>🌤️ Weather</h3>
                <div className="weather-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading weather data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="widget weather-widget">
                <h3>🌤️ Weather</h3>
                <div className="weather-error">
                    <p className="error-text">⚠️ {error}</p>
                    <button className="action-btn secondary" onClick={getWeather}>
                        🔄 Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!weather) return null;

    const getWeatherEmoji = (condition: string) => {
        const conditions: { [key: string]: string } = {
            'Clear': '☀️',
            'Clouds': '☁️',
            'Rain': '🌧️',
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Fog': '🌫️',
            'Haze': '🌫️'
        };
        return conditions[condition] || '🌤️';
    };

    return (
        <div className="widget weather-widget">
            <h3>🌤️ Weather</h3>
            <div className="weather-info">
                <div className="weather-main">
                    <div className="weather-icon-container">
                        <span className="weather-emoji">{getWeatherEmoji(weather.condition)}</span>
                        <img
                            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                            alt={weather.condition}
                            className="weather-icon"
                        />
                    </div>
                    <div className="temp-display">
                        <span className="temp">{weather.temp}°C</span>
                        <span className="condition">{weather.condition}</span>
                    </div>
                </div>
            </div>
            <p className="location">📍 {weather.location}</p>
            <div className="weather-details">
                <div className="detail">
                    <span className="detail-label">💧 Humidity</span>
                    <span className="detail-value">{weather.humidity}%</span>
                </div>
                <div className="detail">
                    <span className="detail-label">💨 Wind</span>
                    <span className="detail-value">{weather.windSpeed} km/h</span>
                </div>
            </div>
            <button className="refresh-btn" onClick={getWeather} title="Refresh weather">
                🔄
            </button>
        </div>
    );
};

export default WeatherWidget;

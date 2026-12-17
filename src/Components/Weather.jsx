
import React, { useEffect, useState } from 'react';
import './Weather.css';

function Weather() {
  const [city, setCity] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [data, setData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentCities, setRecentCities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('weatherRecentCities')) || [];
    } catch {
      return [];
    }
  });

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;


  useEffect(() => {
    localStorage.setItem(
      'weatherRecentCities',
      JSON.stringify(recentCities)
    );
  }, [recentCities]);

  const getWeather = async (e, cityName = city) => {
    if (e) e.preventDefault();

    const searchCity = cityName.trim();

    if (!searchCity) {
      setError('Please enter a city name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const currentUrl =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(searchCity)}&appid=${API_KEY}&units=metric`;

      const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(searchCity)}&appid=${API_KEY}&units=metric`;

      const [currentResponse, forecastResponse] = await Promise.all([
        fetch(currentUrl),
        fetch(forecastUrl)
      ]);

      const currentResult = await currentResponse.json();
      const forecastResult = await forecastResponse.json();

      if (!currentResponse.ok) {
        throw new Error(currentResult.message || 'City not found.');
      }

      if (!forecastResponse.ok) {
        throw new Error(
          forecastResult.message || 'Could not load the forecast.'
        );
      }

      setData(currentResult);
      setForecast(forecastResult.list || []);
      setCurrentCity(currentResult.name);
      setCity(currentResult.name);

      setRecentCities(previous => [
        currentResult.name,
        ...previous.filter(
          item => item.toLowerCase() !== currentResult.name.toLowerCase()
        )
      ].slice(0, 5));

    } catch (err) {
      setData(null);
      setForecast([]);
      setError(
        err.message === 'city not found'
          ? 'City not found. Please try another city.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // Select background according to actual weather and temperature.
  const getWeatherType = () => {
    if (!data) return 'default';

    const condition = data.weather?.[0]?.main?.toLowerCase();
    const temperature = data.main.temp;

    if (
      condition === 'thunderstorm' ||
      condition === 'rain' ||
      condition === 'drizzle'
    ) return 'rainy';

    if (condition === 'snow') return 'winter';

    if (temperature <= 15) return 'winter';

    if (condition === 'clear' && temperature >= 30) return 'sunny';

    if (condition === 'clouds') return 'cloudy';

    if (condition === 'clear') return 'sunny';

    return 'partly-cloudy';
  };

  const weatherType = getWeatherType();

  const getIcon = (icon) =>
    `https://openweathermap.org/img/wn/${icon}@2x.png`;

  const getCityTime = (timestamp) => {
    if (!timestamp || !data) return '--:--';

    return new Date(
      (timestamp + data.timezone) * 1000
    ).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    });
  };

  // Get the next eight forecast entries (three-hour intervals).
  const hourlyForecast = forecast.slice(0, 8);

  // Group forecast entries by local calendar day.
  const dailyForecast = Object.values(
    forecast.reduce((groups, item) => {
      const localDate = new Date(
        (item.dt + (data?.timezone || 0)) * 1000
      ).toISOString().slice(0, 10);

      if (!groups[localDate]) {
        groups[localDate] = [];
      }

      groups[localDate].push(item);
      return groups;
    }, {})
  ).slice(0, 5);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <div className={`weather-page weather-${weatherType}`}>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">☀</span>
          <span>weatherwise</span>
        </div>

        <nav className="side-menu">
          <button
            className="menu-item active"
            onClick={() => scrollToSection('dashboard')}
          >
            <span>⌂</span> Dashboard
          </button>

          <button
            className="menu-item"
            onClick={() => scrollToSection('current-weather')}
          >
            <span>◷</span> Current Weather
          </button>

          <button
            className="menu-item"
            onClick={() => scrollToSection('forecast')}
          >
            <span>▤</span> Forecast
          </button>

          <button
            className="menu-item"
            onClick={() => scrollToSection('weather-details')}
          >
            <span>☷</span> Weather Details
          </button>

          <button
            className="menu-item"
            onClick={() => scrollToSection('recent-locations')}
          >
            <span>⌖</span> Locations
          </button>
        </nav>

            <div className="sidebar-bottom">
               <div className="globe">🌍</div>

              <h3>Weather around the world</h3>

              <p>
                Explore live weather conditions in popular cities around the world.
              </p>

              <div className="world-cities">
                <button onClick={() => getWeather(null, "London")}>
                  🇬🇧 London
                </button>

                <button onClick={() => getWeather(null, "New York")}>
                  🇺🇸 New York
                </button>

                <button onClick={() => getWeather(null, "Tokyo")}>
                  🇯🇵 Tokyo
                </button>

                <button onClick={() => getWeather(null, "Paris")}>
                  🇫🇷 Paris
                </button>
                </div>
              </div>

        <div className="profile">
          <div className="profile-avatar">W</div>
          <div>
            <h4>WeatherWise</h4>
            <p>Live weather dashboard</p>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <p className="welcome">LIVE WEATHER UPDATES</p>
            <h2>Weather Dashboard</h2>
          </div>

          <div className="top-actions">
            <form
              className="search-box"
              onSubmit={(e) => getWeather(e)}
            >
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search any city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Loading...' : 'Search'}
              </button>
            </form>

            <button
              className="refresh-btn"
              onClick={() => getWeather(null, currentCity)}
              disabled={loading || !currentCity}
              title="Refresh weather"
            >
              ↻
            </button>
          </div>
        </header>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div className="message-card">
            <div className="loader"></div>
            <p>Getting the latest weather information...</p>
          </div>
        )}

        {!data && !loading && (
          <section className="welcome-card">
            <div className="welcome-icon">🌤️</div>
            <h2>Welcome to WeatherWise</h2>
            <p>Search a city to see its live weather and forecast.</p>
          </section>
        )}

        {data && !loading && (
          <>
            {/* CURRENT WEATHER */}
            <section className="hero-weather" id="current-weather">
              <div className="hero-overlay"></div>

              <div className="hero-content">
                <div className="hero-location">
                  📍 {data.name}, {data.sys.country}
                </div>

                <p className="hero-date">
                  {new Date().toLocaleDateString('en-IN', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>

                <div className="temperature">
                  {Math.round(data.main.temp)}°
                </div>

                <h2>
                  {data.weather?.[0]?.description}
                </h2>

                <p className="hero-description">
                  Feels like {Math.round(data.main.feels_like)}°C
                </p>

                <div className="high-low">
                  <span>↑ {Math.round(data.main.temp_max)}° High</span>
                  <span>↓ {Math.round(data.main.temp_min)}° Low</span>
                </div>
              </div>

              <div className="hero-sun">
                <img
                  src={getIcon(data.weather?.[0]?.icon)}
                  alt={data.weather?.[0]?.description}
                />
              </div>

              <div className="hero-footer">
                <div>
                  <span>FEELS LIKE</span>
                  <strong>{Math.round(data.main.feels_like)}°C</strong>
                </div>

                <div>
                  <span>HUMIDITY</span>
                  <strong>{data.main.humidity}%</strong>
                </div>

                <div>
                  <span>WIND SPEED</span>
                  <strong>{data.wind.speed} m/s</strong>
                </div>

                <div>
                  <span>PRESSURE</span>
                  <strong>{data.main.pressure} hPa</strong>
                </div>
              </div>
            </section>

            {/* HOURLY FORECAST */}
            <section className="section" id="forecast">
              <div className="section-heading">
                <h3>Upcoming hours</h3>
                <span>3-HOUR INTERVALS</span>
              </div>

              <div className="hourly-grid">
                {hourlyForecast.map((item, index) => (
                  <div className="hourly-card" key={item.dt}>
                    <p>
                      {index === 0
                        ? 'Now'
                        : new Date(item.dt * 1000).toLocaleTimeString(
                            'en-US',
                            {
                              hour: 'numeric',
                              timeZone: 'UTC'
                            }
                          )}
                    </p>

                    <img
                      src={getIcon(item.weather[0].icon)}
                      alt={item.weather[0].description}
                    />

                    <h3>{Math.round(item.main.temp)}°</h3>
                    <span>{item.main.humidity}% humidity</span>
                  </div>
                ))}
              </div>
            </section>

            {/* FIVE-DAY FORECAST */}
            <section className="section">
              <div className="section-heading">
                <h3>5-day forecast</h3>
                <span>LIVE FORECAST DATA</span>
              </div>

              <div className="daily-list">
                {dailyForecast.map((dayItems, index) => {
                  const representative = dayItems.reduce((closest, item) => {
                    return Math.abs(
                      new Date((item.dt + data.timezone) * 1000).getUTCHours() - 12
                    ) <
                    Math.abs(
                      new Date((closest.dt + data.timezone) * 1000).getUTCHours() - 12
                    ) ? item : closest;
                  });

                  const minTemp = Math.min(
                    ...dayItems.map(item => item.main.temp_min)
                  );

                  const maxTemp = Math.max(
                    ...dayItems.map(item => item.main.temp_max)
                  );

                  const date = new Date(
                    (representative.dt + data.timezone) * 1000
                  );

                  return (
                    <div className="daily-row" key={representative.dt}>
                      <strong>
                        {index === 0
                          ? 'Today'
                          : date.toLocaleDateString('en-US', {
                              weekday: 'short',
                              timeZone: 'UTC'
                            })}
                      </strong>

                      <img
                        src={getIcon(representative.weather[0].icon)}
                        alt={representative.weather[0].description}
                      />

                      <span className="daily-description">
                        {representative.weather[0].description}
                      </span>

                      <span className="daily-temp">
                        {Math.round(maxTemp)}° / {Math.round(minTemp)}°
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* WEATHER DETAILS */}
            <section className="section" id="weather-details">
              <div className="section-heading">
                <h3>Today's weather details</h3>
                <span>LIVE WEATHER DATA</span>
              </div>

              <div className="details-grid">
                <div className="detail-card">
                  <span className="detail-icon">🌡️</span>
                  <p>Feels Like</p>
                  <h2>{Math.round(data.main.feels_like)}°C</h2>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">💧</span>
                  <p>Humidity</p>
                  <h2>{data.main.humidity}%</h2>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">💨</span>
                  <p>Wind Speed</p>
                  <h2>{data.wind.speed} m/s</h2>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">☁️</span>
                  <p>Cloudiness</p>
                  <h2>{data.clouds.all}%</h2>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">👁️</span>
                  <p>Visibility</p>
                  <h2>{(data.visibility / 1000).toFixed(1)} km</h2>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">🧭</span>
                  <p>Wind Direction</p>
                  <h2>{data.wind.deg ?? '--'}°</h2>
                </div>
              </div>
            </section>

            {/* SUNRISE / SUNSET */}
            <section className="section">
              <div className="section-heading">
                <h3>Sunrise & Sunset</h3>
                <span>LOCAL CITY TIME</span>
              </div>

              <div className="sun-grid">
                <div className="sun-card">
                  <span>🌅</span>
                  <div>
                    <p>Sunrise</p>
                    <h2>{getCityTime(data.sys.sunrise)}</h2>
                  </div>
                </div>

                <div className="sun-card">
                  <span>🌇</span>
                  <div>
                    <p>Sunset</p>
                    <h2>{getCityTime(data.sys.sunset)}</h2>
                  </div>
                </div>
              </div>
            </section>

            {/* RECENT LOCATIONS */}
            <section className="recent-section" id="recent-locations">
              <div className="section-heading">
                <h3>Recent locations</h3>
                <button
                  className="clear-btn"
                  onClick={() => setRecentCities([])}
                >
                  Clear history
                </button>
              </div>

              {recentCities.length > 0 ? (
                <div className="recent-grid">
                  {recentCities.map((location) => (
                    <button
                      className="recent-card"
                      key={location}
                      onClick={() => getWeather(null, location)}
                    >
                      <span>📍</span>
                      <strong>{location}</strong>
                      <span>View weather ↗</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="empty-history">
                  Your recently searched cities will appear here.
                </p>
              )}
            </section>
          </>
        )}

        <footer className="footer">
          WeatherWise © 2026 · Powered by OpenWeatherMap
        </footer>
      </main>
    </div>
  );
}

export default Weather;

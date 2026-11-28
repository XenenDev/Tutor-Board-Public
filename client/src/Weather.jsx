import { useEffect, useState } from 'react';
import { useDate } from './contexts/DateContext';

const Weather = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { getDayOffset } = useDate();
  const isPast = getDayOffset() < 0;

  useEffect(() => {
    // If viewing a past date, skip fetching live weather
    if (isPast) {
      setLoading(false);
      setData(null);
      setError(null);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch(`https://api.airvisual.com/v2/nearest_city?lat=12.607507337569388&lon=99.88854112938547&key=${import.meta.env.VITE_AIRVISUAL_API_KEY || ''}`);
        //URL that will get HHIS Station, for more local + accurate reading but requires paid API tier :(        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const result = await response.json();

        localStorage.setItem('weatherData', JSON.stringify(result.data));
        localStorage.setItem('weatherTime', Date.now());

        setData(result.data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    const cachedData = localStorage.getItem('weatherData');
    const cachedTime = parseInt(localStorage.getItem('weatherTime'), 10);
    const currentTime = Date.now();

    if (cachedData && cachedTime && currentTime - cachedTime < 600000) { // 10 minutes
      setData(JSON.parse(cachedData));
      setLoading(false);
    } else {
      fetchData();
    }
  }, [isPast]);

  const getAQIStatus = (aqi) => {
    if (aqi <= 50) return " (Good)";
    if (aqi <= 100) return " (Moderate)";
    if (aqi <= 150) return " (Caution)"; //Unhealthy for Sensitive Groups
    if (aqi <= 200) return " (Unhealthy)";
    if (aqi <= 300) return " (Very Unhealthy)";
    return " (Hazardous)";
  };

  return (
    <div className='board-div'>
      <h2>Weather Information</h2>
      {isPast ? (
        <h3>Weather data is not available for past dates.</h3>
      ) : loading ? (
        <h3>Loading Weather Data...</h3>
      ) : error ? (
        <h3>Error: {error}</h3>
      ) : (
        data ? (
          <div className="weather-container">
            <h3>
              {data.city}, {data.state}, {data.country}
            </h3>
            <p>
              <strong>AQI (US):</strong>
              <span>{data.current.pollution.aqius}{getAQIStatus(data.current.pollution.aqius)}</span>
            </p>
            <p>
              <strong>Temperature:</strong>
              <span>{data.current.weather.tp} °C</span>
            </p>
            <p>
              <strong>Humidity:</strong>
              <span>{data.current.weather.hu} %</span>
            </p>
            <p>
              <strong>Wind Speed:</strong>
              <span>{data.current.weather.ws} m/s</span>
            </p>
            <p>
              <strong>Pressure:</strong>
              <span>{data.current.weather.pr} hPa</span>
            </p>
          </div>
        ) : (
          <h3>No data available.</h3>
        )
      )}
    </div>
  );
  
};

export default Weather;


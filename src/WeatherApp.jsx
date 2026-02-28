import { useState } from "react";

function WeatherApp() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [date, setDate] = useState("");
  const [currentWeather, setCurrentWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const LAT = 28.6139;
  const LON = 77.2090;

  const fetchHistorical = async () => {
    if (!year) return alert("Enter year first");

    try {
      const res = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${LAT}&longitude=${LON}&start_date=${year}-01-01&end_date=${year}-12-31&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      const result = await res.json();

      const formatted = result.daily.time.map((day, i) => ({
        date: day,
        max: result.daily.temperature_2m_max[i],
        min: result.daily.temperature_2m_min[i],
      }));

      setData(formatted);
      setFiltered([]);
      alert("Historical Data Loaded");
    } catch {
      alert("Error fetching historical data");
    }
  };

  const fetchCurrent = async () => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current_weather=true`
      );
      const result = await res.json();
      setCurrentWeather(result.current_weather);
    } catch {
      alert("Error fetching current weather");
    }
  };

  const fetchForecast = async () => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      const result = await res.json();

      const forecast = result.daily.time.map((day, i) => ({
        date: day,
        max: result.daily.temperature_2m_max[i],
        min: result.daily.temperature_2m_min[i],
      }));

      setFiltered(forecast);
    } catch {
      alert("Error fetching forecast");
    }
  };

  const fetchAirQuality = async () => {
    try {
      const res = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=pm10,pm2_5`
      );
      const result = await res.json();
      setAirQuality(result.current);
    } catch {
      alert("Error fetching air quality");
    }
  };

  const fetchHourly = async () => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&hourly=temperature_2m&forecast_days=1&timezone=auto`
      );
      const result = await res.json();

      const hourly = result.hourly.time.map((time, i) => ({
        time,
        temp: result.hourly.temperature_2m[i],
      }));

      setHourlyData(hourly);
    } catch {
      alert("Error fetching hourly data");
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&alerts=true`
      );
      const result = await res.json();
      setAlerts(result.alerts || []);
    } catch {
      alert("Error fetching alerts");
    }
  };

  const filterByDate = () => {
    setFiltered(data.filter((item) => item.date === date));
  };

  const filterByMonth = () => {
    const formattedMonth = month.padStart(2, "0");
    setFiltered(
      data.filter(
        (item) => item.date.split("-")[1] === formattedMonth
      )
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>🌦 API Weather Dashboard (Delhi)</h1>

      <h3>Historical</h3>
      <input type="text" placeholder="Enter Year"value={year} onChange={(e) => setYear(e.target.value)}/>
      <button onClick={fetchHistorical}>Load Historical</button>
      <hr />

      <h3>Current Weather</h3>
      <button onClick={fetchCurrent}>Get Current</button>
      {currentWeather && (
        <p>Temp: {currentWeather.temperature}°C</p>
      )}

      <hr />

      <h3> Day Forecast</h3>
      <button onClick={fetchForecast}>Get Forecast</button>

      <hr />

      <h3>Air Quality</h3>
      <button onClick={fetchAirQuality}>Get AQI</button>
      {airQuality && (
        <p>PM2.5: {airQuality.pm2_5}</p>
      )}

      <hr />
      <h3>Hourly (Today)</h3>
      <button onClick={fetchHourly}>Get Hourly</button>
      {hourlyData.length > 0 && (
        <p>First Hour Temp: {hourlyData[0].temp}°C</p>
      )}

      <hr />

      <h3>Weather Alerts</h3>
      <button onClick={fetchAlerts}>Get Alerts</button>
      {alerts.length > 0 ? (
        alerts.map((alert, i) => (
          <p key={i}>{alert.description}</p>
        ))
      ) : (
        <p>No active alerts</p>
      )}

      <hr />

      <h3>Filter Historical Data</h3>
      <input type="date"value={date} onChange={(e) => setDate(e.target.value)}/>
      <button onClick={filterByDate}>By Date</button>

      <input type="text"placeholder="Month (1-12)"value={month} onChange={(e) => setMonth(e.target.value)}/>
      <button onClick={filterByMonth}>By Month</button>

      {filtered.length > 0 && (
        <table border="1">
          <thead>
            <tr>
              <th>Date</th>
              <th>Max</th>
              <th>Min</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item, i) => (
              <tr key={i}>
                <td>{item.date}</td>
                <td>{item.max}</td>
                <td>{item.min}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default WeatherApp;

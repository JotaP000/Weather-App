import React, { useState, useEffect } from "https://esm.sh/react@19";
import { createRoot } from "https://esm.sh/react-dom@19/client";

function App() {
  const [city, setCity] = useState("São Paulo");
  const [weather, setWeather] = useState(null);
  const [time, setTime] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const funFacts = [
    "Na Antártica, a neve pode cair tão forte que você não consegue ver sua mão na frente do rosto.",
    "Uma tempestade pode produzir ventos a 160 km/h!",
    "A temperatura mais baixa já registrada oficialmente foi -89,2°C.",
    "Cerca de 2.000 tempestades caem sobre a Terra a cada minuto.",
  ];

  // embaralha no carregamento
  function shuffleArray(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  const [facts] = useState(() => shuffleArray(funFacts));
  const [factIndex, setFactIndex] = useState(0);

  // clima inicial
  useEffect(() => {
    fetchWeather(city);
  }, []);

  //  relógio
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // troca de curiosidade
  useEffect(() => {
    const interval = setInterval(() => {
      setFactIndex((prev) => {
        const next = prev + 1;
        return next >= facts.length ? 0 : next;
      });
    }, 20000);

    return () => clearInterval(interval);
  }, [facts]);

  async function fetchWeather(cityName) {
    setLoading(true);
    setError(null);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=pt&format=json`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || !geoData.results.length) {
        setError("Cidade não encontrada");
        setWeather(null);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m&timezone=auto`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: `${name}, ${country}`,
        temperature: weatherData.current.temperature_2m,
        wind: weatherData.current.wind_speed_10m,
      });
    } catch (err) {
      console.error(err);
      setError("Erro ao buscar dados");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Digite uma cidade</h1>

      <div className="search-box">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Digite uma cidade"
        />
        <button onClick={() => fetchWeather(city)}>
          Buscar
        </button>
      </div>

      <div className="card-grid">
        <div className="card">
          <h2>Clima Atual</h2>

          {loading && <p>Carregando...</p>}

          {error && <p style={{ color: "red" }}>{error}</p>}

          {!loading && weather && (
            <>
              <p>{weather.city}</p>
              <p className="big">{weather.temperature}°C</p>
              <p>Vento: {weather.wind} km/h</p>
            </>
          )}
        </div>

        <div className="card">
          <h2>Hora Local</h2>
          <p className="big">{time.toLocaleTimeString()}</p>
        </div>

        <div className="card">
          <h2>Curiosidade</h2>
          <p>{facts[factIndex]}</p>
        </div>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import {
  CloudSun,
  Droplets,
  Wind,
  Waves,
  Thermometer,
  Gauge,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudDrizzle
} from 'lucide-react';

interface WeatherCardProps {
  location: { lat: number; lon: number; name: string } | null;
}

const WeatherCard = ({ location }: WeatherCardProps) => {
  const [weatherData, setWeatherData] = useState({
    temp: '--',
    humidity: '--',
    wind: '--',
    aqi: '--',
    realFeel: '--',
    pressure: '--',
    aqiStatus: 'Location Required',
    aqiColor: 'gray',
    weatherCode: 0
  });

  const getWeatherIcon = (code: number) => {
    const props = { size: 90, strokeWidth: 1.5, color: "#eab308", style: { filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' } };

    // WMO Weather interpretation codes (http://www.wmo.int/pages/prog/www/IMOP/WMO306/WMO306_vI-1.pdf)
    if (code === 0) return <Sun {...props} color="#f59e0b" />; // Clear sky
    if (code === 1 || code === 2 || code === 3) return <CloudSun {...props} />; // Mainly clear, partly cloudy, and overcast
    if (code === 45 || code === 48) return <CloudFog {...props} color="#94a3b8" />; // Fog
    if (code >= 51 && code <= 55) return <CloudDrizzle {...props} color="#3b82f6" />; // Drizzle
    if (code >= 61 && code <= 67) return <CloudRain {...props} color="#2563eb" />; // Rain
    if (code >= 71 && code <= 77) return <CloudSnow {...props} color="#0ea5e9" />; // Snow
    if (code >= 80 && code <= 82) return <CloudRain {...props} color="#2563eb" />; // Rain showers
    if (code >= 95 && code <= 99) return <CloudLightning {...props} color="#7c3aed" />; // Thunderstorm

    return <CloudSun {...props} />; // Default
  };

  useEffect(() => {
    if (!location) {
      setWeatherData({
        temp: '--',
        humidity: '--',
        wind: '--',
        aqi: '--',
        realFeel: '--',
        pressure: '--',
        aqiStatus: 'Location Required',
        aqiColor: 'gray',
        weatherCode: 0
      });
      return;
    }

    const fetchWeather = async () => {
      try {
        const [weatherRes, aqiRes] = await Promise.all([
          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code&wind_speed_unit=kmh`),
          fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}&current=us_aqi`)
        ]);

        const weather = await weatherRes.json();
        const aqi = await aqiRes.json();

        if (weather.current && aqi.current) {
          const current = weather.current;
          const currentAqi = aqi.current.us_aqi;

          let status = 'Healthy';
          let color = '#22c55e'; // green-500
          if (currentAqi > 50) { status = 'Moderate'; color = '#eab308'; } // yellow-500
          if (currentAqi > 100) { status = 'Unhealthy'; color = '#f97316'; } // orange-500
          if (currentAqi > 150) { status = 'Dangerous'; color = '#ef4444'; } // red-500

          setWeatherData({
            temp: `${Math.round(current.temperature_2m)} °C`,
            humidity: `${current.relative_humidity_2m}%`,
            wind: `${Math.round(current.wind_speed_10m)} Km/h`,
            aqi: `${currentAqi}`,
            realFeel: `${Math.round(current.apparent_temperature)} °C`,
            pressure: `${Math.round(current.pressure_msl)}`,
            aqiStatus: status,
            aqiColor: color,
            weatherCode: current.weather_code
          });
        }
      } catch (error) {
        console.error("Failed to fetch weather data", error);
      }
    };

    fetchWeather();
  }, [location]);

  return (
    <StyledWrapper $aqiColor={weatherData.aqiColor}>
      <div className="cardm">
        <div className="card">
          <div className="weather">
            {getWeatherIcon(weatherData.weatherCode)}
          </div>
          <div className="main">{weatherData.temp}</div>
          <div className="mainsub">{location ? location.name : 'Local Sky'}</div>
        </div>
        <div className="card2">
          <div className="upper">
            <div className="humidity">
              <div className="humiditytext">Humidity<br />{weatherData.humidity}</div>
              <div className="humiditysvg">
                <Droplets size={28} color="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </div>
            </div>
            <div className="air">
              <div className="airtext">Wind<br />{weatherData.wind}</div>
              <div className="airsvg">
                <Wind size={28} color="#06b6d4" />
              </div>
            </div>
          </div>
          <div className="lower">
            <div className="aqi">
              <div className="aqisvg">
                <Waves size={24} color="#10b981" />
              </div>
              <div className="aqitext">AQI<br />{weatherData.aqi}</div>
            </div>
            <div className="realfeel">
              <div className="rfsvg">
                <Thermometer size={24} color="#f97316" />
              </div>
              <div className="realfeeltext">Real Feel<br />{weatherData.realFeel}</div>
            </div>
            <div className="pressure">
              <div className="pressuresvg">
                <Gauge size={24} color="#6366f1" />
              </div>
              <div className="pressuretext">Pressure<br />{weatherData.pressure} mbar</div>
            </div>
            <div className="card3">
              {weatherData.aqiStatus}
            </div>
          </div>
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div<{ $aqiColor: string }>`
  .cardm {
    position: relative; 
    display: flex;
    align-items: center;
    justify-content: center;
    height: 300px;
    width: 100%;
    margin-top: 50px;
  }

  .card {
    position: absolute;
    width: 250px;
    height: 130px;
    border-radius: 25px;
    background: whitesmoke;
    color: black;
    z-index: 2;
    transition: .4s ease-in-out;
  }

  .weather {
    position: relative;
    margin: 1em;
    /* Adjust icon position to match design */
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100px; 
    height: 100px;
  }

  .main {
    font-size: 2em;
    position: relative;
    top: -3.5em; /* Adjusted for Icon */
    left: 4.3em;
    font-weight: 700;
    color: #1e293b;
  }

  .mainsub {
    position: relative;
    top: -10.5em;
    left: 14em;
    font-size: 0.6em;
    color: #475569;
    font-weight: 600;
  }

  .card2 {
    position: absolute;
    display: flex;
    flex-direction: row;
    width: 240px;
    height: 130px; 
    border-radius: 35px;
    background: white;
    z-index: -1;
    transition: .4s ease-in-out;
    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  }

  .card:hover {
    background-color: #FFE87C;
    cursor: pointer;
  }

  .card:hover + .card2 {
    height: 300px;
    border-bottom-left-radius: 0px;
    border-bottom-right-radius: 0px;
  }

  .card:hover + .card2 .lower {
    top: 20.2em;
  }

  .upper {
    display: flex;
    flex-direction: row;
    position: relative;
    color: black;
    left: 1.8em;
    top: 0.5em; 
    gap: 4em;
    transition: .4s ease-in-out;
  }

  .humiditytext {
    position: relative;
    left: 3.6em;
    top: 2.7em;
    font-size: 0.6em;
    font-weight: 600;
    color: #475569;
  }
  
  /* Helper classes for SVG/Icon containers */
  .humiditysvg, .airsvg {
    position: relative;
    width: 30px;
    height: 30px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .airtext {
    position: relative;
    left: 3.8em;
    top: 2.7em;
    font-size: 0.6em;
    font-weight: 600;
    color: #475569;
  }

  .lower {
    display: flex;
    flex-direction: row;
    position: absolute;
    text-align: center;
    color: black;
    left: 3em;
    top: 1em;
    margin-top: 0.7em;
    font-size: 0.7em;
    transition: .4s ease-in-out;
    opacity: 0;
  }

  .card:hover + .card2 .lower {
    opacity: 1; 
    top: 20.2em;
  }

  .aqi {
    margin-right: 3.25em;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .realfeel {
    margin-right: 1.8em;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  
  .pressure {
    display: flex;
    flex-direction: column;
    align-items: center; 
  }
  
  .aqisvg, .rfsvg, .pressuresvg {
    width: 20px;
    height: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 5px;
  }

  .aqitext, .realfeeltext, .pressuretext {
    font-weight: 600;
    color: #475569;
  }

  .card3 {
    position: absolute;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    width: 240px;
    height: 30px;
    top: 4.7em;
    left: -2.4em;
    font-size: 1.24em;
    border-bottom-left-radius: 35px;
    border-bottom-right-radius: 35px;
    background: ${props => props.$aqiColor};
    transition: .4s ease-in-out;
    color: white;
    font-weight: 700;
  }
`;

export default WeatherCard;

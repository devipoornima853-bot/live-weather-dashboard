const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");

// Weather condition based on weather code
function getWeather(code) {
  if (code === 0) return "☀️ Clear Sky";
  if (code <= 3) return "⛅ Partly Cloudy";
  if (code <= 48) return "🌫️ Foggy";
  if (code <= 57) return "🌦️ Drizzle";
  if (code <= 67) return "🌧️ Rain";
  if (code <= 77) return "❄️ Snow";
  if (code <= 82) return "🌧️ Rain Showers";
  if (code <= 86) return "❄️ Snow Showers";
  if (code <= 99) return "⛈️ Thunderstorm";
  return "Unknown";
}

// Search city
async function getWeatherData(city) {
  try {
    searchBtn.disabled = true;
    statusText.textContent = "Loading weather data...";
    forecast.innerHTML = "";

    // Get city coordinates
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoURL);

    if (!geoResponse.ok) {
      throw new Error("Unable to find city.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Try another city.");
    }

    const place = geoData.results[0];
    const latitude = place.latitude;
    const longitude = place.longitude;

    // Get weather details
    const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      throw new Error("Unable to get weather details.");
    }

    const data = await weatherResponse.json();

    displayCurrentWeather(place, data);
    displayForecast(data);

    statusText.textContent = "Weather updated successfully!";
  } catch (error) {
    statusText.textContent = error.message;
    currentWeather.innerHTML =
      "<h2>Weather Information</h2><p>Please try again.</p>";
  } finally {
    searchBtn.disabled = false;
  }
}

// Display current weather
function displayCurrentWeather(place, data) {
  const current = data.current;

  const location = document.createElement("p");
  location.textContent = `${place.name}, ${place.country || ""}`;

  const temperature = document.createElement("div");
  temperature.className = "temperature";
  temperature.textContent = `${Math.round(current.temperature_2m)}°C`;

  const condition = document.createElement("p");
  condition.className = "condition";
  condition.textContent = getWeather(current.weather_code);

  const details = document.createElement("div");
  details.className = "weather-details";

  details.innerHTML = `
        <p>💧 Humidity: ${current.relative_humidity_2m}%</p>
        <p>🌡️ Feels Like: ${current.apparent_temperature}°C</p>
        <p>💨 Wind: ${current.wind_speed_10m} km/h</p>
    `;

  currentWeather.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = "Current Weather";

  currentWeather.append(heading, location, temperature, condition, details);
}

// Display 5-day forecast
function displayForecast(data) {
  forecast.innerHTML = "";

  const daily = data.daily;

  daily.time.forEach((date, index) => {
    const card = document.createElement("div");
    card.className = "forecast-card";

    const day = document.createElement("h3");
    day.textContent = new Date(date + "T12:00:00").toLocaleDateString("en-US", {
      weekday: "short",
    });

    const weather = document.createElement("p");
    weather.textContent = getWeather(daily.weather_code[index]);

    const maxTemp = document.createElement("p");
    maxTemp.textContent = `High: ${Math.round(daily.temperature_2m_max[index])}°C`;

    const minTemp = document.createElement("p");
    minTemp.textContent = `Low: ${Math.round(daily.temperature_2m_min[index])}°C`;

    card.append(day, weather, maxTemp, minTemp);
    forecast.appendChild(card);
  });
}

// Form submit
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    statusText.textContent = "Please enter a city name.";
    return;
  }

  getWeatherData(city);
});

// Default city
getWeatherData("Chennai");

// All temperatures are stored in Celsius. Convert only when rendering.
const sampleWeather = {
    current: {
        city: "Guwahati, IN (sample data)",
        date: "2026-12-10",
        temperature: 26,
        feelsLike: 28,
        weatherCode: 2,
        wind: 12,
        humidity: 68,
        pressure: 1013,
        maxTemp: 28,
        minTemp: 20,
        sunrise: "6:12 AM",
        sunset: "5:18 PM"
    },
    daily: [
        { date: "2026-12-10", weatherCode: 0, high: 28, low: 20 },
        { date: "2026-12-11", weatherCode: 2, high: 27, low: 19 },
        { date: "2026-12-12", weatherCode: 61, high: 24, low: 18 },
        { date: "2026-12-13", weatherCode: 3, high: 26, low: 19 },
        { date: "2026-12-14", weatherCode: 0, high: 29, low: 21 },
        { date: "2026-12-15", weatherCode: 80, high: 25, low: 18 },
        { date: "2026-12-16", weatherCode: 0, high: 28, low: 20 }
    ]
};

// What is on screen now: sample data until live data arrives
let weather = sampleWeather;

let unit = "C";


// Helper functions
function toFahrenheit(c) {
    return c * 9 / 5 + 32;
}

function formatTemp(c) {
    const value = unit === "C" ? c : toFahrenheit(c);
    return `${Math.round(value)}°${unit}`;
}

// Open-Meteo weather_code numbers -> emoji, label and background theme
function getCondition(code) {
    if (code === 0) return { emoji: "☀️", label: "Clear sky", theme: "sunny" };
    if (code === 1) return { emoji: "🌤️", label: "Mainly clear", theme: "sunny" };
    if (code === 2) return { emoji: "⛅", label: "Partly cloudy", theme: "cloudy" };
    if (code === 3) return { emoji: "☁️", label: "Overcast", theme: "cloudy" };
    if (code === 45 || code === 48) return { emoji: "🌫️", label: "Fog", theme: "cloudy" };
    if (code >= 51 && code <= 57) return { emoji: "🌦️", label: "Drizzle", theme: "rain" };
    if (code >= 61 && code <= 67) return { emoji: "🌧️", label: "Rain", theme: "rain" };
    if (code >= 71 && code <= 77) return { emoji: "❄️", label: "Snow", theme: "cloudy" };
    if (code >= 80 && code <= 82) return { emoji: "🌦️", label: "Rain showers", theme: "rain" };
    if (code === 85 || code === 86) return { emoji: "🌨️", label: "Snow showers", theme: "cloudy" };
    if (code >= 95) return { emoji: "⛈️", label: "Thunderstorm", theme: "rain" };
    return { emoji: "🌡️", label: "Unknown", theme: "cloudy" };
}

function getWeatherEmoji(code) {
    return getCondition(code).emoji;
}

// Dates arrive as "YYYY-MM-DD"; UTC stops the day from shifting
function formatDate(date, options) {
    return new Date(date).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
}

// "2026-12-11T06:04" -> "6:04 AM"
function formatTime(isoTime) {
    const [hour, minute] = isoTime.split("T")[1].split(":").map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}


// Fill the current weather and highlight cards
function renderCurrent(data) {
    setText("city-name", data.city);
    setText("current-date", formatDate(data.date, {
        weekday: "long", month: "long", day: "numeric"
    }));
    setText("temperature", formatTemp(data.temperature));
    setText("weather-condition", getCondition(data.weatherCode).label);
    setText("feels-like", `Feels like ${formatTemp(data.feelsLike)}`);
    setText("weather-icon", getWeatherEmoji(data.weatherCode));
    setText("wind-speed", `${data.wind} km/h`);
    setText("humidity", `${data.humidity}%`);
    setText("pressure", `${data.pressure} hPa`);
    setText("max-temp", formatTemp(data.maxTemp));
    setText("min-temp", formatTemp(data.minTemp));
    setText("sunrise", data.sunrise);
    setText("sunset", data.sunset);

    // Used by CSS to tint the background
    document.body.dataset.condition = getCondition(data.weatherCode).theme;
}


// Create the seven forecast cards
function renderForecast(days) {
    document.getElementById("forecast-container").innerHTML = days.map(day => `
        <article class="forecast-card">
            <h3>${formatDate(day.date, { weekday: "short" })}</h3>
            <span class="forecast-icon">${getWeatherEmoji(day.weatherCode)}</span>
            <p class="forecast-high">${formatTemp(day.high)}</p>
            <p class="forecast-low">${formatTemp(day.low)}</p>
        </article>
    `).join("");
}

function render() {
    renderCurrent(weather.current);
    renderForecast(weather.daily);
}


// °C / °F toggle
const unitToggle = document.getElementById("unit-toggle");

unitToggle.addEventListener("click", () => {
    unit = unit === "C" ? "F" : "C";
    unitToggle.textContent = unit === "C" ? "Show °F" : "Show °C";
    render();
});


// API calls
async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }
    return response.json();
}

function getCoordinates(city) {
    return getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
}

function getWeather(lat, lon) {
    const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,pressure_msl",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
        timezone: "auto"
    });
    return getJSON(`https://api.open-meteo.com/v1/forecast?${params}`);
}

// Convert the API response into the same shape as sampleWeather
function toWeatherData(city, api) {
    const { current, daily } = api;
    return {
        current: {
            city: city,
            date: current.time.split("T")[0],
            temperature: current.temperature_2m,
            feelsLike: current.apparent_temperature,
            weatherCode: current.weather_code,
            wind: current.wind_speed_10m,
            humidity: current.relative_humidity_2m,
            pressure: Math.round(current.pressure_msl),
            maxTemp: daily.temperature_2m_max[0],
            minTemp: daily.temperature_2m_min[0],
            sunrise: formatTime(daily.sunrise[0]),
            sunset: formatTime(daily.sunset[0])
        },
        daily: daily.time.map((date, i) => ({
            date: date,
            weatherCode: daily.weather_code[i],
            high: daily.temperature_2m_max[i],
            low: daily.temperature_2m_min[i]
        }))
    };
}


// Messages and loading state
const searchForm = document.getElementById("search-form");
const searchButton = searchForm.querySelector("button");
const locationButton = document.getElementById("location-button");
const searchMessage = document.getElementById("search-message");

function showMessage(text, color = "#d04444") {
    searchMessage.textContent = text;
    searchMessage.style.color = color;
}

function setLoading(isLoading) {
    searchButton.disabled = isLoading;
    locationButton.disabled = isLoading;
    if (isLoading) {
        showMessage("Loading...", "#123e67");
    }
}


// City name -> coordinates -> weather
async function searchCity(city) {
    setLoading(true);
    try {
        const places = await getCoordinates(city);

        if (!places.results || places.results.length === 0) {
            showMessage("City not found. Check the spelling and try again.");
            return;
        }

        const place = places.results[0];
        const api = await getWeather(place.latitude, place.longitude);

        weather = toWeatherData([place.name, place.country_code].filter(Boolean).join(", "), api);
        render();
        showMessage("");
    } catch (error) {
        console.error(error);
        showMessage("Could not load the weather. Check your internet connection and try again.");
    } finally {
        setLoading(false);
    }
}

searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const city = document.getElementById("city-input").value.trim();

    if (!city) {
        showMessage("Enter a city name to search.");
        return;
    }

    searchCity(city);
});


// Stretch goal: use my location (skips the geocoding step)
locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showMessage("Your browser does not support location.");
        return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
        async position => {
            try {
                const { latitude, longitude } = position.coords;
                const api = await getWeather(latitude, longitude);
                weather = toWeatherData("Your location", api);
                render();
                showMessage("");
            } catch (error) {
                console.error(error);
                showMessage("Could not load the weather. Check your internet connection and try again.");
            } finally {
                setLoading(false);
            }
        },
        () => {
            setLoading(false);
            showMessage("Could not get your location. Allow access or search for a city.");
        },
        { timeout: 10000 }
    );
});


// Show the sample first, then replace it with live data
render();
searchCity("Guwahati");

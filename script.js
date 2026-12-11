// All temperatures are stored in Celsius. Convert only when rendering.
const sampleWeather = {
    current: {
        city: "Guwahati, IN",
        date: "2026-12-10",
        temperature: 26,
        feelsLike: 28,
        condition: "sunny",
        wind: 12,
        humidity: 68,
        pressure: 1013,
        maxTemp: 28,
        minTemp: 20,
        sunrise: "6:12 AM",
        sunset: "5:18 PM"
    },
    daily: [
        { date: "2026-12-11", condition: "sunny", high: 28, low: 20 },
        { date: "2026-12-12", condition: "partly cloudy", high: 27, low: 19 },
        { date: "2026-12-13", condition: "rain", high: 24, low: 18 },
        { date: "2026-12-14", condition: "cloudy", high: 26, low: 19 },
        { date: "2026-12-15", condition: "sunny", high: 29, low: 21 },
        { date: "2026-12-16", condition: "showers", high: 25, low: 18 },
        { date: "2026-12-17", condition: "sunny", high: 28, low: 20 }
    ]
};

let unit = "C";


// Helper functions
function toFahrenheit(c) {
    return c * 9 / 5 + 32;
}

function formatTemp(c) {
    const value = unit === "C" ? c : toFahrenheit(c);
    return `${Math.round(value)}°${unit}`;
}

function getWeatherEmoji(condition) {
    const emojis = {
        "sunny": "☀️",
        "partly cloudy": "⛅",
        "cloudy": "☁️",
        "rain": "🌧️",
        "showers": "🌦️"
    };
    return emojis[condition] || "🌡️";
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}


// Fill the current weather and highlight cards
function renderCurrent(data) {
    setText("city-name", data.city);
    setText("current-date", new Date(data.date).toLocaleDateString("en-IN", {
        weekday: "long", month: "long", day: "numeric"
    }));
    setText("temperature", formatTemp(data.temperature));
    setText("weather-condition", data.condition);
    setText("feels-like", `Feels like ${formatTemp(data.feelsLike)}`);
    setText("weather-icon", getWeatherEmoji(data.condition));
    setText("wind-speed", `${data.wind} km/h`);
    setText("humidity", `${data.humidity}%`);
    setText("pressure", `${data.pressure} hPa`);
    setText("max-temp", formatTemp(data.maxTemp));
    setText("min-temp", formatTemp(data.minTemp));
    setText("sunrise", data.sunrise);
    setText("sunset", data.sunset);

    // Used by CSS to tint the background
    document.body.dataset.condition = data.condition;
}


// Create the seven forecast cards
function renderForecast(days) {
    document.getElementById("forecast-container").innerHTML = days.map(day => `
        <article class="forecast-card">
            <h3>${new Date(day.date).toLocaleDateString("en-IN", { weekday: "short" })}</h3>
            <span class="forecast-icon">${getWeatherEmoji(day.condition)}</span>
            <p class="forecast-high">${formatTemp(day.high)}</p>
            <p class="forecast-low">${formatTemp(day.low)}</p>
        </article>
    `).join("");
}

function render() {
    renderCurrent(sampleWeather.current);
    renderForecast(sampleWeather.daily);
}


// °C / °F toggle
const unitToggle = document.getElementById("unit-toggle");

unitToggle.addEventListener("click", () => {
    unit = unit === "C" ? "F" : "C";
    unitToggle.textContent = unit === "C" ? "Show °F" : "Show °C";
    render();
});


// City search
const searchForm = document.getElementById("search-form");
const searchMessage = document.getElementById("search-message");

searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const city = document.getElementById("city-input").value.trim();

    if (!city) {
        searchMessage.textContent = "Enter a city name to search.";
        searchMessage.style.color = "#d04444";
        return;
    }

    sampleWeather.current.city = city;
    render();
    searchMessage.textContent = `Showing sample data for ${city}`;
    searchMessage.style.color = "#23865b";
});

render();


// Sample current weather data
const weatherData = {
    city: "Guwahati, IN",
    temperature: 26,
    condition: "Partly Cloudy",
    feelsLike: 28,
    icon: "🌤️",
    wind: 12,
    humidity: 68,
    pressure: 1013,
    maxTemp: 28,
    minTemp: 20,
    sunrise: "6:12 AM",
    sunset: "5:18 PM"
};


// Seven-day forecast data
const forecastData = [
    { day: "Saturday", icon: "☀️", high: 28, low: 20 },
    { day: "Sunday", icon: "⛅", high: 27, low: 19 },
    { day: "Monday", icon: "🌧️", high: 24, low: 18 },
    { day: "Tuesday", icon: "☁️", high: 26, low: 19 },
    { day: "Wednesday", icon: "☀️", high: 29, low: 21 },
    { day: "Thursday", icon: "🌦️", high: 25, low: 18 },
    { day: "Friday", icon: "☀️", high: 28, low: 20 }
];

// Display current weather information
function displayWeather(data) {
    document.getElementById("city-name").textContent = data.city;
    document.getElementById("temperature").textContent = `${data.temperature}°C`;
    document.getElementById("weather-condition").textContent = data.condition;
    document.getElementById("feels-like").textContent = `Feels like ${data.feelsLike}°C`;
    document.getElementById("weather-icon").textContent = data.icon;

    document.getElementById("wind-speed").textContent = `${data.wind} km/h`;
    document.getElementById("humidity").textContent = `${data.humidity}%`;
    document.getElementById("pressure").textContent = `${data.pressure} hPa`;

    document.getElementById("max-temp").textContent = `${data.maxTemp}°C`;
    document.getElementById("min-temp").textContent = `${data.minTemp}°C`;
    document.getElementById("sunrise").textContent = data.sunrise;
    document.getElementById("sunset").textContent = data.sunset;
}


// Display seven-day forecast
function displayForecast(days) {
    const forecastContainer = document.getElementById("forecast-container");

    forecastContainer.innerHTML = days.map(day => `
        <article class="forecast-card">
            <h3>${day.day}</h3>
            <span class="forecast-icon">${day.icon}</span>
            <p class="forecast-high">${day.high}°</p>
            <p class="forecast-low">${day.low}°</p>
        </article>
    `).join("");
}


// Load sample weather data
displayWeather(weatherData);
displayForecast(forecastData);


// Sample weather information for different cities
const cityWeather = {
    guwahati: weatherData,

    delhi: {
        city: "Delhi, IN",
        temperature: 24,
        condition: "Clear Sky",
        feelsLike: 25,
        icon: "☀️",
        wind: 10,
        humidity: 45,
        pressure: 1015,
        maxTemp: 27,
        minTemp: 16,
        sunrise: "6:45 AM",
        sunset: "5:25 PM"
    },

    mumbai: {
        city: "Mumbai, IN",
        temperature: 30,
        condition: "Partly Cloudy",
        feelsLike: 33,
        icon: "⛅",
        wind: 15,
        humidity: 75,
        pressure: 1012,
        maxTemp: 32,
        minTemp: 25,
        sunrise: "6:55 AM",
        sunset: "6:05 PM"
    }
};


// Handle city search
const searchForm = document.getElementById("search-form");


const searchMessage = document.getElementById("search-message");

// Handle city search
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const cityInput = document.getElementById("city-input");
    const city = cityInput.value.trim().toLowerCase();

    if (cityWeather[city]) {
        displayWeather(cityWeather[city]);
        searchMessage.textContent = `Weather updated for ${cityWeather[city].city}`;
        searchMessage.style.color = "#23865b";
    } else {
        searchMessage.textContent = "City not found. Try Guwahati, Delhi or Mumbai.";
        searchMessage.style.color = "#d04444";
    }
});

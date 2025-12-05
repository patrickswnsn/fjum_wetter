// Open-Meteo API URLs - Kein API-Key erforderlich
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// DOM Elemente
const locationInput = document.getElementById('location-input');
const searchBtn = document.getElementById('search-btn');
const weatherResult = document.getElementById('weather-result');
const errorMessage = document.getElementById('error-message');

// Wetter-Anzeige Elemente
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const locationName = document.getElementById('location-name');
const weatherDescription = document.getElementById('weather-description');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const feelsLike = document.getElementById('feels-like');

// WMO Weather Codes zu Beschreibungen und Icons
const weatherCodes = {
    0: { description: 'Sonnig', icon: '☀️' },
    1: { description: 'Überwiegend sonnig', icon: '🌤️' },
    2: { description: 'Teilweise bewölkt', icon: '⛅' },
    3: { description: 'Bewölkt', icon: '☁️' },
    45: { description: 'Nebelig', icon: '🌫️' },
    48: { description: 'Nebel mit Reif', icon: '🌫️' },
    51: { description: 'Leichter Nieselregen', icon: '🌧️' },
    53: { description: 'Nieselregen', icon: '🌧️' },
    55: { description: 'Starker Nieselregen', icon: '🌧️' },
    56: { description: 'Gefrierender Nieselregen', icon: '🌧️' },
    57: { description: 'Starker gefrierender Nieselregen', icon: '🌧️' },
    61: { description: 'Leichter Regen', icon: '🌧️' },
    63: { description: 'Regen', icon: '🌧️' },
    65: { description: 'Starker Regen', icon: '🌧️' },
    66: { description: 'Gefrierender Regen', icon: '🌧️' },
    67: { description: 'Starker gefrierender Regen', icon: '🌧️' },
    71: { description: 'Leichter Schneefall', icon: '🌨️' },
    73: { description: 'Schneefall', icon: '🌨️' },
    75: { description: 'Starker Schneefall', icon: '🌨️' },
    77: { description: 'Schneekörner', icon: '🌨️' },
    80: { description: 'Leichte Regenschauer', icon: '🌦️' },
    81: { description: 'Regenschauer', icon: '🌦️' },
    82: { description: 'Starke Regenschauer', icon: '🌦️' },
    85: { description: 'Leichte Schneeschauer', icon: '🌨️' },
    86: { description: 'Starke Schneeschauer', icon: '🌨️' },
    95: { description: 'Gewitter', icon: '⛈️' },
    96: { description: 'Gewitter mit leichtem Hagel', icon: '⛈️' },
    99: { description: 'Gewitter mit Hagel', icon: '⛈️' }
};

// Event Listeners
searchBtn.addEventListener('click', searchWeather);
locationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWeather();
    }
});

// Wetter suchen
async function searchWeather() {
    const location = locationInput.value.trim();
    
    if (!location) {
        showError('Bitte gib einen Ort ein.');
        return;
    }
    
    try {
        hideError();
        hideWeather();
        
        // 1. Geocoding - Ort zu Koordinaten
        const geoResponse = await fetch(
            `${GEOCODING_URL}?name=${encodeURIComponent(location)}&count=1&language=de`
        );
        
        if (!geoResponse.ok) {
            throw new Error('Fehler bei der Ortssuche');
        }
        
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('Ort nicht gefunden');
        }
        
        const place = geoData.results[0];
        
        // 2. Wetterdaten abrufen
        const weatherResponse = await fetch(
            `${WEATHER_URL}?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
        );
        
        if (!weatherResponse.ok) {
            throw new Error('Fehler beim Laden der Wetterdaten');
        }
        
        const weatherData = await weatherResponse.json();
        
        displayWeather(weatherData, place);
        
    } catch (error) {
        showError(error.message || 'Fehler beim Laden der Wetterdaten.');
    }
}

// Wetterdaten anzeigen
function displayWeather(weatherData, place) {
    const current = weatherData.current;
    const code = current.weather_code;
    const weather = weatherCodes[code] || { description: 'Unbekannt', icon: '❓' };
    
    // Icon als Text-Emoji anzeigen
    weatherIcon.style.display = 'none';
    const iconContainer = weatherIcon.parentElement;
    let emojiEl = document.getElementById('weather-emoji');
    if (!emojiEl) {
        emojiEl = document.createElement('span');
        emojiEl.id = 'weather-emoji';
        emojiEl.style.fontSize = '4rem';
        iconContainer.insertBefore(emojiEl, weatherIcon);
    }
    emojiEl.textContent = weather.icon;
    
    temperature.textContent = Math.round(current.temperature_2m);
    locationName.textContent = `${place.name}, ${place.country}`;
    weatherDescription.textContent = weather.description;
    humidity.textContent = current.relative_humidity_2m;
    wind.textContent = Math.round(current.wind_speed_10m);
    feelsLike.textContent = Math.round(current.apparent_temperature);
    
    weatherResult.classList.remove('hidden');
}

// Fehler anzeigen
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    hideWeather();
}

// Fehler ausblenden
function hideError() {
    errorMessage.classList.add('hidden');
}

// Wetter ausblenden
function hideWeather() {
    weatherResult.classList.add('hidden');
}

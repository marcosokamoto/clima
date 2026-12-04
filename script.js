
/* ========================================
   CLIMA — LÓGICA DA APLICAÇÃO
   API: Open-Meteo
======================================== */

"use strict";

/* ========================================
   ELEMENTOS
======================================== */

const elements = {
    searchForm: document.querySelector("#search-form"),
    cityInput: document.querySelector("#city-input"),
    searchButton: document.querySelector("#search-button"),
    locationButton: document.querySelector("#location-button"),
    searchFeedback: document.querySelector("#search-feedback"),
    searchResults: document.querySelector("#search-results"),

    weatherSection: document.querySelector("#weather-section"),
    welcomeSection: document.querySelector("#welcome-section"),
    loadingSection: document.querySelector("#loading-section"),
    errorSection: document.querySelector("#error-section"),
    errorMessage: document.querySelector("#error-message"),
    retryButton: document.querySelector("#retry-button"),

    cityName: document.querySelector("#city-name"),
    cityDate: document.querySelector("#city-date"),
    currentIcon: document.querySelector("#current-icon"),
    currentTemperature: document.querySelector("#current-temperature"),
    currentDescription: document.querySelector("#current-description"),
    feelsLike: document.querySelector("#feels-like"),
    currentMax: document.querySelector("#current-max"),
    currentMin: document.querySelector("#current-min"),

    sunrise: document.querySelector("#sunrise"),
    sunset: document.querySelector("#sunset"),

    humidity: document.querySelector("#humidity"),
    windSpeed: document.querySelector("#wind-speed"),
    windDirection: document.querySelector("#wind-direction"),
    rainProbability: document.querySelector("#rain-probability"),
    uvIndex: document.querySelector("#uv-index"),
    uvDescription: document.querySelector("#uv-description"),

    hourlyForecast: document.querySelector("#hourly-forecast"),
    dailyForecast: document.querySelector("#daily-forecast"),

    unitToggle: document.querySelector("#unit-toggle"),
    unitLabel: document.querySelector("#unit-label"),
    themeToggle: document.querySelector("#theme-toggle"),
    themeIcon: document.querySelector("#theme-icon")
};

/* ========================================
   CONFIGURAÇÕES E ESTADO
======================================== */

const API = {
    geocoding: "https://geocoding-api.open-meteo.com/v1/search",
    forecast: "https://api.open-meteo.com/v1/forecast"
};

const state = {
    unit: "celsius",
    theme: "dark",
    weather: null,
    location: null,
    lastAction: null,
    requestId: 0,
    searchId: 0
};

/* ========================================
   CORES DOS TEMAS
======================================== */

const themeColors = {
    dark: "#0b1014",
    light: "#f5f7f8"
};

function updateThemeColor() {
    const metaThemeColor = document.querySelector(
        'meta[name="theme-color"]'
    );

    if (!metaThemeColor) return;

    metaThemeColor.setAttribute(
        "content",
        themeColors[state.theme]
    );
}

/* ========================================
   DESCRIÇÕES METEOROLÓGICAS
======================================== */

const weatherConditions = {
    0: { description: "Céu limpo", icon: "☀️" },
    1: { description: "Predominantemente limpo", icon: "🌤️" },
    2: { description: "Parcialmente nublado", icon: "⛅" },
    3: { description: "Nublado", icon: "☁️" },
    45: { description: "Neblina", icon: "🌫️" },
    48: { description: "Neblina com geada", icon: "🌫️" },
    51: { description: "Garoa leve", icon: "🌦️" },
    53: { description: "Garoa moderada", icon: "🌦️" },
    55: { description: "Garoa intensa", icon: "🌧️" },
    56: { description: "Garoa congelante leve", icon: "🌧️" },
    57: { description: "Garoa congelante intensa", icon: "🌧️" },
    61: { description: "Chuva leve", icon: "🌧️" },
    63: { description: "Chuva moderada", icon: "🌧️" },
    65: { description: "Chuva intensa", icon: "🌧️" },
    66: { description: "Chuva congelante leve", icon: "🌧️" },
    67: { description: "Chuva congelante intensa", icon: "🌧️" },
    71: { description: "Neve leve", icon: "🌨️" },
    73: { description: "Neve moderada", icon: "🌨️" },
    75: { description: "Neve intensa", icon: "❄️" },
    77: { description: "Grãos de neve", icon: "❄️" },
    80: { description: "Pancadas de chuva leves", icon: "🌦️" },
    81: { description: "Pancadas de chuva moderadas", icon: "🌧️" },
    82: { description: "Pancadas de chuva intensas", icon: "⛈️" },
    85: { description: "Pancadas de neve leves", icon: "🌨️" },
    86: { description: "Pancadas de neve intensas", icon: "❄️" },
    95: { description: "Trovoadas", icon: "⛈️" },
    96: { description: "Trovoadas com granizo leve", icon: "⛈️" },
    99: { description: "Trovoadas com granizo intenso", icon: "⛈️" }
};

/* ========================================
   FUNÇÕES AUXILIARES
======================================== */

function getWeatherCondition(code, isDay = true) {
    const condition = weatherConditions[code] || {
        description: "Condição desconhecida",
        icon: "🌤️"
    };

    if (code === 0 && !isDay) {
        return {
            description: "Céu limpo",
            icon: "🌙"
        };
    }

    if (code === 1 && !isDay) {
        return {
            description: "Predominantemente limpo",
            icon: "🌙"
        };
    }

    return condition;
}

/*
   A API já retorna os valores na unidade escolhida.
   Não realizar conversão manual novamente.
*/

function convertTemperature(value) {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "--";
    }

    return Math.round(value);
}

function getTemperatureSymbol() {
    return state.unit === "celsius" ? "°C" : "°F";
}

function formatTemperature(value) {
    return `${convertTemperature(value)}°`;
}

function formatTime(value) {
    if (!value) return "--:--";

    return value.slice(11, 16);
}

function formatDate(value, options = {}) {
    if (!value) return "--";

    const [year, month, day] = value.slice(0, 10)
        .split("-")
        .map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    return new Intl.DateTimeFormat("pt-BR", {
        timeZone: "UTC",
        ...options
    }).format(date);
}

function getDayName(value) {
    return formatDate(value, {
        weekday: "long"
    });
}

function getShortDayName(value) {
    return formatDate(value, {
        weekday: "short"
    }).replace(".", "");
}

function getWindDirection(degrees) {
    if (!Number.isFinite(degrees)) {
        return "--";
    }

    const directions = [
        "Norte",
        "Nordeste",
        "Leste",
        "Sudeste",
        "Sul",
        "Sudoeste",
        "Oeste",
        "Noroeste"
    ];

    const index = Math.round(degrees / 45) % 8;

    return directions[index];
}

function getUVDescription(value) {
    if (value === null || value === undefined) {
        return "Não disponível";
    }

    if (value <= 2) return "Baixo";
    if (value <= 5) return "Moderado";
    if (value <= 7) return "Alto";
    if (value <= 10) return "Muito alto";

    return "Extremo";
}

function getCurrentDateTime() {
    if (!state.weather) return "";

    const time = state.weather.current.time;

    return `${getDayName(time)}, ${formatDate(time, {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}`;
}

/* ========================================
   CONTROLE DAS TELAS
======================================== */

function showLoading() {
    elements.welcomeSection.hidden = true;
    elements.weatherSection.hidden = true;
    elements.errorSection.hidden = true;
    elements.loadingSection.hidden = false;

    elements.searchFeedback.textContent = "";
    elements.searchResults.replaceChildren();

    elements.searchButton.disabled = true;
}

function hideLoading() {
    elements.loadingSection.hidden = true;
    elements.searchButton.disabled = false;
}

function showError(message) {
    hideLoading();

    elements.weatherSection.hidden = true;
    elements.welcomeSection.hidden = true;
    elements.errorSection.hidden = false;

    elements.errorMessage.textContent = message;
}

function showWeather() {
    hideLoading();

    elements.errorSection.hidden = true;
    elements.welcomeSection.hidden = true;
    elements.weatherSection.hidden = false;

    elements.searchFeedback.textContent = "";
}

/* ========================================
   PESQUISA DE CIDADES
======================================== */

async function searchCities(city) {
    const params = new URLSearchParams({
        name: city,
        count: "6",
        language: "pt",
        format: "json"
    });

    const response = await fetch(`${API.geocoding}?${params}`);

    if (!response.ok) {
        throw new Error("Não foi possível pesquisar as cidades.");
    }

    const data = await response.json();

    return data.results || [];
}

function displaySearchResults(cities) {
    elements.searchResults.replaceChildren();

    if (!cities.length) {
        elements.searchFeedback.textContent =
            "Nenhuma cidade encontrada. Verifique o nome e tente novamente.";

        return;
    }

    elements.searchFeedback.textContent =
        "Selecione a cidade desejada:";

    cities.forEach(city => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "search-result";

        const cityName = document.createElement("strong");
        cityName.textContent = city.name;

        const locationInfo = document.createElement("span");

        const locationParts = [
            city.admin1,
            city.country
        ].filter(Boolean);

        locationInfo.textContent = locationParts.join(", ");

        button.append(cityName, locationInfo);

        button.addEventListener("click", () => {
            loadWeather({
                name: city.name,
                country: city.country || "",
                admin1: city.admin1 || "",
                latitude: city.latitude,
                longitude: city.longitude,
                timezone: city.timezone || "auto"
            });
        });

        elements.searchResults.appendChild(button);
    });
}

async function handleCitySearch(event) {
    event.preventDefault();

    const city = elements.cityInput.value.trim();

    if (!city) {
        elements.searchFeedback.textContent =
            "Digite o nome de uma cidade para continuar.";

        elements.cityInput.focus();
        return;
    }

    if (city.length < 2) {
        elements.searchFeedback.textContent =
            "Digite pelo menos duas letras.";

        return;
    }

    const searchId = ++state.searchId;

    state.lastAction = () => {
        elements.cityInput.value = city;
        handleCitySearch(new Event("submit", { cancelable: true }));
    };

    showLoading();

    try {
        const cities = await searchCities(city);

        if (searchId !== state.searchId) return;

        hideLoading();

        displaySearchResults(cities);

        if (!cities.length) {
            elements.welcomeSection.hidden = false;
        }

    } catch (error) {
        if (searchId !== state.searchId) return;

        showError(
            "Não foi possível pesquisar as cidades. Verifique sua conexão e tente novamente."
        );
    }
}

/* ========================================
   CONSULTA METEOROLÓGICA
======================================== */

async function fetchWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),

        current: [
            "temperature_2m",
            "apparent_temperature",
            "relative_humidity_2m",
            "is_day",
            "precipitation",
            "rain",
            "showers",
            "weather_code",
            "wind_speed_10m",
            "wind_direction_10m"
        ].join(","),

        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset",
            "uv_index_max",
            "precipitation_probability_max"
        ].join(","),

        forecast_days: "7",
        forecast_hours: "24",
        timezone: "auto",
        wind_speed_unit: "kmh",
        temperature_unit: state.unit === "celsius"
            ? "celsius"
            : "fahrenheit"
    });

    const response = await fetch(`${API.forecast}?${params}`);

    if (!response.ok) {
        throw new Error("Não foi possível consultar a previsão meteorológica.");
    }

    const data = await response.json();

    if (!data.current || !data.hourly || !data.daily) {
        throw new Error("A API retornou informações incompletas.");
    }

    return data;
}

/* ========================================
   CARREGAMENTO PRINCIPAL
======================================== */

async function loadWeather(location) {
    const requestId = ++state.requestId;

    state.location = location;
    state.lastAction = () => loadWeather(location);

    showLoading();

    try {
        const weather = await fetchWeather(
            location.latitude,
            location.longitude
        );

        if (requestId !== state.requestId) return;

        state.weather = weather;

        renderWeather();

        showWeather();

        elements.cityInput.value = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        if (requestId !== state.requestId) return;

        showError(
            "Não foi possível obter os dados meteorológicos. Verifique sua conexão e tente novamente."
        );
    }
}

/* ========================================
   LOCALIZAÇÃO DO USUÁRIO
======================================== */

function getUserLocation() {
    if (!navigator.geolocation) {
        showError(
            "Seu navegador não oferece suporte à localização geográfica."
        );

        return;
    }

    state.lastAction = getUserLocation;

    elements.locationButton.disabled = true;
    elements.searchFeedback.textContent =
        "Obtendo sua localização...";

    navigator.geolocation.getCurrentPosition(
        position => {
            elements.locationButton.disabled = false;

            const { latitude, longitude } = position.coords;

            loadWeather({
                name: "Sua localização",
                country: "",
                admin1: "",
                latitude,
                longitude,
                timezone: "auto"
            });
        },

        error => {
            elements.locationButton.disabled = false;

            const messages = {
                1: "Permissão de localização negada. Você pode pesquisar uma cidade manualmente.",
                2: "Não foi possível determinar sua localização.",
                3: "A solicitação de localização demorou demais."
            };

            elements.searchFeedback.textContent =
                messages[error.code] ||
                "Não foi possível acessar sua localização.";
        },

        {
            enableHighAccuracy: false,
            timeout: 12000,
            maximumAge: 300000
        }
    );
}

/* ========================================
   RENDERIZAÇÃO DO CLIMA ATUAL
======================================== */

function renderCurrentWeather() {
    const weather = state.weather;
    const current = weather.current;
    const daily = weather.daily;

    const condition = getWeatherCondition(
        current.weather_code,
        current.is_day === 1
    );

    const locationName = [
        state.location.name,
        state.location.admin1,
        state.location.country
    ].filter(Boolean);

    elements.cityName.textContent = locationName.join(", ");
    elements.cityDate.textContent = getCurrentDateTime();

    elements.currentIcon.textContent = condition.icon;
    elements.currentTemperature.textContent =
        formatTemperature(current.temperature_2m);

    elements.currentDescription.textContent =
        condition.description;

    elements.feelsLike.textContent =
        `Sensação térmica: ${formatTemperature(current.apparent_temperature)}`;

    elements.currentMax.textContent =
        `Máxima: ${formatTemperature(daily.temperature_2m_max[0])}`;

    elements.currentMin.textContent =
        `Mínima: ${formatTemperature(daily.temperature_2m_min[0])}`;

    elements.sunrise.textContent =
        formatTime(daily.sunrise[0]);

    elements.sunset.textContent =
        formatTime(daily.sunset[0]);
}

/* ========================================
   RENDERIZAÇÃO DOS DETALHES
======================================== */

function renderDetails() {
    const current = state.weather.current;
    const daily = state.weather.daily;

    const currentTime = current.time.slice(0, 13);

    const hourlyIndex = state.weather.hourly.time.findIndex(
        time => time.slice(0, 13) === currentTime
    );

    const probability = hourlyIndex >= 0
        ? state.weather.hourly.precipitation_probability[hourlyIndex]
        : null;

    elements.humidity.textContent =
        `${current.relative_humidity_2m}%`;

    elements.windSpeed.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    elements.windDirection.textContent =
        `Direção: ${getWindDirection(current.wind_direction_10m)}`;

    elements.rainProbability.textContent =
        probability === null ? "--%" : `${probability}%`;

    const uv = daily.uv_index_max[0];

    elements.uvIndex.textContent =
        uv === null || uv === undefined ? "--" : uv.toFixed(1);

    elements.uvDescription.textContent =
        getUVDescription(uv);
}

/* ========================================
   PREVISÃO POR HORA
======================================== */

function renderHourlyForecast() {
    const hourly = state.weather.hourly;
    const currentTime = state.weather.current.time.slice(0, 13);

    let startIndex = hourly.time.findIndex(
        time => time.slice(0, 13) >= currentTime
    );

    if (startIndex < 0) startIndex = 0;

    const fragment = document.createDocumentFragment();

    const count = Math.min(
        6,
        hourly.time.length - startIndex
    );

    for (let i = startIndex; i < startIndex + count; i++) {
        const condition = getWeatherCondition(
            hourly.weather_code[i],
            true
        );

        const item = document.createElement("div");
        item.className = "hourly-item";

        const time = document.createElement("span");
        time.className = "hourly-time";
        time.textContent = i === startIndex
            ? "Agora"
            : formatTime(hourly.time[i]);

        const icon = document.createElement("span");
        icon.className = "hourly-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = condition.icon;

        const temperature = document.createElement("strong");
        temperature.className = "hourly-temperature";
        temperature.textContent =
            formatTemperature(hourly.temperature_2m[i]);

        const rain = document.createElement("span");
        rain.className = "hourly-rain";

        const probability = hourly.precipitation_probability[i];

        rain.textContent = probability === null
            ? "--"
            : `${probability}% chuva`;

        item.append(time, icon, temperature, rain);

        fragment.appendChild(item);
    }

    elements.hourlyForecast.replaceChildren(fragment);
}

/* ========================================
   PREVISÃO DOS PRÓXIMOS DIAS
======================================== */

function renderDailyForecast() {
    const daily = state.weather.daily;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < daily.time.length; i++) {
        const condition = getWeatherCondition(
            daily.weather_code[i],
            true
        );

        const item = document.createElement("div");
        item.className = "daily-item";

        const day = document.createElement("span");
        day.className = "daily-day";

        day.textContent = i === 0
            ? "Hoje"
            : getShortDayName(daily.time[i]);

        const weather = document.createElement("div");
        weather.className = "daily-condition";

        const icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = condition.icon;

        const description = document.createElement("span");
        description.textContent = condition.description;

        weather.append(icon, description);

        const rain = document.createElement("span");
        rain.className = "daily-rain";

        const probability = daily.precipitation_probability_max[i];

        rain.textContent = probability === null
            ? "--"
            : `${probability}% chuva`;

        const temperatures = document.createElement("div");
        temperatures.className = "daily-temperatures";

        const maximum = document.createElement("span");
        maximum.textContent =
            formatTemperature(daily.temperature_2m_max[i]);

        const minimum = document.createElement("span");
        minimum.textContent =
            formatTemperature(daily.temperature_2m_min[i]);

        temperatures.append(maximum, minimum);

        item.append(day, weather, rain, temperatures);

        fragment.appendChild(item);
    }

    elements.dailyForecast.replaceChildren(fragment);
}

/* ========================================
   ATUALIZAÇÃO DA INTERFACE
======================================== */

function renderWeather() {
    renderCurrentWeather();
    renderDetails();
    renderHourlyForecast();
    renderDailyForecast();
}

/* ========================================
   ALTERAÇÃO DE TEMPERATURA
======================================== */

async function toggleTemperatureUnit() {
    if (state.unit === "celsius") {
        state.unit = "fahrenheit";
    } else {
        state.unit = "celsius";
    }

    elements.unitLabel.textContent =
        state.unit === "celsius" ? "°C" : "°F";

    if (state.weather && state.location) {
        await loadWeather(state.location);
    }
}

/* ========================================
   ALTERAÇÃO DE TEMA
======================================== */

function updateThemeIcon() {
    elements.themeIcon.innerHTML = state.theme === "dark"
        ? `
            <circle cx="12" cy="12" r="4"
                    stroke="currentColor" stroke-width="1.7"/>
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42
                     m11.3 11.3 1.42 1.42M2 12h2m16 0h2
                     M4.93 19.07l1.42-1.42
                     m11.3-11.3 1.42-1.42"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"/>
        `
        : `
            <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5
                     8.5 8.5 0 1 0 20.5 15.5Z"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"/>
        `;
}

function applyTheme() {
    document.documentElement.dataset.theme = state.theme;

    elements.themeToggle.setAttribute(
        "aria-label",
        state.theme === "dark"
            ? "Ativar modo claro"
            : "Ativar modo escuro"
    );

    updateThemeIcon();
    updateThemeColor();
}

function toggleTheme() {
    state.theme = state.theme === "dark"
        ? "light"
        : "dark";

    applyTheme();
}

/* ========================================
   NOVA TENTATIVA
======================================== */

function retryLastAction() {
    if (typeof state.lastAction === "function") {
        state.lastAction();
    }
}

/* ========================================
   EVENTOS
======================================== */

elements.searchForm.addEventListener(
    "submit",
    handleCitySearch
);

elements.locationButton.addEventListener(
    "click",
    getUserLocation
);

elements.unitToggle.addEventListener(
    "click",
    toggleTemperatureUnit
);

elements.themeToggle.addEventListener(
    "click",
    toggleTheme
);

elements.retryButton.addEventListener(
    "click",
    retryLastAction
);

/* ========================================
   INICIALIZAÇÃO
======================================== */

function initializeApp() {
    state.theme = "dark";

    elements.unitLabel.textContent = "°C";

    applyTheme();
}

initializeApp();

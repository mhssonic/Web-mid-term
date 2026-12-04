/* API endpoints — set USE_SAMPLE_DATA to true only when the live service is down */
const USE_SAMPLE_DATA = false;
const GEOCODE_URL = USE_SAMPLE_DATA
  ? "data/search.json"
  : "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = USE_SAMPLE_DATA
  ? "data/forecast.json"
  : "https://api.open-meteo.com/v1/forecast";

const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_PREFIX = "weather:";
const UNIT_KEY = "unit";
const RECENT_KEY = "recentCities";
const MAX_RECENT = 5;

/* Shared SVG icons for weather conditions */
const ICONS = {
  clear: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="12" fill="#f5b700"/><g stroke="#f5b700" stroke-width="3" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="58"/><line x1="6" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="58" y2="32"/><line x1="13" y1="13" x2="19" y2="19"/><line x1="45" y1="45" x2="51" y2="51"/><line x1="13" y1="51" x2="19" y2="45"/><line x1="45" y1="19" x2="51" y2="13"/></g></svg>`,
  partly: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="22" cy="24" r="9" fill="#f5b700"/><path d="M22 40h26a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 22 40z" fill="#90a4ae"/></svg>`,
  cloudy: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 42h30a11 11 0 0 0 0-22 14 14 0 0 0-26.6 4.2A10 10 0 0 0 18 42z" fill="#78909c"/></svg>`,
  fog: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 28h32a9 9 0 0 0 0-18 11 11 0 0 0-21.2 3.4A8 8 0 0 0 16 28z" fill="#90a4ae"/><g stroke="#78909c" stroke-width="3" stroke-linecap="round"><line x1="12" y1="36" x2="52" y2="36"/><line x1="16" y1="44" x2="48" y2="44"/><line x1="14" y1="52" x2="50" y2="52"/></g></svg>`,
  drizzle: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 30h28a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 18 30z" fill="#90a4ae"/><g stroke="#4fc3f7" stroke-width="2.5" stroke-linecap="round"><line x1="22" y1="38" x2="18" y2="48"/><line x1="32" y1="38" x2="28" y2="48"/><line x1="42" y1="38" x2="38" y2="48"/></g></svg>`,
  rain: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 28h28a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 18 28z" fill="#607d8b"/><g stroke="#2196f3" stroke-width="3" stroke-linecap="round"><line x1="22" y1="36" x2="16" y2="52"/><line x1="32" y1="36" x2="26" y2="52"/><line x1="42" y1="36" x2="36" y2="52"/></g></svg>`,
  snow: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 28h28a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 18 28z" fill="#90a4ae"/><g stroke="#81d4fa" stroke-width="2.5" stroke-linecap="round"><line x1="24" y1="36" x2="24" y2="52"/><line x1="18" y1="40" x2="30" y2="48"/><line x1="30" y1="40" x2="18" y2="48"/><line x1="40" y1="36" x2="40" y2="52"/><line x1="34" y1="40" x2="46" y2="48"/><line x1="46" y1="40" x2="34" y2="48"/></g></svg>`,
  showers: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 26h30a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 16 26z" fill="#607d8b"/><g stroke="#1e88e5" stroke-width="3" stroke-linecap="round"><line x1="20" y1="34" x2="14" y2="50"/><line x1="30" y1="34" x2="24" y2="50"/><line x1="40" y1="34" x2="34" y2="50"/><line x1="48" y1="36" x2="44" y2="48"/></g></svg>`,
  snowShowers: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 26h30a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 16 26z" fill="#78909c"/><g fill="#b3e5fc"><circle cx="22" cy="40" r="2.5"/><circle cx="32" cy="46" r="2.5"/><circle cx="42" cy="40" r="2.5"/><circle cx="28" cy="36" r="2"/><circle cx="38" cy="50" r="2"/></g></svg>`,
  thunder: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 26h28a10 10 0 0 0 0-20 12 12 0 0 0-23.2 3.2A9 9 0 0 0 18 26z" fill="#546e7a"/><polygon points="30,30 22,44 30,44 26,56 42,38 32,38 36,30" fill="#ffc107"/></svg>`,
  unknown: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="18" fill="none" stroke="#90a4ae" stroke-width="3"/><text x="32" y="38" text-anchor="middle" font-size="22" fill="#90a4ae" font-family="sans-serif">?</text></svg>`
};

/* Map a WMO weather_code to Persian label and SVG once for the whole app */
function weatherFromCode(code) {
  const n = Number(code);
  if (n === 0) return { labelFa: "صاف", svg: ICONS.clear };
  if (n === 1 || n === 2) return { labelFa: "کمی ابری", svg: ICONS.partly };
  if (n === 3) return { labelFa: "ابری", svg: ICONS.cloudy };
  if (n === 45 || n === 48) return { labelFa: "مه", svg: ICONS.fog };
  if ([51, 53, 55, 56, 57].includes(n)) return { labelFa: "نم‌نم باران", svg: ICONS.drizzle };
  if ([61, 63, 65, 66, 67].includes(n)) return { labelFa: "باران", svg: ICONS.rain };
  if ([71, 73, 75, 77].includes(n)) return { labelFa: "برف", svg: ICONS.snow };
  if ([80, 81, 82].includes(n)) return { labelFa: "رگبار باران", svg: ICONS.showers };
  if ([85, 86].includes(n)) return { labelFa: "رگبار برف", svg: ICONS.snowShowers };
  if ([95, 96, 99].includes(n)) return { labelFa: "رعدوبرق", svg: ICONS.thunder };
  return { labelFa: "نامشخص", svg: ICONS.unknown };
}

/* DOM references */
const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const recentEl = document.getElementById("recent-cities");
const messageEl = document.getElementById("message");
const resultsEl = document.getElementById("city-results");
const currentEl = document.getElementById("current-weather");
const forecastEl = document.getElementById("forecast");
const unitCBtn = document.getElementById("unit-c");
const unitFBtn = document.getElementById("unit-f");

/* App state kept in memory for unit re-renders */
let currentCity = null;
let currentForecast = null;
let currentCacheMeta = null;
let unit = loadUnit();
/* Blocks overlapping search and weather operations */
let isBusy = false;

/* Load preferred temperature unit from localStorage */
function loadUnit() {
  const saved = localStorage.getItem(UNIT_KEY);
  return saved === "f" ? "f" : "c";
}

/* Persist temperature unit preference */
function saveUnit(next) {
  unit = next;
  localStorage.setItem(UNIT_KEY, next);
  unitCBtn.classList.toggle("is-active", next === "c");
  unitFBtn.classList.toggle("is-active", next === "f");
}

/* Convert Celsius to Fahrenheit when needed */
function convertTemp(celsius) {
  const value = unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(value * 10) / 10;
}

/* Return the display unit symbol */
function unitSymbol() {
  return unit === "f" ? "°F" : "°C";
}

/* Build a stable cache key from coordinates */
function cacheKey(lat, lon) {
  return `${CACHE_PREFIX}${lat},${lon}`;
}

/* Read a cached forecast entry if it exists */
function getCached(lat, lon) {
  try {
    const raw = localStorage.getItem(cacheKey(lat, lon));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* Store forecast data with a fetch timestamp */
function setCached(lat, lon, data) {
  const entry = { fetchedAt: Date.now(), data };
  localStorage.setItem(cacheKey(lat, lon), JSON.stringify(entry));
  return entry;
}

/* Decide whether a cache entry is still fresh (under 30 minutes) */
function isFresh(entry) {
  return entry && Date.now() - entry.fetchedAt < CACHE_TTL_MS;
}

/* Minutes elapsed since a cache entry was stored */
function minutesAgo(entry) {
  return Math.max(1, Math.round((Date.now() - entry.fetchedAt) / 60000));
}

/* Show a status or error message in the dedicated page area */
function showMessage(text, type = "info") {
  messageEl.hidden = false;
  messageEl.textContent = text;
  messageEl.classList.toggle("is-error", type === "error");
  messageEl.classList.toggle("is-cache", type === "cache");
}

/* Hide the message area */
function clearMessage() {
  messageEl.hidden = true;
  messageEl.textContent = "";
  messageEl.classList.remove("is-error", "is-cache");
}

/* Clear in-memory weather display without touching localStorage cache */
function clearWeatherState() {
  currentCity = null;
  currentForecast = null;
  currentCacheMeta = null;
  currentEl.hidden = true;
  forecastEl.hidden = true;
}

/* Disable or restore interactive controls while an operation is pending */
function setLoading(isLoading) {
  isBusy = isLoading;
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? "در حال جستجو…" : "جستجو";
  recentEl.querySelectorAll(".recent-btn").forEach((btn) => {
    btn.disabled = isLoading;
  });
  resultsEl.querySelectorAll(".city-option").forEach((btn) => {
    btn.disabled = isLoading;
  });
}

/* Geocode a city name via Open-Meteo (or sample file) */
async function searchCities(name) {
  if (USE_SAMPLE_DATA) {
    const response = await fetch(GEOCODE_URL);
    if (!response.ok) throw new Error("network");
    return response.json();
  }
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(name)}&count=5&language=fa`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("network");
  return response.json();
}

/* Fetch current + 7-day forecast for given coordinates */
async function fetchForecast(lat, lon) {
  if (USE_SAMPLE_DATA) {
    const response = await fetch(FORECAST_URL);
    if (!response.ok) throw new Error("network");
    return response.json();
  }
  const url =
    `${FORECAST_URL}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=auto&forecast_days=7`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("network");
  return response.json();
}

/* Apply city, forecast, and cache metadata together before rendering */
function setWeatherState(city, forecast, cacheMeta) {
  currentCity = city;
  currentForecast = forecast;
  currentCacheMeta = cacheMeta;
}

/* Load weather for a city, preferring fresh cache when available */
async function loadWeather(city, options = {}) {
  const { fromCacheNotice = true, manageLoading = true } = options;

  /* Nested calls from onSearchSubmit already hold the loading lock */
  if (manageLoading) {
    if (isBusy) return;
    setLoading(true);
  }

  resultsEl.hidden = true;
  resultsEl.innerHTML = "";

  const cached = getCached(city.latitude, city.longitude);

  try {
    if (isFresh(cached)) {
      setWeatherState(city, cached.data, {
        fromCache: true,
        stale: false,
        entry: cached
      });
      renderAll();
      saveRecent(city);
      if (fromCacheNotice) {
        showMessage(
          `داده از حافظهٔ موقت آمده و ${minutesAgo(cached)} دقیقه پیش گرفته شده است.`,
          "cache"
        );
      }
      return;
    }

    const data = await fetchForecast(city.latitude, city.longitude);
    const entry = setCached(city.latitude, city.longitude, data);
    setWeatherState(city, data, { fromCache: false, stale: false, entry });
    renderAll();
    saveRecent(city);
    clearMessage();
  } catch {
    if (cached) {
      setWeatherState(city, cached.data, {
        fromCache: true,
        stale: true,
        entry: cached
      });
      renderAll();
      saveRecent(city);
      showMessage(
        `ارتباط با سرویس برقرار نشد. دادهٔ قدیمی‌تر از حافظهٔ موقت نمایش داده می‌شود (${minutesAgo(cached)} دقیقه پیش).`,
        "cache"
      );
    } else {
      clearWeatherState();
      showMessage("خطا در برقراری ارتباط با سرویس هوا. لطفاً دوباره تلاش کنید.", "error");
    }
  } finally {
    if (manageLoading) setLoading(false);
  }
}

/* Handle a city-result click only when no operation is pending */
function onCityOptionClick(city) {
  if (isBusy) return;
  loadWeather(city);
}

/* Render a list of geocoding matches for the user to pick */
function renderCityResults(results) {
  clearWeatherState();
  resultsEl.hidden = false;
  resultsEl.innerHTML = "";

  results.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-option";
    btn.disabled = isBusy;
    const admin = city.admin1 ? `${city.admin1}، ` : "";
    btn.innerHTML =
      `<span class="city-option-name">${escapeHtml(city.name)}</span>` +
      `<span class="city-option-meta">${escapeHtml(admin + (city.country || ""))}</span>`;
    btn.addEventListener("click", () => onCityOptionClick(city));
    resultsEl.appendChild(btn);
  });
}

/* Escape text before inserting into HTML */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Persian weekday label; first forecast day uses امروز */
function dayLabel(dateStr, index) {
  if (index === 0) return "امروز";
  return new Date(dateStr).toLocaleDateString("fa-IR", { weekday: "long" });
}

/* Draw the large current-weather card */
function renderCurrent() {
  if (!currentCity || !currentForecast) {
    currentEl.hidden = true;
    return;
  }

  const { current, current_units: units } = currentForecast;
  const weather = weatherFromCode(current.weather_code);
  const isDay = Number(current.is_day) === 1;
  const temp = convertTemp(current.temperature_2m);
  const feels = convertTemp(current.apparent_temperature);
  const country = currentCity.country || "";
  const place = country ? `${currentCity.name}، ${country}` : currentCity.name;

  currentEl.hidden = false;
  currentEl.classList.toggle("is-day", isDay);
  currentEl.classList.toggle("is-night", !isDay);

  const badge = currentCacheMeta?.stale
    ? `<span class="cache-badge">دادهٔ قدیمی از حافظهٔ موقت</span>`
    : "";

  currentEl.innerHTML = `
    <div class="current-top">
      <div>
        <h2 class="current-place">${escapeHtml(place)}</h2>
        ${currentCity.admin1 ? `<p class="current-country">${escapeHtml(currentCity.admin1)}</p>` : ""}
      </div>
      <div class="current-icon">${weather.svg}</div>
    </div>
    <div class="current-temp-row">
      <span class="current-temp">${temp}${unitSymbol()}</span>
      <span class="current-feels">احساسی ${feels}${unitSymbol()}</span>
    </div>
    <p class="current-desc">${weather.labelFa}</p>
    <div class="current-meta">
      <span>رطوبت: ${current.relative_humidity_2m}${units.relative_humidity_2m}</span>
      <span>باد: ${current.wind_speed_10m} ${units.wind_speed_10m}</span>
    </div>
    ${badge}
  `;
}

/* Draw the seven daily forecast cards */
function renderDaily() {
  if (!currentForecast?.daily) {
    forecastEl.hidden = true;
    return;
  }

  const daily = currentForecast.daily;
  forecastEl.hidden = false;
  forecastEl.innerHTML = daily.time
    .map((dateStr, i) => {
      const weather = weatherFromCode(daily.weather_code[i]);
      const max = convertTemp(daily.temperature_2m_max[i]);
      const min = convertTemp(daily.temperature_2m_min[i]);
      const precip = daily.precipitation_probability_max[i];
      return `
        <article class="forecast-card">
          <p class="forecast-day">${dayLabel(dateStr, i)}</p>
          <div class="forecast-icon">${weather.svg}</div>
          <p class="forecast-temps">${max}${unitSymbol()} <span class="min">/ ${min}${unitSymbol()}</span></p>
          <p class="forecast-precip">احتمال بارش ${precip}٪</p>
        </article>
      `;
    })
    .join("");
}

/* Re-render weather sections from in-memory state */
function renderAll() {
  renderCurrent();
  renderDaily();
}

/* Read the recent-cities list from localStorage */
function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/* Save a city to the recent list (max five, newest first) */
function saveRecent(city) {
  const list = loadRecent().filter(
    (item) => !(item.latitude === city.latitude && item.longitude === city.longitude)
  );
  list.unshift({
    name: city.name,
    country: city.country || "",
    admin1: city.admin1 || "",
    latitude: city.latitude,
    longitude: city.longitude
  });
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  renderRecent();
}

/* Handle a recent-city click only when no operation is pending */
function onRecentCityClick(city) {
  if (isBusy) return;
  loadWeather(city);
}

/* Render recent city shortcut buttons under the search form */
function renderRecent() {
  const list = loadRecent();
  if (!list.length) {
    recentEl.hidden = true;
    recentEl.innerHTML = "";
    return;
  }

  recentEl.hidden = false;
  recentEl.innerHTML = "";
  list.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recent-btn";
    btn.disabled = isBusy;
    btn.textContent = city.country ? `${city.name} (${city.country})` : city.name;
    btn.addEventListener("click", () => onRecentCityClick(city));
    recentEl.appendChild(btn);
  });
}

/* Handle search form submit without reloading the page */
async function onSearchSubmit(event) {
  event.preventDefault();
  if (isBusy) return;

  const query = cityInput.value.trim();

  if (!query) {
    showMessage("لطفاً نام شهر را وارد کنید.", "error");
    resultsEl.hidden = true;
    return;
  }

  clearMessage();
  setLoading(true);

  try {
    const data = await searchCities(query);
    const results = data.results;

    if (!results || results.length === 0) {
      resultsEl.hidden = true;
      resultsEl.innerHTML = "";
      clearWeatherState();
      showMessage("شهری با این نام پیدا نشد.", "error");
      return;
    }

    if (results.length === 1) {
      /* Keep the parent loading lock until the nested forecast finishes */
      await loadWeather(results[0], { manageLoading: false });
      return;
    }

    clearMessage();
    renderCityResults(results);
  } catch {
    showMessage("خطا در برقراری ارتباط با سرویس جستجوی شهر. لطفاً دوباره تلاش کنید.", "error");
  } finally {
    setLoading(false);
  }
}

/* Wire unit toggle buttons without restoring cleared weather */
function onUnitClick(event) {
  const next = event.currentTarget.dataset.unit;
  if (next === unit) return;
  saveUnit(next);
  if (currentCity && currentForecast) renderAll();
}

/* Bootstrap event listeners and initial UI state */
function init() {
  form.addEventListener("submit", onSearchSubmit);
  unitCBtn.addEventListener("click", onUnitClick);
  unitFBtn.addEventListener("click", onUnitClick);
  saveUnit(unit);
  renderRecent();
}

init();

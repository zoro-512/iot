/**
 * IoT Data Simulator
 * Generates realistic sensor data when no real device is connected.
 * Updates an in-memory store every 5 seconds.
 * Also maintains history arrays for charts.
 */

const MAX_HISTORY = 288; // 24h at one point per 5 min (stored: 1 point per poll)

// In-memory store
const store = {
  temperature: 25.0,
  humidity: 55.0,
  relay_state: '0',
  deviceOnline: false,
  lastUpdated: new Date().toISOString(),

  // History for charts – arrays of { timestamp, value }
  temperatureHistory: [],
  humidityHistory: []
};

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const rand = (min, max) => Math.random() * (max - min) + min;

/**
 * Update simulated values with realistic drift
 */
const tick = () => {
  // Temperature: drift ±0.3, clamped 18–35°C
  store.temperature = clamp(
    store.temperature + rand(-0.3, 0.3),
    18,
    35
  );

  // Humidity: drift ±0.5, clamped 30–80%
  store.humidity = clamp(
    store.humidity + rand(-0.5, 0.5),
    30,
    80
  );

  store.lastUpdated = new Date().toISOString();

  // Add to history (keep last MAX_HISTORY points)
  const ts = Date.now();
  store.temperatureHistory.push({ timestamp: ts, value: parseFloat(store.temperature.toFixed(2)) });
  store.humidityHistory.push({ timestamp: ts, value: parseFloat(store.humidity.toFixed(2)) });

  if (store.temperatureHistory.length > MAX_HISTORY) store.temperatureHistory.shift();
  if (store.humidityHistory.length > MAX_HISTORY) store.humidityHistory.shift();
};

/**
 * Seed initial history so charts aren't empty on first load
 */
const seedHistory = () => {
  const now = Date.now();
  let temp = 25;
  let hum = 55;

  // Generate 288 historical data points (past 24h at 5-min intervals)
  for (let i = MAX_HISTORY; i >= 0; i--) {
    const ts = now - i * 5 * 60 * 1000; // 5-min intervals going back
    temp = clamp(temp + rand(-0.4, 0.4), 18, 35);
    hum = clamp(hum + rand(-0.6, 0.6), 30, 80);

    store.temperatureHistory.push({ timestamp: ts, value: parseFloat(temp.toFixed(2)) });
    store.humidityHistory.push({ timestamp: ts, value: parseFloat(hum.toFixed(2)) });
  }
};

/**
 * Start simulator cron (every 5 seconds)
 */
const startSimulator = () => {
  seedHistory();
  setInterval(tick, 5000);
  console.log('[Simulator] Started – generating device data every 5s');
};

/**
 * Get current simulated data
 */
const getSimulatedData = () => ({
  temperature: parseFloat(store.temperature.toFixed(2)),
  humidity: parseFloat(store.humidity.toFixed(2)),
  relay_state: store.relay_state,
  deviceOnline: store.deviceOnline,
  lastUpdated: store.lastUpdated,
  source: 'simulator'
});

/**
 * Get history for a variable and time range
 */
const getHistory = (variable, rangeHours = 1) => {
  const now = Date.now();
  const cutoff = now - rangeHours * 60 * 60 * 1000;
  const arr = variable === 'temperature' ? store.temperatureHistory : store.humidityHistory;
  return arr.filter(p => p.timestamp >= cutoff);
};

/**
 * Set relay state in simulated store
 */
const setRelay = (value) => {
  store.relay_state = String(value);
};

/**
 * Mark device as online/offline
 */
const setDeviceOnline = (status) => {
  store.deviceOnline = status;
};

module.exports = { startSimulator, getSimulatedData, getHistory, setRelay, setDeviceOnline, store };

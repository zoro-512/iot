const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { scanValueStore, setValue } = require('../services/anedya');
const { getSimulatedData, getHistory, setRelay, setDeviceOnline } = require('../services/simulator');

const router = express.Router();

// Helper: parse Anedya scanItems response into flat object
const parseAnedyaItems = (items = []) => {
  const result = {};
  items.forEach(item => {
    result[item.key] = item.value;
  });
  return result;
};

// GET /device/data – fetch latest sensor data
router.get('/data', authenticate, async (req, res) => {
  try {
    let data;
    let source = 'anedya';

    try {
      const anedyaResponse = await scanValueStore();
      const items = anedyaResponse?.items || anedyaResponse?.data?.items || [];

      if (items.length > 0) {
        const parsed = parseAnedyaItems(items);
        setDeviceOnline(true);
        data = {
          temperature: parseFloat(parsed.temperature || parsed.temp || 0),
          humidity: parseFloat(parsed.humidity || parsed.hum || 0),
          relay_state: parsed.relay_state || parsed.relay || '0',
          deviceOnline: true,
          lastUpdated: new Date().toISOString(),
          source: 'anedya'
        };
      } else {
        throw new Error('No items from Anedya');
      }
    } catch (anedyaError) {
      console.warn('[Device] Anedya fetch failed, using simulator:', anedyaError.message);
      setDeviceOnline(false);
      data = getSimulatedData();
      source = 'simulator';
    }

    res.json({ success: true, data, source });
  } catch (error) {
    console.error('[Device] Data fetch error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch device data.' });
  }
});

// GET /device/history?variable=temperature&range=1
router.get('/history', authenticate, async (req, res) => {
  try {
    const variable = req.query.variable || 'temperature';
    const range = parseInt(req.query.range) || 1;

    if (!['temperature', 'humidity'].includes(variable)) {
      return res.status(400).json({ success: false, message: 'Invalid variable. Use temperature or humidity.' });
    }

    const history = getHistory(variable, range);

    res.json({
      success: true,
      variable,
      range,
      data: history
    });
  } catch (error) {
    console.error('[Device] History error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch history.' });
  }
});

// POST /device/control – toggle relay (admin/operator only)
router.post('/control', authenticate, requireRole('admin', 'operator'), async (req, res) => {
  try {
    const { action, value } = req.body;

    if (action !== 'relay' || !['0', '1'].includes(String(value))) {
      return res.status(400).json({ success: false, message: 'Invalid control action. Use action=relay, value=0 or 1.' });
    }

    let anedyaSuccess = false;
    try {
      await setValue('relay_state', String(value), 'string');
      anedyaSuccess = true;
    } catch (anedyaError) {
      console.warn('[Device] Anedya relay set failed:', anedyaError.message);
    }

    // Update local simulator state regardless
    setRelay(value);

    res.json({
      success: true,
      message: `Relay turned ${value === '1' ? 'ON' : 'OFF'}.`,
      relay_state: String(value),
      anedyaSync: anedyaSuccess
    });
  } catch (error) {
    console.error('[Device] Control error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to control device.' });
  }
});

module.exports = router;

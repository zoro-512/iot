const axios = require('axios');

const ANEDYA_BASE_URL = `https://api.${process.env.ANEDYA_REGION}.anedya.io/v1`;
const HEADERS = () => ({
  'Authorization': `Bearer ${process.env.ANEDYA_API_KEY}`,
  'Content-Type': 'application/json',
  'x-project-id': process.env.ANEDYA_PROJECT_ID
});

/**
 * Scan all available items from Anedya ValueStore for a specific node
 */
const scanValueStore = async () => {
  const url = `${ANEDYA_BASE_URL}/valuestore/scanItems`;
  const body = {
    namespace: {
      scope: 'node',
      nodeId: process.env.ANEDYA_NODE_ID
    },
    pagination: { limit: 50 }
  };

  const response = await axios.post(url, body, { headers: HEADERS(), timeout: 8000 });
  return response.data;
};

/**
 * Get a specific value from Anedya ValueStore
 */
const getValue = async (key) => {
  const url = `${ANEDYA_BASE_URL}/valuestore/getValue`;
  const body = {
    namespace: {
      scope: 'node',
      nodeId: process.env.ANEDYA_NODE_ID
    },
    key
  };

  const response = await axios.post(url, body, { headers: HEADERS(), timeout: 8000 });
  return response.data;
};

/**
 * Set a value in Anedya ValueStore (e.g., relay state)
 */
const setValue = async (key, value, dtype = 'string') => {
  const url = `${ANEDYA_BASE_URL}/valuestore/setValue`;
  const body = {
    namespace: {
      scope: 'node',
      nodeId: process.env.ANEDYA_NODE_ID
    },
    key,
    value: String(value),
    dtype
  };

  const response = await axios.post(url, body, { headers: HEADERS(), timeout: 8000 });
  return response.data;
};

module.exports = { scanValueStore, getValue, setValue };

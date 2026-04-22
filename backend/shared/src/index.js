const { getDbConfig } = require('./env');
const { createPool } = require('./db');

module.exports = {
  getDbConfig,
  createPool
};

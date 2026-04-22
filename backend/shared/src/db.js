const { Pool } = require('pg');
const { getDbConfig } = require('./env');

function createPool(env = process.env) {
  return new Pool(getDbConfig(env));
}

module.exports = {
  createPool
};

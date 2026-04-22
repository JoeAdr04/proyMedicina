function required(name, value) {
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

function getDbConfig(env = process.env) {
  return {
    host: required('DB_HOST', env.DB_HOST),
    port: Number(env.DB_PORT || 5432),
    user: required('DB_USER', env.DB_USER),
    password: required('DB_PASSWORD', env.DB_PASSWORD),
    database: required('DB_NAME', env.DB_NAME)
  };
}

module.exports = {
  getDbConfig
};

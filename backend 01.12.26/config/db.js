const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: process.env.DB_DIALECT,

    dialectOptions: {
      options: {
        encrypt: false,
        trustServerCertificate: true,
           requestTimeout: 60000,
            connectTimeout: 30000,
      }
    },

    logging: false,

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
       evict: 1000,
    }
  },
);
module.exports = sequelize;
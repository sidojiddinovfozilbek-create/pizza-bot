const { Telegraf } = require('telegraf');
const config = require('../config/default');

module.exports = new Telegraf(config.botToken);

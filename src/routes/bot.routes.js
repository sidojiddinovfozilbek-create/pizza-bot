const botController = require('../controllers/botController');

module.exports = (bot) => {
  bot.start(botController.start);
  bot.on('message', botController.fallback);
};

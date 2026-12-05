'use strict'

// AFK-бот Dianka: стоит на месте и раз в минуту прыгает (анти-афк).
// Сервер - тот же, что у команды боевых ботов.

const config = {
  name: 'Dianka',
  host: process.env.MC_HOST || 'russiarus.aternos.me',
  port: parseInt(process.env.MC_PORT || '42731', 10),
  version: process.env.MC_VERSION || 'auto',
  runMinutes: parseInt(process.env.RUN_MINUTES || '240', 10)
}

module.exports = config

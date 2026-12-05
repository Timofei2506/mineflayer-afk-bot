'use strict'

// AFK-бот Dianka: подключается, стоит на месте и раз в минуту ПРЫГАЕТ,
// чтобы её не кикнули за неактивность. Никакого оружия, брони, охраны -
// её просто тп-ают туда, где нужно держать сервер онлайн.

const mineflayer = require('mineflayer')

function startAfkBot (cfg, version, endAt) {
  function spawnBot () {
    if (Date.now() > endAt) return

    const bot = mineflayer.createBot({
      host: cfg.host,
      port: cfg.port,
      username: cfg.name,
      version,
      auth: 'offline',
      checkTimeoutInterval: 60000
    })

    let jumpTimer = null

    bot.once('spawn', () => {
      console.log(`[${cfg.name}] вошла в игру (AFK-режим)`)
      // прыжок раз в минуту - анти-афк
      jumpTimer = setInterval(() => {
        if (!bot.entity) return
        try {
          bot.setControlState('jump', true)
          setTimeout(() => { try { bot.setControlState('jump', false) } catch (e) {} }, 350)
        } catch (e) { /* не готова */ }
      }, 60000)
    })

    bot.on('kicked', (reason) => {
      console.log(`[${cfg.name}] кикнута: ${JSON.stringify(reason).slice(0, 120)}`)
    })
    bot.on('error', (err) => {
      console.log(`[${cfg.name}] ошибка: ${err.message}`)
    })
    bot.on('end', (reason) => {
      if (jumpTimer) clearInterval(jumpTimer)
      console.log(`[${cfg.name}] отключилась (${reason || 'end'})`)
      if (Date.now() < endAt) {
        const wait = 15000 + Math.floor(Math.random() * 15000)
        console.log(`[${cfg.name}] переподключение через ${Math.round(wait / 1000)} сек...`)
        setTimeout(spawnBot, wait)
      }
    })

    bot.on('chat', (username, message) => {
      // просто видно, что происходит вокруг
      if (message && message.trim()) console.log(`[chat] <${username}> ${message}`)
    })
  }

  spawnBot()
}

module.exports = { startAfkBot }

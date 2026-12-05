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
      hideErrors: true
    })

    let jumpTimer = null

    // ===== Совместимость с современными серверами (1.20.3+ / 26.x) =====
    // (как в боевых ботах: без этого login висит на configuration-фазе)
    try {
      bot._client.removeAllListeners('add_resource_pack')
      bot._client.removeAllListeners('resource_pack_send')
      const answerPack = (data) => {
        try {
          const uuid = data && data.uuid
          if (uuid !== undefined && uuid !== null) {
            bot._client.write('resource_pack_receive', { uuid, result: 0 })
            bot._client.write('resource_pack_receive', { uuid, result: 3 })
          } else {
            bot._client.write('resource_pack_receive', { result: 0 })
            bot._client.write('resource_pack_receive', { result: 3 })
          }
        } catch (e) { /* не смог ответить */ }
      }
      bot._client.on('add_resource_pack', answerPack)
      bot._client.on('resource_pack_send', answerPack)

      bot._client.on('keep_alive', (data) => {
        if (bot._client.state === 'configuration') {
          try { bot._client.write('keep_alive', data) } catch (e) {}
        }
      })

      bot._client.on('code_of_conduct', () => {
        try { bot._client.write('accept_code_of_conduct', {}) } catch (e) {}
      })

      bot._client.on('ping', (data) => {
        if (bot._client.state === 'configuration') {
          try { bot._client.write('pong', { id: data.id }) } catch (e) {}
        }
      })
    } catch (e) { /* старые версии протокола */ }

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
      if (message && message.trim()) console.log(`[chat] <${username}> ${message}`)
    })
  }

  spawnBot()
}

module.exports = { startAfkBot }

'use strict'

// Точка входа: AFK-бот Dianka держит сервер онлайн 4 часа, затем
// завершается - cron на GitHub Actions запускает заново.

const cfg = require('./config')
const { pickVersion } = require('./version')
const { startAfkBot } = require('./bot')

async function main () {
  console.log(`[*] Сервер: ${cfg.host}:${cfg.port}`)
  const version = await pickVersion(cfg)
  console.log(`[*] Версия клиента: ${version}`)
  console.log(`[*] Работаю ${cfg.runMinutes} мин., затем завершусь (cron запустит заново)`)

  const endAt = Date.now() + cfg.runMinutes * 60 * 1000
  setInterval(() => {
    if (Date.now() > endAt) {
      console.log('[*] Время вышло - завершаюсь')
      process.exit(0)
    }
  }, 30000)

  startAfkBot(cfg, version, endAt)
}

main().catch((e) => {
  console.log('[!] Фатально: ' + e.message)
  process.exit(1)
})

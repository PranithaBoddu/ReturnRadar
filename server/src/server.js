import 'dotenv/config'
import { createApp } from './app.js'
import { start } from './startup.js'
import { connectMongo } from './config/db.js'

try {
  await start(process.env, connectMongo, (config, port) =>
    createApp(config).listen(port, '0.0.0.0', error => {
      if (error) {
        console.error('ReturnRadar API could not listen')
        process.exit(1)
      }
      console.log('ReturnRadar API started')
    }))
} catch {
  console.error('Startup failed. Check server configuration and MongoDB connectivity.')
  process.exit(1)
}

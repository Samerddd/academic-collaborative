import { app } from './app'
import { env } from './config/env'

app.listen(env.port, () => {
  console.log(`ACV backend listening on http://localhost:${env.port}`)
  console.log(`Accepting requests from ${env.clientOrigin}`)
})

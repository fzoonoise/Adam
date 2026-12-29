import type { RequestHandler } from 'express'

// Keep this entry point runnable by Node directly, like scripts/build-sw.ts.
async function startMockServer() {
  const { default: express } = await import('express')
  const { default: cors } = await import('cors')
  const { join } = await import('node:path')

  const app = express()
  app.use(cors())

  const sendFixture: RequestHandler<{
    filename: string
    foldername?: string
  }> = (req, res) => {
    const { foldername, filename } = req.params
    res.sendFile(foldername ? `${foldername}/${filename}` : filename, {
      root: join(__dirname, 'json'),
      headers: { 'Content-Type': 'application/json' },
    })
  }
  app.get('/json/:filename', sendFixture)
  app.get('/json/:foldername/:filename', sendFixture)

  app.listen(8080, () => {
    console.log(
      '\u001b[32m[mock server]\u001b[0m started mock server on 0.0.0.0:8080, url: http://localhost:8080'
    )
  })
}

void startMockServer()

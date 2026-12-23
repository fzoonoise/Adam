import type { IncomingMessage } from 'node:http'

import { GCP_PROJECT_ID } from '@/config/index.mjs'

export const getLogTraceObject = (req: IncomingMessage) => {
  const traceHeader = req?.headers?.['x-cloud-trace-context']
  const globalLogFields: Record<string, string> = {}
  if (traceHeader && !Array.isArray(traceHeader)) {
    const [trace] = traceHeader.split('/')
    globalLogFields['logging.googleapis.com/trace'] =
      `projects/${GCP_PROJECT_ID}/traces/${trace}`
  }
  return globalLogFields
}

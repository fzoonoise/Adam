import type { NextApiRequest, NextApiResponse } from 'next'
import { Logging } from '@google-cloud/logging'
import requestIp from 'request-ip'

import {
  ENV,
  GCP_PROJECT_ID,
  GCP_STACKDRIVER_ERROR_LOG_NAME,
} from '../../config/index.mjs'
import { parseErrorReport } from '../../utils/api/logging.schema'
import { getUpstreamErrorMetadata } from '../../utils/log/upstream-error'

const loggingClient =
  ENV === 'local'
    ? null
    : new Logging({
        projectId: GCP_PROJECT_ID,
      })

/**
 * This API is for client-side error report only
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Acknowledge receipt even when clientInfo is invalid. Only validated
    // reports can receive the client IP and be forwarded to Cloud Logging.
    res.send({ msg: 'Received.' })
    const query = parseErrorReport(req.body)

    if (!loggingClient || !query) {
      return
    }

    const log = loggingClient.log(GCP_STACKDRIVER_ERROR_LOG_NAME)
    // Error Reporting only picks up entries logged at ERROR or above.
    const metadata = { resource: { type: 'global' }, severity: 'ERROR' }
    const clientIp = requestIp.getClientIp(req)

    query.clientInfo.ip = clientIp

    const entry = log.entry(metadata, query)
    await log.write(entry)
  } catch (error) {
    console.error(
      JSON.stringify({
        severity: 'ERROR',
        message: 'Unable to write client error report',
        ...getUpstreamErrorMetadata(error),
      })
    )
  }
}

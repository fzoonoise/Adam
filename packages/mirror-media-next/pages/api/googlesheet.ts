import type { NextApiRequest, NextApiResponse } from 'next'
import Cors from 'cors'
import { JWT } from 'google-auth-library'
import { GoogleSpreadsheet } from 'google-spreadsheet'
import { z } from 'zod'

import {
  ENV,
  GOOGLE_SHEETS_CLIENT_EMAIL,
  GOOGLE_SHEETS_PRIVATE_KEY,
} from '@/config/index.mjs'
import { runMiddleware } from '@/utils/api-route'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

// Created for Sandalphon's 2024-318-sticky-notes project to save readers'
// messages in Google Sheets for the Sunflower Movement's 10th anniversary.
// Keep the destination in sync with the project's const/sticky-notes.js.
const sheetId = '1YS35rZCU4AoyiPB9gH0hZ6_dtuvq_FbYVjk_bHFk2xA'
const sheetTitle = ENV === 'prod' ? 'postin-prod' : 'postin-dev'

const noteSchema = z
  .object({
    id: z.string().uuid(),
    // The form sends a localized timestamp from Date.toLocaleString().
    time: z.string().min(1).max(100),
    text: z.string().min(1).max(100),
    image: z.literal(''),
    promote: z.literal(''),
    type: z.literal('user'),
  })
  .strict()

const stickyNoteRequestSchema = z.object({
  googleSheet: z.object({
    id: z.literal(sheetId),
    title: z.literal(sheetTitle),
    row: noteSchema,
  }),
})

class MissingWorksheetError extends Error {
  name = 'MissingWorksheetError'
}

// Only log known names and numeric status codes, never provider-supplied text.
const httpStatus = z.number().int().min(100).max(599)
const errorMetadata = z.object({
  name: z
    .enum([
      'MissingWorksheetError',
      'AxiosError',
      'GaxiosError',
      'TypeError',
      'Error',
    ])
    .catch('Error'),
  status: httpStatus.optional().catch(undefined),
  response: z.object({ status: httpStatus }).optional().catch(undefined),
})

async function submitStickyNote(row: z.infer<typeof noteSchema>) {
  const auth = new JWT({
    email: GOOGLE_SHEETS_CLIENT_EMAIL,
    key: GOOGLE_SHEETS_PRIVATE_KEY,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const doc = new GoogleSpreadsheet(sheetId, auth)
  await doc.loadInfo()
  const sheet = doc.sheetsByTitle[sheetTitle]
  if (!sheet) {
    throw new MissingWorksheetError()
  }
  // Store user input literally, including messages beginning with "=".
  await sheet.addRow(row, { raw: true })
}

// Initializing the cors middleware
// You can read more about the available options here: https://github.com/expressjs/cors#configuration-options
const cors = Cors({ methods: ['POST'] })

/**
 * google sheet api to add row to specific google spreadsheet
 * To balance security and experience of development, allow cors in dev and local environment.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).send({ error: 'Method Not Allowed' })
  }

  try {
    if (ENV === 'dev' || ENV === 'local') {
      // only dev and local env support CORS
      await runMiddleware(req, res, cors)
    }

    const result = monitorZodSafeParse(stickyNoteRequestSchema, req.body, {
      boundary: 'api:googlesheet',
      schemaName: 'stickyNoteRequestSchema',
    })
    if (!result.success) {
      return res.status(400).send({ error: 'Invalid sticky note request' })
    }

    await submitStickyNote(result.data.googleSheet.row)
    console.log(
      JSON.stringify({ severity: 'INFO', message: 'Sticky note added' })
    )
    return res.send({ status: 'success' })
  } catch (error) {
    // Provider errors can contain the request payload.
    const message = 'Failed to add sticky note'
    const { data } = errorMetadata.safeParse(error)
    console.error(
      JSON.stringify({
        severity: 'ERROR',
        message,
        errorName: data?.name ?? 'UnknownError',
        upstreamStatus: data?.response?.status ?? data?.status,
      })
    )
    return res.status(500).send({ error: message })
  }
}

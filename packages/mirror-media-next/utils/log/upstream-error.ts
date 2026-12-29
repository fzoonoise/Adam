import { z } from 'zod'

// Provider messages, URLs and response bodies can include reader input.
// Only copy known names, transport codes and numeric status codes into logs.
const httpStatus = z.number().int().min(100).max(599)
const errorMetadata = z.object({
  name: z
    .enum([
      'MissingWorksheetError',
      'AxiosError',
      'GaxiosError',
      'ApiError',
      'MaxRetriesPerRequestError',
      'ReplyError',
      'TimeoutError',
      'TypeError',
      'SyntaxError',
      'Error',
    ])
    .catch('Error'),
  status: httpStatus.optional().catch(undefined),
  response: z.object({ status: httpStatus }).optional().catch(undefined),
  code: z
    .union([
      z.enum([
        'ECONNABORTED',
        'ETIMEDOUT',
        'ECONNRESET',
        'ECONNREFUSED',
        'ENOTFOUND',
      ]),
      // Cloud Logging can report a numeric gRPC code instead of HTTP status.
      z.number().int().min(0).max(16),
      httpStatus,
    ])
    .optional()
    .catch(undefined),
})

export function getUpstreamErrorMetadata(error: unknown) {
  const { data } = errorMetadata.safeParse(error)
  // Some Google clients expose an HTTP status as code instead of status.
  const code = data?.code
  const httpCode = typeof code === 'number' && code >= 100
  return {
    errorName: data?.name ?? 'UnknownError',
    upstreamStatus:
      data?.response?.status ?? data?.status ?? (httpCode ? code : undefined),
    upstreamCode: httpCode ? undefined : code,
  }
}

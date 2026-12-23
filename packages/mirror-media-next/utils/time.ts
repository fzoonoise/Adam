import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

// Format the timestamp in the Asia/Taipei time zone.
export const toTaipeiISOString = (utcTimeStamp?: string | null) => {
  if (!utcTimeStamp) return

  dayjs.extend(utc)
  dayjs.extend(timezone)
  return dayjs(utcTimeStamp).tz('Asia/Taipei').format()
}

/**
 * Transform params `time` into different pattern
 * depend on the type 'dot' or 'slash' or 'slashWithTime'
 * If `time` is not a valid date, this function will return undefined
 */
export const transformTimeData = (
  time: string,
  format: 'dot' | 'slash' | 'slashWithTime' | 'dash'
) => {
  dayjs.extend(utc)

  const timeData = dayjs(time).utcOffset(8)

  if (!timeData.isValid()) {
    return undefined
  } else {
    switch (format) {
      case 'dot':
        return timeData.format('YYYY.MM.DD HH:mm')

      case 'slash':
        return timeData.format('YYYY/MM/DD')

      case 'slashWithTime':
        return timeData.format('YYYY/MM/DD HH:mm')

      case 'dash':
        return timeData.format('YYYY-MM-DD')

      default:
        return undefined
    }
  }
}

/**
 * Transform params `time` into `YYYY.MM.DD HH:MM` pattern
 * If `time` is not a valid date, this function will return undefined
 */
export const transformTimeDataIntoDotFormat = (time: string) => {
  return transformTimeData(time, 'dot')
}

/**
 * Transform params `time` into `YYYY/MM/DD HH:MM` pattern
 * If `time` is not a valid date, this function will return undefined
 */
export const transformTimeDataIntoSlashFormat = (
  time: string,
  includeTime = true
) => {
  const format = includeTime ? 'slashWithTime' : 'slash'
  return transformTimeData(time, format)
}

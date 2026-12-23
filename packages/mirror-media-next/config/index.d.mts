import type { ActionCodeSettings } from 'firebase/auth'

export { FIREBASE_CONFIG } from './firebase.mjs'

export const ACCESS_SUBSCRIBE_FEATURE_TOGGLE: 'on' | 'off'
export const ACTION_CODE_SETTING: ActionCodeSettings
export const API_TIMEOUT: number
export const API_TIMEOUT_GRAPHQL: number
export const COURSE_URL: string
export const DONATION_PAGE_URL: string
export const DRAFT_RENDERER_FEATURE_TOGGLE: 'on' | 'off'
export const ENABLE_NON_PREMIUM_OPEN_ARTICLE_MODE: boolean
export const ENV: string
export const FIREBASE_AUTH_DOMAIN: string
export const GA_MEASUREMENT_ID: string
export const GCP_PROJECT_ID: string
export const GCP_STACKDRIVER_ERROR_LOG_NAME: string
export const GCP_STACKDRIVER_LOG_NAME: string
export const GCS_FUSE_MOUNT_DIR: string
export const GCS_FUSE_STATIC_BUCKET: string
export const GOOGLE_SHEETS_CLIENT_EMAIL: string | undefined
export const GOOGLE_SHEETS_PRIVATE_KEY: string
export const GPT_MODE: 'dev' | 'prod'
export const GTM_AUTH: string
export const GTM_ID: string
export const GTM_PREVIEW: string
export const IS_PREVIEW_MODE: boolean
export const MISO_API_BASE_URL: string
export const MISO_API_KEY: string
export const MISO_ENDPOINTS: { relatedStories: string; search: string }
export const NEWEBPAY_PAPERMAG_API_URL: string
export const NEWEBPAY_PAPERMAG_IV: string
export const NEWEBPAY_PAPERMAG_KEY: string
export const PREVIEW_SERVER_ORIGIN: string
export const SITE_BASE_PATH: '' | '/preview-server'
export const SITE_URL: string
export const STORY_GQL_ENDPOINT: string
export const TEST_GPT_AD_FEATURE_TOGGLE: 'on' | 'off'
export const URL_STATIC_404_POPULAR_NEWS: string
export const URL_STATIC_COLUMN_SECTION_POSTS: string
export const URL_STATIC_DAILY_COLUMN_HEADLINES: string
export const URL_STATIC_HEADER_HEADERS: string
export const URL_STATIC_LATEST_NEWS_IN_CERTAIN_SECTION: string
export const URL_STATIC_MENU_SECTIONS: string
export const URL_STATIC_NEWS_CATEGORY_INFO: string
export const URL_STATIC_NEWS_CATEGORY_POSTS: string
export const URL_STATIC_PODCAST_LIST: string
export const URL_STATIC_POPULAR_NEWS: string
export const URL_STATIC_POST_EXTERNAL: string
export const URL_STATIC_POST_FLASH_NEWS: string
export const URL_STATIC_PROMOTE_TOPICS: string
export const URL_STATIC_PROMOTE_VIDEOS: string
export const URL_STATIC_TOPICS: string
export const WEEKLY_API_SERVER_ORIGIN: string
export const WEEKLY_API_SERVER_YOUTUBE_ENDPOINT: string

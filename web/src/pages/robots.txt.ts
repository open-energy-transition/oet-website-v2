import type { APIRoute } from 'astro'
import { indexingEnabled } from '../lib/indexing'

const linkPreviewBots = [
  'Discordbot',
  'WhatsApp',
  'facebookexternalhit',
  'Twitterbot',
  'LinkedInBot',
  'Slackbot',
  'TelegramBot',
]

const closedRobots = [
  ...linkPreviewBots.map((bot) => `User-agent: ${bot}`),
  'Disallow: /preview/',
  '',
  'User-agent: *',
  'Disallow: /',
  '',
].join('\n')

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('robots.txt needs the site URL')
  const body = indexingEnabled()
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`
    : closedRobots
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

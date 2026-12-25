import { createFileRoute } from '@tanstack/react-router'
import { reports } from '../reports.server'

export const Route = createFileRoute('/api/reports')({
  server: {
    handlers: {
      OPTIONS: ({ request }) => reports(request),
      GET: ({ request }) => reports(request),
    },
  },
})

import { createFileRoute } from '@tanstack/react-router'
import { receive } from '../renewal.server'

export const Route = createFileRoute('/api/renewal')({
  server: {
    handlers: {
      POST: ({ request }) => receive(request, process.env.ASSIST_SIGNING_SECRET),
    },
  },
})

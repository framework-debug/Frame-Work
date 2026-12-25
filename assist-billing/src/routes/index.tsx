import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'

export const Route = createFileRoute('/')({
  staticData: page('pg_594b69958808'),
  component: () => (
    <main style={{minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0c0c0d', color: '#fff'}}>
      <h1>FrameWork Assist<span style={{color: '#ff6922'}}>.</span> Billing service</h1>
    </main>
  ),
})

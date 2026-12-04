import { http } from 'msw'
import { setupServer } from 'msw/node'
import { googleTokenResponse } from '../../shared/FakeGoogleTokens.ts'

// Preloaded into the e2e dev server (NODE_OPTIONS=--import): Next exchanges the Google code on the server, where Playwright cannot intercept.
const server = setupServer(
    http.post('https://oauth2.googleapis.com/token', async ({ request }) => {
        const code = new URLSearchParams(await request.text()).get('code')!
        return googleTokenResponse(code, process.env.GOOGLE_CLIENT_ID!)
    }),
)

server.listen({ onUnhandledFrame: 'bypass' })

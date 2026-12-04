import { vi } from 'vitest'
import { auth } from '@/core/identity/container'
import { authorizationCodeFor, googleTokenResponse, isGoogleTokenRequest } from '../../../../shared/FakeGoogleTokens'
import type { GoogleProfile } from '../../../../shared/GoogleProfileMother'
import { toRequestHeaders } from './betterAuthUsers'

const CALLBACK_URL = '/dashboard'
const ERROR_CALLBACK_URL = '/sign-in'

export function fakeGoogleTokenEndpoint() {
    const realFetch = globalThis.fetch
    return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
        const url = input instanceof Request ? input.url : input.toString()
        if (!isGoogleTokenRequest(url)) {
            return realFetch(input, init)
        }
        const body = new URLSearchParams(init?.body as string)
        return googleTokenResponse(body.get('code')!, process.env.GOOGLE_CLIENT_ID!)
    })
}

async function startGoogleSignIn() {
    const { headers, response } = await auth.api.signInSocial({
        body: { provider: 'google', callbackURL: CALLBACK_URL, errorCallbackURL: ERROR_CALLBACK_URL },
        returnHeaders: true,
    })
    return { state: new URL(response.url!).searchParams.get('state')!, cookies: toRequestHeaders(headers) }
}

async function callGoogleCallback(params: Record<string, string>, cookies: Headers) {
    const url = new URL('/api/auth/callback/google', process.env.BETTER_AUTH_URL)
    url.search = new URLSearchParams(params).toString()
    const response = await auth.handler(new Request(url, { headers: cookies }))
    return { location: response.headers.get('location') ?? '', sessionCookie: toRequestHeaders(response.headers) }
}

export async function signInWithGoogle(profile: GoogleProfile) {
    const { state, cookies } = await startGoogleSignIn()
    return callGoogleCallback({ code: authorizationCodeFor(profile), state }, cookies)
}

export async function cancelGoogleConsent() {
    const { state, cookies } = await startGoogleSignIn()
    return callGoogleCallback({ error: 'access_denied', state }, cookies)
}

export async function returnFromGoogleWithForgedState(profile: GoogleProfile) {
    const { cookies } = await startGoogleSignIn()
    return callGoogleCallback({ code: authorizationCodeFor(profile), state: 'forged-state' }, cookies)
}

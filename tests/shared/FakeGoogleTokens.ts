import type { GoogleProfile } from './GoogleProfileMother'

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'

function base64Url(value: object): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url')
}

// Better Auth reads the id_token of the redirect flow without checking its signature, so an unsigned token is enough.
function idTokenFor(profile: GoogleProfile, audience: string): string {
    const now = Math.floor(Date.now() / 1000)
    const claims = { iss: 'https://accounts.google.com', aud: audience, iat: now, exp: now + 3600, ...profile }
    return `${base64Url({ alg: 'none', typ: 'JWT' })}.${base64Url(claims)}.`
}

// The authorization code carries the profile, so each test chooses the Google user it signs in as.
export function authorizationCodeFor(profile: GoogleProfile): string {
    return Buffer.from(JSON.stringify(profile)).toString('base64url')
}

export function isGoogleTokenRequest(url: string): boolean {
    return url === GOOGLE_TOKEN_ENDPOINT
}

export function googleTokenResponse(code: string, audience: string): Response {
    const profile = JSON.parse(Buffer.from(code, 'base64url').toString()) as GoogleProfile
    return Response.json({
        access_token: `fake-access-token-${profile.sub}`,
        id_token: idTokenFor(profile, audience),
        expires_in: 3600,
        token_type: 'Bearer',
        scope: 'openid email profile',
    })
}

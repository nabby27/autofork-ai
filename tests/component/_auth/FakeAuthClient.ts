import type { AuthClient } from '@/app/_auth/authClient'

type Method = 'signUp.email' | 'signIn.email' | 'signIn.social' | 'requestPasswordReset' | 'resetPassword' | 'sendVerificationEmail' | 'signOut'
type Result = { error: { code?: string; message?: string } | null }

export class FakeAuthClient implements AuthClient {
    readonly calls: { method: Method; input: unknown }[] = []
    private readonly failures = new Map<Method, string>()

    failWith(method: Method, code: string): this {
        this.failures.set(method, code)
        return this
    }

    callsTo(method: Method): unknown[] {
        return this.calls.filter((call) => call.method === method).map((call) => call.input)
    }

    signUp = { email: async (input: unknown) => this.respond('signUp.email', input) }
    signIn = {
        email: async (input: unknown) => this.respond('signIn.email', input),
        social: async (input: unknown) => this.respond('signIn.social', input),
    }
    requestPasswordReset = async (input: unknown) => this.respond('requestPasswordReset', input)
    resetPassword = async (input: unknown) => this.respond('resetPassword', input)
    sendVerificationEmail = async (input: unknown) => this.respond('sendVerificationEmail', input)
    signOut = async () => this.respond('signOut', undefined)

    private async respond(method: Method, input: unknown): Promise<Result> {
        this.calls.push({ method, input })
        const code = this.failures.get(method)
        return { error: code ? { code, message: code } : null }
    }
}

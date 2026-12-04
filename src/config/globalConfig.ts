export const GLOBAL_CONFIG = {
    APP: {
        NAME: 'AutoFork',
        TITLE: 'AutoFork - Repurpose video and audio content automatically',
        DESCRIPTION: 'AutoFork is the fastest way to turn your videos, podcasts, and webinars into blog posts, threads, emails, and more—automatically.',
        KEYWORDS: ['video repurposing', 'audio repurposing', 'video editing', 'audio editing', 'video transcription', 'audio transcription', 'video summarization', 'audio summarization', 'video summarization', 'audio summarization'],
        SUPPORT_EMAIL: 'support@autofork.ai',
        GITHUB_REPO_URL: 'https://github.com/nabby27/autofork-ai',
        URL: process.env.NEXT_PUBLIC_APP_URL!,
    },
    AUTH: {
        SIGN_IN_PATH: '/sign-in',
        REGISTER_PATH: '/register',
        AFTER_LOGIN_PATH: '/dashboard',
        EMAIL_VERIFIED_PATH: '/verify-email',
        RESET_PASSWORD_PATH: '/reset-password',
    },
}
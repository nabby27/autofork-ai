'use client'

import { Button } from '@/shadcn/components/ui/button'
import { useEffect, useState } from 'react'
import { CheckIcon, Loader2Icon } from 'lucide-react'
import { CLIENT_CONFIG } from '@/config/clientConfig'
import { CopyIcon } from './CopyIcon'

export function ClipboardShareButton() {
    const [isCopied, setIsCopied] = useState(false)
    const [isCopying, setIsCopying] = useState(false)

    async function copyToClipboard() {
        setIsCopying(true)
        const utmParams = new URLSearchParams({
            utm_source: 'direct',
            utm_medium: 'referral',
            utm_campaign: 'prelaunch',
        })

        const url = `${CLIENT_CONFIG.APP.URL}?${utmParams.toString()}`

        await navigator.clipboard.writeText(url)
        setIsCopied(true)
        setIsCopying(false)
    }

    useEffect(() => {
        if (isCopied) {
            setTimeout(() => {
                setIsCopied(false)
            }, 2000)
        }
    }, [isCopied])

    if (isCopying) {
        return (
            <Button
                onClick={copyToClipboard}
                variant="outline"
                className="flex items-center space-x-2 hover:bg-gray-50 hover:border-gray-300"
            >
                <Loader2Icon className="animate-spin" />
                <span>Copying...</span>
            </Button>
        )
    }

    if (isCopied) {
        return (
            <Button
                onClick={copyToClipboard}
                variant="outline"
                className="flex items-center space-x-2 hover:bg-gray-50 hover:border-gray-300"
            >
                <CheckIcon className="text-green-500" />
                <span>Copied</span>
            </Button>
        )
    }

    return (
        <Button
            onClick={copyToClipboard}
            variant="outline"
            className="flex items-center space-x-2 hover:bg-gray-50 hover:border-gray-300"
        >
            <CopyIcon />
            <span>Copy Link</span>
        </Button>
               
    )
}

// Server-only helper. Never import this from a client component: it reads
// secrets from non-public env vars (no NEXT_PUBLIC_ prefix), which Next.js
// never inlines into the browser bundle.

type SendMailOptions = {
    to: string
    subject: string
    html: string
    replyTo?: { email: string; name?: string }
}

export async function sendBrevoMail({ to, subject, html, replyTo }: SendMailOptions) {
    const apiKey = process.env.BREVO_API_KEY
    const fromEmail = process.env.BREVO_FROM_EMAIL
    const fromName = process.env.BREVO_FROM_NAME || 'Cross Impact Capital'

    if (!apiKey || !fromEmail) {
        throw new Error('Brevo is not configured: set BREVO_API_KEY and BREVO_FROM_EMAIL')
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            accept: 'application/json',
            'api-key': apiKey,
        },
        body: JSON.stringify({
            to: [{ email: to }],
            subject,
            htmlContent: html,
            sender: { name: fromName, email: fromEmail },
            ...(replyTo ? { replyTo } : {}),
        }),
        cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(`Brevo request failed (${response.status}): ${JSON.stringify(data)}`)
    }

    return data
}

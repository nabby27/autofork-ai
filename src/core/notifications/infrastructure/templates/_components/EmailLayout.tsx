/** @jsxRuntime automatic */
/** @jsxImportSource react */
import { Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";

const colors = {
    background: "#f9fafb",
    card: "#ffffff",
    border: "#e5e7eb",
    text: "#111827",
    muted: "#6b7280",
    brand: "#7c3aed",
};

type EmailLayoutProps = {
    preview: string;
    title: string;
    children: ReactNode;
    action: { label: string; url: string };
    footnote: string;
};

export function EmailLayout({ preview, title, children, action, footnote }: EmailLayoutProps) {
    return (
        <Html lang="en">
            <Head />
            <Preview>{preview}</Preview>
            <Body style={{ backgroundColor: colors.background, fontFamily: "Helvetica, Arial, sans-serif", margin: 0, padding: "32px 0" }}>
                <Container style={{ maxWidth: "520px", margin: "0 auto", padding: "0 16px" }}>
                    <Text style={{ fontSize: "20px", fontWeight: 700, color: colors.brand, margin: "0 0 16px" }}>AutoFork</Text>
                    <Section style={{ backgroundColor: colors.card, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "32px" }}>
                        <Heading as="h1" style={{ fontSize: "22px", color: colors.text, margin: "0 0 16px" }}>{title}</Heading>
                        {children}
                        <Section style={{ margin: "28px 0" }}>
                            <Button
                                href={action.url}
                                style={{ backgroundColor: colors.brand, color: "#ffffff", borderRadius: "8px", padding: "12px 20px", fontSize: "15px", fontWeight: 600 }}
                            >
                                {action.label}
                            </Button>
                        </Section>
                        <Text style={{ fontSize: "13px", color: colors.muted, margin: 0 }}>
                            If the button does not work, copy this link into your browser:{" "}
                            <Link href={action.url} style={{ color: colors.brand, wordBreak: "break-all" }}>{action.url}</Link>
                        </Text>
                        <Hr style={{ borderColor: colors.border, margin: "24px 0" }} />
                        <Text style={{ fontSize: "13px", color: colors.muted, margin: 0 }}>{footnote}</Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

export const paragraphStyle = { fontSize: "15px", lineHeight: "24px", color: colors.text, margin: "0 0 12px" };

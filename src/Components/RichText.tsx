import { Fragment, type ReactNode } from "react";
import { Link as MuiLink } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { primaryColor } from "@/consts/theme";

const TOKEN_PATTERN =
    /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

const linkSx = {
    color: primaryColor,
    fontWeight: 600,
    textDecoration: "none",
    "&:hover": { textDecoration: "underline" },
} as const;

/**
 * Small markdown-lite renderer for article copy.
 *
 * Supports `**bold**`, `[label](/path)` and `[label](https://…)`, plus line
 * breaks. Keeping the parser here means article data stays plain TypeScript
 * and can be loaded by the sitemap/llms scripts without JSX.
 */
export function RichText({ text }: { text: string }) {
    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    const pattern = new RegExp(TOKEN_PATTERN);
    while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }

        const token = match[0];
        const key = `${match.index}-${token}`;

        if (token.startsWith("**")) {
            nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
        } else {
            const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
            if (link) {
                const [, label, href] = link;
                const external = /^https?:/i.test(href);
                nodes.push(
                    external ? (
                        <MuiLink
                            key={key}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={linkSx}
                        >
                            {label}
                        </MuiLink>
                    ) : (
                        <MuiLink
                            key={key}
                            component={RouterLink}
                            to={href}
                            sx={linkSx}
                        >
                            {label}
                        </MuiLink>
                    ),
                );
            } else {
                nodes.push(token);
            }
        }

        lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) nodes.push(text.slice(lastIndex));

    // Preserve explicit line breaks in table cells and callouts.
    const withBreaks: ReactNode[] = [];
    nodes.forEach((node, index) => {
        if (typeof node !== "string" || !node.includes("\n")) {
            withBreaks.push(node);
            return;
        }
        node.split("\n").forEach((part, partIndex) => {
            if (partIndex > 0) {
                withBreaks.push(<br key={`br-${index}-${partIndex}`} />);
            }
            withBreaks.push(
                <Fragment key={`part-${index}-${partIndex}`}>{part}</Fragment>,
            );
        });
    });

    return <>{withBreaks}</>;
}

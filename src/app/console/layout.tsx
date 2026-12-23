import type { ReactNode } from "react";
import { getConsoleLang } from "@/lib/console-lang";
import "../globals.css";

export const dynamic = "force-dynamic";

export default async function ConsoleRootLayout({ children }: { children: ReactNode }) {
    const lang = await getConsoleLang();

    return (
        <html lang={lang} className="h-full">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </head>
            <body className="min-h-full flex flex-col bg-gray-50 text-gray-900 antialiased">
                {children}
            </body>
        </html>
    );
}

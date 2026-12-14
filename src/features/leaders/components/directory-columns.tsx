import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** The directory's columns: the country rail, when the page has one, and the content beside it. */
export function DirectoryColumns({
    rail,
    children,
    contentFirstOnMobile = false,
}: {
    rail?: ReactNode;
    children: ReactNode;
    /** On a phone, show the page before the rail. The rail stays on the left from `md` up. */
    contentFirstOnMobile?: boolean;
}) {
    return (
        <div
            className={cn(
                "flex min-h-full md:flex-row",
                contentFirstOnMobile ? "flex-col-reverse" : "flex-col"
            )}
        >
            {rail}
            <main className="min-w-0 flex-1">
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-6 md:px-8 md:py-10">
                    {children}
                </div>
            </main>
        </div>
    );
}

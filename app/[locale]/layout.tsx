import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { getMessages, setRequestLocale } from "next-intl/server";

import LocaleDocumentLanguage from "@/components/i18n/LocaleDocumentLanguage";
import { routing } from "@/i18n/routing";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
    children: ReactNode;
    params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as Locale)) {
        notFound();
    }

    const activeLocale = locale as Locale;

    // Fija el idioma de la petición para que Server Components y mensajes
    // utilicen el mismo locale que aparece en la URL.
    setRequestLocale(activeLocale);

    const messages = await getMessages();

    return (
        <NextIntlClientProvider locale={activeLocale} messages={messages}>
            <LocaleDocumentLanguage />
            {children}
        </NextIntlClientProvider>
    );
}

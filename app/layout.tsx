import type { Metadata } from "next";

import "@/_app/styles/globals.css";
import { AuthStatusProvider } from "@/shared/lib/auth/login-required";
import { getAuthSession } from "@/shared/lib/auth/session";
import { NavigationProgress, ToastProvider } from "@/shared/ui";
import { AppHeader } from "@/widgets/site-header";
import { DEFAULT_OPEN_GRAPH, DEFAULT_TWITTER, SITE_URL } from "@/shared/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "똑똑",
  description: "인천대학교 연구실 정보 서비스",
  verification: {
    google: "43hvYexognoA7jTbrGoafYNe8X9mvzyoc8Td5wq1J8o",
    other: { "naver-site-verification": "afef3fbcf3193d07102f432a707ad86550746fe9" },
  },
  openGraph: DEFAULT_OPEN_GRAPH,
  twitter: DEFAULT_TWITTER,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isAuthenticated } = await getAuthSession();

  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <NavigationProgress />
        <AuthStatusProvider isAuthenticated={isAuthenticated}>
          <ToastProvider>
            <AppHeader isAuthenticated={isAuthenticated} />
            {children}
          </ToastProvider>
        </AuthStatusProvider>
      </body>
    </html>
  );
}

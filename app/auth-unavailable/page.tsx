import type { Metadata } from "next";
export const metadata: Metadata = {
  robots: { index: false },
};

export { AuthUnavailablePage as default } from "@/_pages/auth-unavailable";

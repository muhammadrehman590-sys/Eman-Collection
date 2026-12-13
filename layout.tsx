import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = { title: "Eman Collection | Offline Wholesale ERP", description: "Offline-first clothing wholesale management" };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}

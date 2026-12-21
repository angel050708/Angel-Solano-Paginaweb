import { SiteDocument, siteMetadata } from "../SiteDocument";

export const metadata = siteMetadata("es");

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument language="es">{children}</SiteDocument>;
}

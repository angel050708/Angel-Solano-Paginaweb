import type { Metadata } from "next";
import Link from "next/link";
import { SiteDocument } from "./SiteDocument";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "404 | Angel Solano", robots: { index: false } };

/** Sale con cualquier dirección que no exista, así que habla en los dos idiomas. */
export default function GlobalNotFound() {
  return (
    <SiteDocument language="es">
      <main className={styles.page}>
        <h1>Este cuarto no está en el plano.</h1>
        <Link href="/">Volver a la casa</Link>
        <div lang="en">
          <p>This room is not on the plan.</p>
          <Link href="/en/">Back to the house</Link>
        </div>
      </main>
    </SiteDocument>
  );
}

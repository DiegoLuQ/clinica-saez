import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clínica Sáez | Dermatólogo y Medicina Estética en Iquique · Dr. Cristian Sáez",
  description:
    "Clínica Sáez en Iquique: Dermatología clínica y Medicina Estética con el Dr. Cristian Sáez (Miembro SOCHIMCE). Tratamientos faciales, corporales, alopecia y cuidado de la piel en Edificio Galeno, Riquelme 776.",
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-CL">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

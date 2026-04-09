import './globals.css';
import React from 'react';
import { Inter, Caveat } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

export const metadata = {
  title: 'Interactive Calendar Component',
  description: 'A deeply aesthetic, responsive physical paper style calendar',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.className} ${caveat.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}

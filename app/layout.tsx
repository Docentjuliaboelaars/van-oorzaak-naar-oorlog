import type { Metadata } from 'next';
import './globals.css';
import Navbar from './components/Navbar';

export const metadata: Metadata = {
  title: 'Digitale leeromgeving WO2',
  description: 'Oorzaken en gevolgen van de Tweede Wereldoorlog',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body className="bg-stone-100 text-stone-900">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
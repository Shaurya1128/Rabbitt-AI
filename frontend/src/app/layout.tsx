import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Sales Insight Automator | AI-Powered Sales Analysis',
    description:
        'Upload your CSV or Excel sales data and receive a professional AI-generated narrative summary directly to your inbox — powered by Google Gemini.',
    keywords: 'sales analytics, AI, CSV upload, Excel analysis, Gemini AI, sales report',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>{children}</body>
        </html>
    );
}

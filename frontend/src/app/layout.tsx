import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';

export const metadata: Metadata = {
  title: 'VedaAI – AI Assessment Creator',
  description: 'Create AI-powered question papers and assessments for your students in minutes.',
  keywords: ['AI assessment', 'question paper generator', 'teacher tools', 'VedaAI'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          {/* Desktop Sidebar: hidden on mobile */}
          <div className="desktop-sidebar-container">
            <Sidebar />
          </div>

          {/* Mobile navigation header + bottom bar */}
          <MobileNav />

          <main className="main-content-layout">
            {children}
          </main>
        </div>

        {/* Responsive CSS styles */}
        <style>{`
          .desktop-sidebar-container {
            display: block;
          }
          .main-content-layout {
            margin-left: var(--sidebar-width);
            flex: 1;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            transition: margin-left 0.2s;
          }

          @media (max-width: 767px) {
            .desktop-sidebar-container {
              display: none !important;
            }
            .main-content-layout {
              margin-left: 0 !important;
              padding-top: 82px !important;
              padding-bottom: 96px !important; /* space for bottom nav bar */
              background: transparent !important;
            }
          }
        `}</style>
      </body>
    </html>
  );
}

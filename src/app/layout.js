import './globals.css'
import { Toaster } from 'sonner';

export const metadata = {
  title: 'StockTrack',
  description: 'Inventory Management System',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  )
}

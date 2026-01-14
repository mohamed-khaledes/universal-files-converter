import './globals.css'

export const metadata = {
  title: 'Universal File Converter - Convert Any File Format',
  description: 'Convert between multiple file formats: Excel, JSON, YAML, CSV, TypeScript, Markdown, PDF, and more!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}

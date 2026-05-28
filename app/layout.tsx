export const metadata = {
  title: "LO's Drop",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-stone-900 text-stone-200 antialiased">{children}</body>
    </html>
  );
}
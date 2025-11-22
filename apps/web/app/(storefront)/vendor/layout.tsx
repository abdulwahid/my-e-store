import { Footer } from '@/components/storefront/footer';

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {children}
      <Footer />
    </div>
  );
}

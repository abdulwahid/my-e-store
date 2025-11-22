import VendorSidebar from '@/components/vendor/VendorSidebar';
import { VendorAuthProvider } from '@/contexts/vendor-auth-context';
import { VendorAuthGuard } from '@/components/vendor/vendor-auth-guard';

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <VendorAuthProvider>
      <VendorAuthGuard>
        <VendorSidebar>
          {children}
        </VendorSidebar>
      </VendorAuthGuard>
    </VendorAuthProvider>
  );
}
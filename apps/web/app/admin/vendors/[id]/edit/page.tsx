'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function VendorEditRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const vendorId = params.id;

  useEffect(() => {
    // Redirect to the form page with the edit ID
    if (vendorId) {
      router.replace(`/admin/vendors/form?id=${vendorId}`);
    }
  }, [vendorId, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to edit form...</p>
      </div>
    </div>
  );
}

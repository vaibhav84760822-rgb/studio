
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, Smartphone } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function SharePage() {
  const router = useRouter();
  const [url, setUrl] = useState('');

  useEffect(() => {
    // This runs only on the client, after hydration
    setUrl(window.location.origin);
  }, []);

  return (
    <div className="p-4">
      <header className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.back()}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold font-headline text-foreground">
          Open on your phone
        </h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone />
            Scan the QR Code
          </CardTitle>
          <CardDescription>
            Use your phone's camera to open this app instantly on your mobile device.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-6">
          <div className="bg-white p-4 rounded-lg shadow-md">
            {url ? (
              <QRCode
                size={256}
                style={{ height: "auto", maxWidth: "100%", width: "10rem" }}
                value={url}
                viewBox={`0 0 256 256`}
              />
            ) : (
                <Skeleton className="w-40 h-40" />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

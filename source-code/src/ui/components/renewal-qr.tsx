'use client';

import QRCode from 'qrcode';
import { useEffect, useRef } from 'react';

interface RenewalQrProps {
  uri: string;
  size?: number;
}

export function RenewalQr({ uri, size = 200 }: RenewalQrProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !uri) return;
    QRCode.toCanvas(canvasRef.current, uri, {
      width: size,
      margin: 2,
      color: {
        dark: '#2563eb', // blue-600
        light: '#ffffff',
      },
    }).catch(console.error);
  }, [uri, size]);

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        className="rounded-xl border-2 border-blue-100 shadow-sm"
        data-testid="renewal-qr-canvas"
      />
    </div>
  );
}

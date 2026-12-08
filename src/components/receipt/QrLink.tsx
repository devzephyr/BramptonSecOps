"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function receiptVerifyUrl(token: string, origin?: string) {
  const base =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}/v/${encodeURIComponent(token)}`;
}

export function QrLink({ token, origin }: { token: string; origin?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const url = receiptVerifyUrl(token, origin);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { margin: 1, width: 168 })
      .then((value) => {
        if (!cancelled) setSrc(value);
      })
      .catch(() => {
        if (!cancelled) setSrc(null);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!src) return null;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      width={168}
      height={168}
      alt={`QR code for verification link ${url}`}
      className="block h-auto max-w-full rounded"
    />
  );
}

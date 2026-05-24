"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export function QRScanner({ onScan, onClose }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    let html5QrcodeScanner: Html5Qrcode | null = null;
    let isMounted = true;

    const cleanup = async () => {
      if (html5QrcodeScanner) {
        try {
          await html5QrcodeScanner.stop();
        } catch (e) {
          // Ignore stop errors
        }
      }
      if (isMounted) {
        setIsScanning(false);
      }
    };

    const startScanner = async () => {
      try {
        // Clear any existing scanner instance
        if (scannerRef.current) {
          try {
            await scannerRef.current.stop();
          } catch (e) {
            // Ignore stop errors
          }
        }

        // Clear the QR reader container
        const qrReaderElement = document.getElementById("qr-reader");
        if (qrReaderElement) {
          qrReaderElement.innerHTML = "";
        }

        html5QrcodeScanner = new Html5Qrcode("qr-reader");
        scannerRef.current = html5QrcodeScanner;

        const cameraConfig = {
          facingMode: "environment",
        };

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        };

        await html5QrcodeScanner.start(
          cameraConfig,
          config,
          (decodedText) => {
            if (isMounted) {
              onScan(decodedText);
              cleanup();
            }
          },
          (errorMessage) => {
            // Ignore scan errors, they're normal during scanning
          }
        );

        if (isMounted) {
          setIsScanning(true);
        }
      } catch (err) {
        if (isMounted) {
          setError("Gagal mengakses kamera. Pastikan izin kamera diberikan.");
          console.error("Scanner error:", err);
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      cleanup();
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md mx-4">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Scan QR Code</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="mb-4 text-center text-sm text-muted-foreground">
            Arahkan kamera ke QR code tamu untuk check-in otomatis
          </div>

          <div
            id="qr-reader"
            className="overflow-hidden rounded-xl border-2 border-primary/20"
            style={{ minHeight: "300px", width: "100%" }}
          />

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600 dark:bg-red-950/20 dark:text-red-400">
              {error}
            </div>
          )}

          {!isScanning && !error && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Camera className="size-4" />
              <span>Menyiapkan kamera...</span>
            </div>
          )}

          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={onClose}
          >
            Tutup Scanner
          </Button>
        </div>
      </div>
    </div>
  );
}

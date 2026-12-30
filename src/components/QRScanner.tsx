import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
  type CameraDevice,
} from 'html5-qrcode';
import { Camera, CameraOff, Video, AlertCircle } from 'lucide-react';
import type {
  DepartmentIdentificationResult,
  ScanNotificationState,
} from '../types/attendance';
import { ScanNotification } from './ScanNotification';
import { ManualQRInput } from './ManualQRInput';

interface QRScannerProps {
  isScanning: boolean;
  onScanningChange: (scanning: boolean) => void;
  onQrDetected: (qrValue: string) => void;
  latestScan: {
    qrId: string;
    department: DepartmentIdentificationResult;
  } | null;
  notification: ScanNotificationState | null;
}

const READER_ELEMENT_ID = 'smartqr-reader';
const SAME_QR_COOLDOWN_MS = 2500;
const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.CODE_93,
  Html5QrcodeSupportedFormats.CODABAR,
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.ITF,
];

export function QRScanner({
  isScanning,
  onScanningChange,
  onQrDetected,
  latestScan,
  notification,
}: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScannedRef = useRef<{ value: string; time: number }>({
    value: '',
    time: 0,
  });
  const onQrDetectedRef = useRef(onQrDetected);
  onQrDetectedRef.current = onQrDetected;

  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>('Ready to scan');

  const stopScanner = useCallback(async () => {
    const instance = scannerRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore cleanup errors if scanner already stopped
      } finally {
        scannerRef.current = null;
      }
    }
    onScanningChange(false);
    setStatusText('Scanner stopped');
  }, [onScanningChange]);

  const startScanner = useCallback(
    async (cameraIdOverride?: string) => {
      setCameraError(null);
      setStatusText('Initializing camera...');

      try {
        const availableCameras = await Html5Qrcode.getCameras();
        setCameras(availableCameras);

        if (!availableCameras || availableCameras.length === 0) {
          setCameraError('No camera device found on this system.');
          setStatusText('Camera unavailable');
          onScanningChange(false);
          return;
        }

        const targetCameraId = cameraIdOverride || selectedCameraId;
        if (!targetCameraId && availableCameras.length > 0) {
          const rearCamera = availableCameras.find((cam) =>
            /back|rear|environment/i.test(cam.label)
          );
          if (rearCamera) {
            setSelectedCameraId(rearCamera.id);
          }
        }

        if (scannerRef.current) {
          await stopScanner();
        }

        const html5QrCode = new Html5Qrcode(READER_ELEMENT_ID, {
          formatsToSupport: SUPPORTED_FORMATS,
          experimentalFeatures: {
            useBarCodeDetectorIfSupported: true,
          },
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        const cameraConfig = targetCameraId
          ? { deviceId: { exact: targetCameraId } }
          : { facingMode: 'environment' };

        await html5QrCode.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 300, height: 160 },
          },
          (decodedText) => {
            const now = Date.now();
            const last = lastScannedRef.current;
            if (
              last.value === decodedText &&
              now - last.time < SAME_QR_COOLDOWN_MS
            ) {
              return;
            }
            lastScannedRef.current = { value: decodedText, time: now };
            onQrDetectedRef.current(decodedText);
          },
          () => {
            // Ignore per-frame decode misses
          }
        );

        onScanningChange(true);
        setStatusText('Scanning for student ID QR & barcodes...');
      } catch (err) {
        const message =
          err instanceof Error ? err.message : String(err ?? 'Unknown error');
        if (/permission|notallowed|denied/i.test(message)) {
          setCameraError(
            'Camera permission was denied. Please allow camera access in your browser settings.'
          );
        } else if (/notfound|no camera|requested device not found/i.test(message)) {
          setCameraError('No camera was found or camera is in use by another app.');
        } else {
          setCameraError(`Unable to start camera: ${message}`);
        }
        setStatusText('Camera error');
        onScanningChange(false);
        scannerRef.current = null;
      }
    },
    [onScanningChange, selectedCameraId, stopScanner]
  );

  useEffect(() => {
    return () => {
      const instance = scannerRef.current;
      if (instance) {
        if (instance.isScanning) {
          instance
            .stop()
            .then(() => instance.clear())
            .catch(() => {});
        } else {
          try {
            instance.clear();
          } catch {
            // Ignore
          }
        }
        scannerRef.current = null;
      }
    };
  }, []);

  const handleCameraChange = async (newCameraId: string) => {
    setSelectedCameraId(newCameraId);
    if (isScanning) {
      await startScanner(newCameraId);
    }
  };

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-base font-semibold text-[#1E293B]">
            Scan Student ID
          </h2>
        </div>
        <span className="text-xs text-[#64748B]">{statusText}</span>
      </div>

      {/* Live camera preview */}
      <div className="relative w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md overflow-hidden min-h-[280px] flex items-center justify-center">
        <div id={READER_ELEMENT_ID} className="w-full" />
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] mb-3">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-[#1E293B]">
              Camera preview is inactive
            </p>
            <p className="text-xs text-[#64748B] mt-1 max-w-xs">
              Click Start Scanner to activate your webcam or mobile camera.
            </p>
          </div>
        )}
      </div>

      {/* Camera error */}
      {cameraError && (
        <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {!isScanning ? (
          <button
            type="button"
            onClick={() => startScanner()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Start Scanner</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopScanner}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors cursor-pointer"
          >
            <CameraOff className="w-4 h-4" />
            <span>Stop Scanner</span>
          </button>
        )}
      </div>

      {/* Camera selection when multiple cameras exist */}
      {cameras.length > 1 && (
        <div className="space-y-1">
          <label
            htmlFor="camera-select"
            className="block text-xs font-medium text-[#64748B]"
          >
            Select Camera
          </label>
          <select
            id="camera-select"
            value={selectedCameraId}
            onChange={(e) => handleCameraChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          >
            {cameras.map((cam, idx) => (
              <option key={cam.id} value={cam.id}>
                {cam.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Latest scan summary */}
      {latestScan && (
        <div className="grid grid-cols-2 gap-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
          <div>
            <p className="text-[11px] font-medium text-[#64748B] uppercase">
              Latest QR ID
            </p>
            <p className="text-sm font-mono font-semibold text-[#1E293B] mt-0.5 truncate">
              {latestScan.qrId}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748B] uppercase">
              Department
            </p>
            <p className="text-sm font-semibold text-[#1E293B] mt-0.5">
              {latestScan.department}
            </p>
          </div>
        </div>
      )}

      {/* Notification */}
      <ScanNotification notification={notification} />

      {/* Manual QR testing input */}
      <ManualQRInput onIdentify={onQrDetected} />
    </section>
  );
}

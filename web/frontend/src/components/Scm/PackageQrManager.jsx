import { useCallback, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../services/api';

export default function PackageQrManager({ onVerified }) {
  const [packages, setPackages] = useState([]);
  const [itemName, setItemName] = useState('');
  const [destinationName, setDestinationName] = useState('');
  const [scanCode, setScanCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadPackages = useCallback(async () => {
    try {
      const res = await api.getPackages();
      const rows = res.data?.data ?? res.data ?? [];
      setPackages(Array.isArray(rows) ? rows : []);
    } catch {
      setPackages([]);
    }
  }, []);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!itemName.trim() || !destinationName.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.createPackage({
        item_name: itemName.trim(),
        destination_name: destinationName.trim(),
      });
      setItemName('');
      setDestinationName('');
      setFeedback({ ok: true, text: 'Label QR paket berhasil dibuat.' });
      await loadPackages();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err.response?.data?.message || 'Gagal membuat label QR paket.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (codeToVerify) => {
    const cleanCode = (codeToVerify ?? scanCode).trim();
    if (!cleanCode) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.verifyPackageScan(cleanCode);
      setFeedback({
        ok: true,
        text: res.data?.message || `Paket ${cleanCode} terverifikasi.`,
      });
      setScanCode('');
      await loadPackages();
      if (onVerified) onVerified();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err.response?.data?.message || 'Verifikasi kode QR gagal.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.deletePackage(id);
      setFeedback({ ok: true, text: 'Paket dihapus.' });
      await loadPackages();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err.response?.data?.message || 'Gagal menghapus paket.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const downloadQrPng = (pkg, code) => {
    const container = document.getElementById(`qr-container-${pkg.id || code}`);
    const svgEl = container?.querySelector('svg');
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const pad = 24;
      const size = 240;
      const canvas = document.createElement('canvas');
      canvas.width = size + pad * 2;
      canvas.height = size + pad * 2;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, pad, pad, size, size);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `${code}.png`;
      link.click();

      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const printQrLabel = (pkg, code) => {
    const container = document.getElementById(`qr-container-${pkg.id || code}`);
    const svgEl = container?.querySelector('svg');
    if (!svgEl) return;

    const svgHtml = new XMLSerializer().serializeToString(svgEl);
    const win = window.open('', '_blank', 'width=420,height=520');
    if (!win) {
      setFeedback({
        ok: false,
        text: 'Popup diblokir browser. Izinkan popup untuk mencetak/ekspor PDF label QR.',
      });
      return;
    }

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Label QR - ${code}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              background: #ffffff;
              color: #0f172a;
            }
            .label {
              border: 1px solid #cbd5e1;
              border-radius: 12px;
              padding: 20px;
              text-align: center;
              max-width: 300px;
            }
            .code {
              font-family: monospace;
              font-size: 14px;
              font-weight: 700;
              margin-top: 10px;
            }
            .meta {
              font-size: 12px;
              color: #475569;
              margin-top: 4px;
            }
            .qr {
              margin-top: 14px;
              display: flex;
              justify-content: center;
            }
            .qr svg {
              width: 180px;
              height: 180px;
            }
          </style>
        </head>
        <body>
          <div class="label">
            <div style="font-size:15px;font-weight:700;">${pkg.item_name || 'Paket'}</div>
            <div class="meta">Tujuan: ${pkg.destination_name || '-'}</div>
            <div class="code">${code}</div>
            <div class="qr">${svgHtml}</div>
          </div>
          <script>
            window.onload = () => {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="app-surface border p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-slate-100">SCM QR Code & Verifikasi Paket Kontainer</h2>
          <p className="text-xs text-slate-400">
            Buat & cetak label QR untuk ditempel pada paket, lalu pindai via kamera HP saat tiba di tujuan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowScanner((prev) => !prev)}
          className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-500"
        >
          {showScanner ? 'Tutup Input Scan' : 'Scan QR via Kamera HP'}
        </button>
      </div>

      {feedback && (
        <div
          className={`mb-4 rounded-lg border px-3 py-2 text-xs ${
            feedback.ok
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
              : 'border-rose-500/40 bg-rose-950/50 text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleCreate} className="mb-4 grid gap-2 sm:grid-cols-3">
        <input
          type="text"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="Nama barang / paket"
          className="app-input border px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={destinationName}
          onChange={(e) => setDestinationName(e.target.value)}
          placeholder="Tujuan pengiriman"
          className="app-input border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-700 disabled:opacity-50"
        >
          + Buat Label QR
        </button>
      </form>

      {showScanner && (
        <div className="app-surface-muted mb-4 flex flex-wrap items-center gap-2 border p-3">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Masukkan / tempel kode paket QR"
            className="app-input min-w-[200px] flex-1 border px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleVerify()}
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            Verifikasi Paket
          </button>
        </div>
      )}

      {packages.length === 0 ? (
        <p className="text-sm text-slate-400">Belum ada label paket terdaftar.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const code = pkg.package_code || pkg.code || String(pkg.id);
            const verified = Boolean(pkg.verified_at || pkg.is_verified || pkg.status === 'VERIFIED');
            return (
              <div
                key={pkg.id || code}
                className="app-surface-muted flex items-center justify-between gap-3 border p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-100">
                    {pkg.item_name || 'Paket'}
                  </div>
                  <div className="truncate text-xs text-slate-400">
                    Tujuan: {pkg.destination_name || '-'}
                  </div>
                  <div className="mt-1 font-mono text-xs text-sky-300">{code}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        verified
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-amber-950 text-amber-300'
                      }`}
                    >
                      {verified ? 'Terverifikasi' : 'Menunggu'}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadQrPng(pkg, code)}
                      className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-sky-300 transition hover:bg-slate-700"
                    >
                      Unduh PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => printQrLabel(pkg, code)}
                      className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:bg-slate-700"
                    >
                      PDF / Cetak
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pkg.id)}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div
                  id={`qr-container-${pkg.id || code}`}
                  className="qr-box shrink-0 rounded-lg bg-white p-1.5 shadow-sm"
                >
                  <QRCodeSVG
                    value={code}
                    size={96}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
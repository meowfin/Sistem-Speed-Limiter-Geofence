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
                  <div className="mt-1.5 flex items-center gap-2">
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
                      onClick={() => handleDelete(pkg.id)}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="qr-box shrink-0">
                  <QRCodeSVG value={code} size={64} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
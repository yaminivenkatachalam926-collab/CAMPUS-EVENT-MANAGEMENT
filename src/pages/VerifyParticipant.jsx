import { useState, useEffect, useRef } from 'react';
import {
  Search,
  CheckCircle,
  UserCheck,
  AlertCircle,
  ScanLine,
  Loader,
  Camera,
  CameraOff,
  RefreshCw,
  Sparkles,
  Keyboard,
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '../utils/api';
import { getRegistrations, getAttendance, markAttendance, isCheckedIn } from '../utils/storage';

export default function VerifyParticipant({ addToast }) {
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'manual'
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);

  // Camera scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const html5QrcodeRef = useRef(null);

  // Clean up scanner on unmount or tab switch
  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'camera') {
      startCameraScanner();
    } else {
      stopCameraScanner();
    }
  }, [activeTab]);

  async function startCameraScanner() {
    setCameraError(null);
    setIsScanning(true);

    // Give DOM time to render #reader element
    await new Promise((r) => setTimeout(r, 200));
    const element = document.getElementById('reader');
    if (!element) return;

    try {
      if (html5QrcodeRef.current) {
        try { await html5QrcodeRef.current.stop(); } catch {}
      }

      const html5Qrcode = new Html5Qrcode('reader');
      html5QrcodeRef.current = html5Qrcode;

      await html5Qrcode.start(
        { facingMode: 'environment' }, // Rear camera on mobile, webcam on desktop
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          // Successfully scanned a QR code!
          stopCameraScanner();
          playSuccessBeep();
          await processVerifiedId(decodedText.trim());
        },
        () => {
          // ignore scan errors per frame
        }
      );
    } catch (err) {
      console.warn('Camera scanner error:', err);
      setIsScanning(false);
      setCameraError('Camera access denied or unavailable. Please grant camera permission or use manual ID search.');
    }
  }

  async function stopCameraScanner() {
    if (html5QrcodeRef.current) {
      try {
        await html5QrcodeRef.current.stop();
        html5QrcodeRef.current.clear();
      } catch (err) {
        // ignore
      }
      html5QrcodeRef.current = null;
    }
    setIsScanning(false);
  }

  function playSuccessBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }

  async function processVerifiedId(rawId) {
    const q = rawId.trim();
    if (!q) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      // Try backend API first
      const data = await api.get(`/registrations/verify/${encodeURIComponent(q)}`);
      setResult(data.registration);
      setNotFound(false);
    } catch (err) {
      // Fallback: search localStorage
      const localRegs = getRegistrations();
      const found = localRegs.find((r) => r.registrationId === q || r.id === q);

      if (found) {
        const checked = isCheckedIn(found.registrationId || found.id);
        setResult({
          registrationId: found.registrationId || found.id,
          studentName: found.studentName || 'Student Participant',
          studentId: found.studentId || 'CH2026ST1027',
          eventTitle: found.eventTitle || found.event?.title || 'Campus Event',
          eventDisplayDate: found.eventDisplayDate || found.event?.displayDate || 'Upcoming',
          eventVenue: found.eventVenue || found.event?.venue || 'Campus Main Auditorium',
          createdAt: found.createdAt || new Date().toISOString(),
          checkedIn: checked,
        });
        setNotFound(false);
      } else {
        setResult(null);
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleManualSearch(e) {
    e.preventDefault();
    processVerifiedId(query);
  }

  async function handleMarkAttendance() {
    if (!result) return;
    setMarking(true);

    try {
      // Try backend API
      await api.patch(`/registrations/${result.registrationId}/checkin`, {});
    } catch {
      // Local storage fallback
      markAttendance(result.registrationId);
    }

    setResult((r) => ({ ...r, checkedIn: true }));
    setMarking(false);

    addToast({
      type: 'success',
      title: 'Attendance Marked! 🎉',
      message: `${result.studentName} has been checked in for "${result.eventTitle}".`,
    });
  }

  function resetToScanAnother() {
    setResult(null);
    setNotFound(false);
    setQuery('');
    if (activeTab === 'camera') {
      startCameraScanner();
    }
  }

  const checkedIn = result?.checkedIn;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Title Header */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" /> Venue Access Control
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
          <ScanLine className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          Verify Participant Ticket
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Scan QR codes with your device camera or search by Registration ID to verify entry passes.
        </p>
      </div>

      {/* Mode Switcher Tabs (Camera vs Manual) */}
      <div className="flex bg-gray-100 dark:bg-gray-800/80 p-1.5 rounded-2xl mb-6 gap-2 border border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('camera')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'camera'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>📷 Camera QR Scanner</span>
        </button>

        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'manual'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>⌨️ Manual Search</span>
        </button>
      </div>

      {/* ── CAMERA SCANNER TAB ── */}
      {activeTab === 'camera' && !result && (
        <div className="card p-6 border-2 border-purple-500/20 text-center mb-6">
          <div className="relative mb-4">
            {/* Target element for html5-qrcode */}
            <div id="reader" className="overflow-hidden rounded-2xl max-w-sm mx-auto bg-black min-h-[260px] flex items-center justify-center shadow-inner" />

            {!isScanning && !cameraError && (
              <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-white">
                <Camera className="w-12 h-12 text-purple-400 mb-3 animate-pulse" />
                <p className="font-bold text-base mb-1">Live QR Code Scanner</p>
                <p className="text-xs text-gray-300 mb-4 max-w-xs">
                  Point your camera at the QR code on student's ticket screen or printed pass.
                </p>
                <button
                  onClick={startCameraScanner}
                  className="btn-primary py-2.5 px-6 rounded-xl font-bold shadow-lg"
                >
                  Start Camera Scanner
                </button>
              </div>
            )}
          </div>

          {cameraError && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-sm mb-4">
              <CameraOff className="w-5 h-5 mx-auto mb-2" />
              <p>{cameraError}</p>
            </div>
          )}

          <div className="flex justify-center gap-3">
            {isScanning ? (
              <button onClick={stopCameraScanner} className="btn-secondary text-sm">
                <CameraOff className="w-4 h-4" /> Stop Scanner
              </button>
            ) : (
              <button onClick={startCameraScanner} className="btn-secondary text-sm">
                <RefreshCw className="w-4 h-4" /> Restart Camera
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── MANUAL ID SEARCH TAB ── */}
      {activeTab === 'manual' && !result && (
        <form onSubmit={handleManualSearch} className="card p-6 mb-6">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
            Registration ID
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="input flex-1 font-mono text-sm"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setNotFound(false); }}
              placeholder="e.g. CH-AI-20250915-1234"
            />
            <button type="submit" disabled={loading || !query.trim()} className="btn-primary shrink-0">
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{loading ? 'Searching...' : 'Verify'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ── NOT FOUND CARD ── */}
      {notFound && (
        <div className="card p-6 flex items-center gap-4 border-2 border-red-500/40 bg-red-50/50 dark:bg-red-950/20 mb-6">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-red-700 dark:text-red-300 text-base">Invalid Ticket / Registration Not Found</p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              No participant record found for "<span className="font-mono text-red-600 dark:text-red-300">{query || 'Scanned QR'}</span>".
            </p>
            <button onClick={resetToScanAnother} className="mt-3 btn-secondary text-xs py-1.5 px-3">
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* ── VERIFIED PARTICIPANT DETAILS CARD ── */}
      {result && (
        <div className={`card p-6 border-2 mb-6 ${checkedIn ? 'border-green-500 bg-green-500/5' : 'border-purple-500 bg-purple-500/5'}`}>
          {/* Status banner */}
          <div className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl mb-5 ${
            checkedIn
              ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300'
              : 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300'
          }`}>
            <div className="flex items-center gap-2">
              {checkedIn
                ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                : <UserCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              }
              <span className="font-bold text-sm sm:text-base">
                {checkedIn ? '✅ Already Checked In' : '🎟️ Valid Registration – Ready for Entry'}
              </span>
            </div>

            <button onClick={resetToScanAnother} className="text-xs font-bold underline hover:opacity-80">
              Scan Next Ticket
            </button>
          </div>

          {/* Participant Information */}
          <div className="space-y-3 mb-6 bg-white dark:bg-gray-900/60 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
            <DetailRow label="Student Name" value={result.studentName} />
            <DetailRow label="Student ID" value={result.studentId} />
            <DetailRow label="Registration ID" value={result.registrationId} mono />
            <DetailRow label="Event Title" value={result.eventTitle} />
            <DetailRow label="Date & Time" value={result.eventDisplayDate} />
            <DetailRow label="Venue" value={result.eventVenue} />
          </div>

          {/* Check-in Action Button */}
          {!checkedIn ? (
            <button
              onClick={handleMarkAttendance}
              disabled={marking}
              className="btn-primary w-full justify-center py-3 text-base font-bold shadow-lg bg-green-600 hover:bg-green-700 text-white"
            >
              {marking ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Marking Entry...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Mark Attendance / Confirm Entry</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={resetToScanAnother}
                className="btn-primary w-full justify-center py-3 font-bold"
              >
                <ScanLine className="w-5 h-5" />
                <span>Scan Next Participant</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Help / Tips */}
      <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-2xl text-xs text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-900/30">
        <p className="font-bold mb-1">💡 Organizer Gate Check-in Guide:</p>
        <ul className="list-disc list-inside space-y-1 text-purple-600 dark:text-purple-400">
          <li>Hold student's QR pass in front of camera until scanner beeps</li>
          <li>Each ticket can only be checked in once to prevent duplicate entry</li>
          <li>Manual Registration ID search is always available as fallback</li>
        </ul>
      </div>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="flex gap-3 items-start py-1.5 border-b border-gray-100 dark:border-gray-800/80 last:border-0">
      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide w-32 shrink-0 pt-0.5 font-medium">{label}</span>
      <span className={`text-sm font-semibold text-gray-900 dark:text-white ${mono ? 'font-mono text-purple-600 dark:text-purple-400' : ''}`}>
        {value || '—'}
      </span>
    </div>
  );
}

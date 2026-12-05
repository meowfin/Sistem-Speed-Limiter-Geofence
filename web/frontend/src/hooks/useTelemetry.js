import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import useEcho from './useEcho';

const MAX = 60;

export default function useTelemetry(enabled = true) {
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [activities, setActivities] = useState([]);
  const [geofences, setGeofences] = useState([]);
  const [activeSession, setActiveSession] = useState('');
  const [error, setError] = useState(null);
  const prev = useRef(null);

  const refreshActivities = useCallback(() => {
    if (!enabled) return Promise.resolve();
    return api
      .getActivities()
      .then((r) => setActivities(r.data.data || []))
      .catch(() => {});
  }, [enabled]);

  // Membersihkan data perjalanan/sesi aktif tanpa menyentuh sesi login/role pengguna
  const clearSessionState = useCallback((newSession = '') => {
    setHistory([]);
    setLatest((curr) =>
      curr
        ? {
            ...curr,
            rpm: 0,
            setpoint_rpm: 145,
            pid_error: 0,
            pwm_out: 0,
            speed: 0,
            speed_mps: 0,
            speed_kmh: 0,
            temperature: 0,
            humidity: 0,
            arrived: false,
            in_zone: false,
            lock: 'LOCKED',
          }
        : null,
    );
    prev.current = null;
    if (newSession) setActiveSession(newSession);
    refreshActivities();
  }, [refreshActivities]);

  useEffect(() => {
    if (!enabled) {
      setHistory([]);
      setLatest(null);
      setActivities([]);
      setGeofences([]);
      setActiveSession('');
      setError(null);
      prev.current = null;
      return;
    }

    api
      .getTelemetries(MAX)
      .then((r) => {
        setHistory(r.data.data || []);
        setLatest(r.data.latest || null);
        if (r.data.session) setActiveSession(r.data.session);
        prev.current = r.data.latest || null;
        setError(null);
      })
      .catch(() => setError('Backend tidak dapat dihubungi. Pastikan "php artisan serve" berjalan.'));

    api
      .getGeofences()
      .then((r) => setGeofences(r.data.data || []))
      .catch(() => {});

    refreshActivities();
  }, [enabled, refreshActivities]);

  const connection = useEcho(
    useCallback((d) => {
      if (!enabled) return;
      setLatest(d);
      if (d.trip_session) setActiveSession(d.trip_session);
      setHistory((h) => [...h.slice(-(MAX - 1)), d]);
      setError(null);
      const p = prev.current;
      prev.current = d;
      if (!p || p.in_zone !== d.in_zone || p.arrived !== d.arrived || p.lock !== d.lock) {
        refreshActivities();
      }
    }, [enabled, refreshActivities]),
    useCallback((resetPayload) => {
      if (!enabled) return;
      clearSessionState(resetPayload?.newSession || '');
    }, [enabled, clearSessionState]),
  );

  return {
    latest,
    history,
    activities,
    geofences,
    activeSession,
    connection,
    error,
    refreshActivities,
    clearSessionState,
  };
}
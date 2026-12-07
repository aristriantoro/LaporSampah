import { useCallback, useEffect, useState } from 'react';
import { api, extractApiError } from '../services/api';
import { RegionsResponse } from '../types';

let cachedRegions: RegionsResponse | null = null;

export function useRegions() {
  const [regions, setRegions] = useState<RegionsResponse | null>(cachedRegions);
  const [loading, setLoading] = useState<boolean>(!cachedRegions);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<RegionsResponse>('/regions');
      cachedRegions = res.data;
      setRegions(res.data);
    } catch (err) {
      setError(
        extractApiError(
          err,
          'Data batas wilayah Kota Bandar Lampung gagal dimuat. Pengiriman laporan dinonaktifkan.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cachedRegions) {
      void load();
    }
  }, [load]);

  return { regions, loading, error, reload: load };
}

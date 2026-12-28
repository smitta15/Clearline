import { useState, useEffect, useCallback } from 'react';
import { ClearanceRequest, ClearanceItem, Certificate } from '../types/database';
import { getStudentActiveRequest, createClearanceRequest } from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export function useStudentClearance(studentProfileId?: string) {
  const [request, setRequest] = useState<ClearanceRequest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRequest = useCallback(async () => {
    if (!studentProfileId) {
      setRequest(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getStudentActiveRequest(studentProfileId);
      setRequest(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load clearance status');
    } finally {
      setLoading(false);
    }
  }, [studentProfileId]);

  useEffect(() => {
    fetchRequest();

    // Event listener for local real-time broadcasts
    const handleUpdate = () => {
      fetchRequest();
    };

    window.addEventListener('clearance_update', handleUpdate);

    // Supabase Realtime channel if configured
    let channel: any = null;
    if (isSupabaseConfigured && studentProfileId) {
      channel = supabase
        .channel('public:clearance_updates')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'clearance_items' },
          () => {
            fetchRequest();
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'clearance_requests' },
          () => {
            fetchRequest();
          }
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener('clearance_update', handleUpdate);
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchRequest, studentProfileId]);

  const submitRequest = async () => {
    if (!studentProfileId) return { success: false, error: 'Student profile missing' };
    setSubmitting(true);
    setError(null);
    try {
      const result = await createClearanceRequest(studentProfileId);
      if (result.error) {
        setError(result.error);
        setSubmitting(false);
        return { success: false, error: result.error };
      }
      setRequest(result.request);
      setSubmitting(false);
      return { success: true, request: result.request };
    } catch (err: any) {
      const msg = err.message || 'Failed to submit clearance request';
      setError(msg);
      setSubmitting(false);
      return { success: false, error: msg };
    }
  };

  // Derived metrics
  const items: ClearanceItem[] = request?.items || [];
  const approvedCount = items.filter((i) => i.status === 'approved').length;
  const rejectedCount = items.filter((i) => i.status === 'rejected').length;
  const pendingCount = items.filter((i) => i.status === 'pending').length;
  const isComplete = approvedCount === 4 && request?.status === 'completed';
  const hasRejection = rejectedCount > 0 || request?.status === 'rejected';
  const certificate: Certificate | null = request?.certificate || null;

  return {
    request,
    items,
    certificate,
    loading,
    submitting,
    error,
    approvedCount,
    rejectedCount,
    pendingCount,
    isComplete,
    hasRejection,
    submitRequest,
    refreshClearance: fetchRequest,
  };
}

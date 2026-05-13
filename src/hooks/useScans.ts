import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

export const useScans = () => {
  const { user } = useAuth();
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScans = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('scans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setScans(data || []);
    } catch (error) {
      console.error('Error fetching scans:', error);
      toast.error('Erro ao carregar histórico');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchScans();
  }, [fetchScans]);

  const deleteScan = async (id: string, imageUrl: string) => {
    try {
      // Extract file path from public URL
      const urlParts = imageUrl.split('/');
      const filePath = urlParts.slice(urlParts.length - 2).join('/');

      // Delete from storage
      await supabase.storage.from('scans').remove([filePath]);

      // Delete from db
      const { error } = await supabase.from('scans').delete().eq('id', id);
      if (error) throw error;
      
      setScans(scans.filter(s => s.id !== id));
      toast.success('Scan removido.');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao remover scan');
    }
  };

  return { scans, loading, fetchScans, deleteScan };
};

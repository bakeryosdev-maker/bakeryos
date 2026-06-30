'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

type UploadState = {
  uploading: boolean;
  progress: number;
  error: string | null;
};

export function useUpload() {
  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });
  const supabase = createClient();

  const upload = useCallback(
    async (bucket: string, path: string, file: File) => {
      setState({ uploading: true, progress: 0, error: null });
      try {
        const { error } = await supabase.storage
          .from(bucket)
          .upload(path, file, { upsert: true });

        if (error) throw error;
        setState({ uploading: false, progress: 100, error: null });
        return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setState({ uploading: false, progress: 0, error: message });
        return null;
      }
    },
    [supabase],
  );

  const remove = useCallback(
    async (bucket: string, paths: string[]) => {
      const { error } = await supabase.storage.from(bucket).remove(paths);
      if (error) throw error;
    },
    [supabase],
  );

  return { ...state, upload, remove };
}

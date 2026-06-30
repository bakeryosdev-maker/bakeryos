import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export type UploadOptions = {
  bucket: string;
  path: string;
  file: File | Blob | ArrayBuffer;
  contentType?: string;
  upsert?: boolean;
};

export type DownloadOptions = {
  bucket: string;
  path: string;
};

export type ListOptions = {
  bucket: string;
  path?: string;
  limit?: number;
  offset?: number;
  sortBy?: { column: string; order: 'asc' | 'desc' };
};

export type DeleteOptions = {
  bucket: string;
  paths: string[];
};

export type CreateBucketOptions = {
  name: string;
  public?: boolean;
  fileSizeLimit?: number;
  allowedMimeTypes?: string[];
};

export function createStorageApi(supabase: SupabaseClient<Database>) {
  return {
    async upload({ bucket, path, file, contentType, upsert }: UploadOptions) {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { contentType, upsert });
      if (error) throw error;
      return data;
    },

    async download({ bucket, path }: DownloadOptions) {
      const { data, error } = await supabase.storage
        .from(bucket)
        .download(path);
      if (error) throw error;
      return data;
    },

    async list({ bucket, path, limit, offset, sortBy }: ListOptions) {
      const { data, error } = await supabase.storage
        .from(bucket)
        .list(path, { limit, offset, sortBy });
      if (error) throw error;
      return data;
    },

    async remove({ bucket, paths }: DeleteOptions) {
      const { data, error } = await supabase.storage
        .from(bucket)
        .remove(paths);
      if (error) throw error;
      return data;
    },

    getPublicUrl(bucket: string, path: string) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    },

    async createBucket({ name, public: isPublic, fileSizeLimit, allowedMimeTypes }: CreateBucketOptions) {
      const { data, error } = await supabase.storage.createBucket(name, {
        public: isPublic ?? true,
        fileSizeLimit,
        allowedMimeTypes,
      });
      if (error) throw error;
      return data;
    },

    async getBucket(name: string) {
      const { data, error } = await supabase.storage.getBucket(name);
      if (error) throw error;
      return data;
    },

    async listBuckets() {
      const { data, error } = await supabase.storage.listBuckets();
      if (error) throw error;
      return data;
    },

    async deleteBucket(name: string) {
      const { data, error } = await supabase.storage.deleteBucket(name);
      if (error) throw error;
      return data;
    },

    async emptyBucket(name: string) {
      const { data, error } = await supabase.storage.emptyBucket(name);
      if (error) throw error;
      return data;
    },
  };
}

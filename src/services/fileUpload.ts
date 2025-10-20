import { supabase } from '../lib/supabase';

export interface UploadResult {
  filePath: string;
  fileName: string;
  fileUrl: string;
}

export async function uploadFile(
  file: File,
  userId: string
): Promise<UploadResult> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `${userId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('case-files')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from('case-files')
    .getPublicUrl(filePath);

  return {
    filePath,
    fileName: file.name,
    fileUrl: data.publicUrl,
  };
}

export async function deleteFile(filePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from('case-files')
    .remove([filePath]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

export async function downloadFile(filePath: string, filename: string): Promise<void> {
  const { data, error } = await supabase.storage
    .from('case-files')
    .download(filePath);

  if (error) {
    throw new Error(`Download failed: ${error.message}`);
  }

  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

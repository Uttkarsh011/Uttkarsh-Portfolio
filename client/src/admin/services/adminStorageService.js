import { getAdminSupabaseClient } from './adminAuthService';

const BUCKET_RULES = {
  'project-images': {
    maxBytes: 5 * 1024 * 1024,
    maxLabel: '5 MB',
    allowedMime: {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/svg+xml': 'svg',
    },
  },
  certificates: {
    maxBytes: 10 * 1024 * 1024,
    maxLabel: '10 MB',
    allowedMime: {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'application/pdf': 'pdf',
    },
  },
};

async function detectFileSignature(file) {
  const slice = file.slice(0, 64);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // GIF: GIF87a / GIF89a
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'image/gif';
  }
  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  ) {
    return 'application/pdf';
  }
  // SVG text check
  const textHead = new TextDecoder().decode(bytes).trim().toLowerCase();
  if (file.type === 'image/svg+xml' && (textHead.startsWith('<svg') || textHead.startsWith('<?xml'))) {
    return 'image/svg+xml';
  }

  return null;
}

export async function validateUploadFile(file, bucket) {
  const rules = BUCKET_RULES[bucket];
  if (!rules) {
    throw new Error('Unsupported storage bucket');
  }
  if (!(file instanceof File)) {
    throw new Error('Please select a valid file.');
  }
  if (file.size <= 0) {
    throw new Error('The selected file is empty.');
  }
  if (file.size > rules.maxBytes) {
    throw new Error(`File exceeds the ${rules.maxLabel} limit.`);
  }
  if (!rules.allowedMime[file.type]) {
    throw new Error(`File type "${file.type || 'unknown'}" is not allowed for ${bucket}.`);
  }

  const detectedMime = await detectFileSignature(file);
  if (!detectedMime || !rules.allowedMime[detectedMime] || detectedMime !== file.type) {
    throw new Error('File contents do not match an allowed image or PDF format.');
  }

  return {
    mimeType: detectedMime,
    extension: rules.allowedMime[detectedMime],
  };
}

/**
 * Uploads a validated file directly from the authenticated admin browser
 * to Supabase Storage (`project-images` or `certificates`) using a random UUID filename.
 */
export async function uploadAdminStorageFile({ file, bucket, folder = '', onProgress }) {
  const { mimeType, extension } = await validateUploadFile(file, bucket);
  const client = await getAdminSupabaseClient();

  onProgress?.(20);
  const randomName = `${crypto.randomUUID()}.${extension}`;
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
  const storagePath = cleanFolder ? `${cleanFolder}/${randomName}` : randomName;

  onProgress?.(55);
  const { error } = await client.storage.from(bucket).upload(storagePath, file, {
    contentType: mimeType,
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(error.message || 'Storage upload failed');
  }

  onProgress?.(100);

  if (bucket === 'project-images') {
    const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
    return {
      bucket,
      storagePath,
      publicUrl: data?.publicUrl || null,
    };
  }

  return {
    bucket,
    storagePath,
    publicUrl: null,
  };
}

export async function deleteAdminStorageFile({ bucket, storagePath }) {
  if (!storagePath || typeof storagePath !== 'string') return;
  const client = await getAdminSupabaseClient();
  const { error } = await client.storage.from(bucket).remove([storagePath]);
  if (error) {
    throw new Error(error.message || 'Unable to remove storage file');
  }
}

export async function getAdminCertificatePreviewUrl(storagePath) {
  if (!storagePath) return null;
  const client = await getAdminSupabaseClient();
  const { data, error } = await client.storage.from('certificates').createSignedUrl(storagePath, 300);
  if (error) {
    throw new Error(error.message || 'Unable to generate preview URL');
  }
  return data?.signedUrl || null;
}

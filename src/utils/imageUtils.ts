// Utility functions for handling different image versions

import { DownloadableFileType } from '@mod20/types';
import { mediaUrl, publicFileUrl } from '../services/apiClient';

export const getImageUrl = (baseFilename: string, imageType: 'gallery' | 'background' | 'thumbnail' | 'original' = 'gallery'): string => {
  if (!baseFilename) return '';

  const baseUrl = publicFileUrl('img/media/');

  // If requesting original, return as-is
  if (imageType === 'original') {
    return `${baseUrl}${baseFilename}`;
  }

  // Extract base name and extension
  const ext = baseFilename.substring(baseFilename.lastIndexOf('.'));
  let baseName = baseFilename.substring(0, baseFilename.lastIndexOf('.'));

  // Remove existing suffix if present to get true base name
  baseName = baseName.replace(/-bg$|-gallery$|-thumb$/, '');

  // Add the appropriate suffix based on requested type
  let targetSuffix = '-gallery';
  if (imageType === 'background') targetSuffix = '-bg';
  if (imageType === 'thumbnail') targetSuffix = '-thumb';

  return `${baseUrl}${baseName}${targetSuffix}${ext}`;
};

// URL of a PDF library file (character sheets store the library filename as fileId)
export const getPdfUrl = (filename: string): string => {
  if (!filename) return '';
  return publicFileUrl(`pdf/library/${filename}`);
};

/** A character sheet's download: its media library file, else its old PDF library file */
export const getSheetUrl = (sheet: Pick<DownloadableFileType, 'file' | 'fileId'>): string =>
  sheet.file ? mediaUrl(sheet.file.url) : getPdfUrl(sheet.fileId ?? '');

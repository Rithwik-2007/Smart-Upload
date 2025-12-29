
export interface Constraints {
  max_size_kb?: number;
  width_px?: number;
  height_px?: number;
  format?: 'jpg' | 'png' | 'webp';
  quality_priority?: boolean;
}

export interface ProcessedFile {
  blob: Blob;
  url: string;
  name: string;
  size: number;
  width: number;
  height: number;
  format: string;
}

export interface DetectionResult {
  id: string;
  tagName: string;
  className: string;
  idAttr: string;
}

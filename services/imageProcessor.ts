
import { Constraints, ProcessedFile } from "../types";

export const processImage = async (
  file: File,
  constraints: Constraints
): Promise<ProcessedFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          return reject(new Error("Could not get canvas context"));
        }

        // Determine target dimensions
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (constraints.width_px && constraints.height_px) {
          targetWidth = constraints.width_px;
          targetHeight = constraints.height_px;
        } else if (constraints.width_px) {
          const ratio = constraints.width_px / img.width;
          targetWidth = constraints.width_px;
          targetHeight = img.height * ratio;
        } else if (constraints.height_px) {
          const ratio = constraints.height_px / img.height;
          targetHeight = constraints.height_px;
          targetWidth = img.width * ratio;
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Draw image to canvas with smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        // Handle format and compression
        const mimeType = getMimeType(constraints.format || file.type.split("/")[1]);
        
        // Iterative compression for size limit
        let quality = 0.95;
        let finalBlob: Blob | null = null;
        let attempts = 0;
        const maxAttempts = 10;

        while (attempts < maxAttempts) {
          finalBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob((b) => res(b), mimeType, quality)
          );

          if (!finalBlob) break;

          const sizeKb = finalBlob.size / 1024;
          
          if (!constraints.max_size_kb || sizeKb <= constraints.max_size_kb || quality < 0.1) {
            break;
          }

          // Reduce quality to shrink size
          quality -= 0.15;
          attempts++;
        }

        if (!finalBlob) return reject(new Error("Processing failed"));

        resolve({
          blob: finalBlob,
          url: URL.createObjectURL(finalBlob),
          name: `processed_${file.name.split('.')[0]}.${constraints.format || 'jpg'}`,
          size: finalBlob.size,
          width: targetWidth,
          height: targetHeight,
          format: mimeType,
        });
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};

const getMimeType = (format: string): string => {
  const f = format.toLowerCase();
  if (f === "jpg" || f === "jpeg") return "image/jpeg";
  if (f === "png") return "image/png";
  if (f === "webp") return "image/webp";
  return "image/jpeg";
};

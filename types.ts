
export type ImageModel = 'Imagen 3' | 'Imagen 4' | 'Imagen 4 Ultra' | 'Imagen 4 Fast';
export type ImageSize = '1K' | '2K';

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface GenerationOptions {
  prompt: string;
  model: ImageModel;
  imageSize: ImageSize;
  numberOfImages: number;
  aspectRatio: AspectRatio;
  referenceImage?: string | null;
}

export interface GenerationResult {
  id: string;
  base64Image: string;
  prompt: string;
}

export interface HistoryItem extends GenerationOptions {
  id: string;
  timestamp: string;
  previewImage: string; // base64 string of the first image
}
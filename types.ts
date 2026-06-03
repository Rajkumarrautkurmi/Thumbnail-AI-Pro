
export interface ImageData {
  base64: string;
  mimeType: string;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  resultImageUrl: string | null;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string;
}

export interface Niche {
  id: string;
  label: string;
  icons: string[];
  keywords: string;
}

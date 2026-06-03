
import { GoogleGenAI, Part } from "@google/genai";
import { ImageData } from "../types";

export class GeminiService {
  async generateThumbnail(
    primaryImage: ImageData, 
    prompt: string, 
    referenceImage?: ImageData | null,
    isRefining: boolean = false
  ): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const parts: Part[] = [
      {
        inlineData: {
          data: primaryImage.base64,
          mimeType: primaryImage.mimeType,
        },
      }
    ];

    let finalPrompt = prompt;

    if (referenceImage) {
      parts.push({
        inlineData: {
          data: referenceImage.base64,
          mimeType: referenceImage.mimeType,
        },
      });
      finalPrompt = `Using the first image as the subject and the second image as a style/layout reference, ${prompt}. Match the second image's color palette, text placement, and general composition style.`;
    }

    if (isRefining) {
      finalPrompt = `Take the provided image and apply these specific changes: ${prompt}. Keep the core structure but modify the details as requested.`;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [...parts, { text: finalPrompt }],
        },
      });

      const candidates = response.candidates;
      if (!candidates || candidates.length === 0) throw new Error("Empty response");

      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }

      throw new Error("No image generated.");
    } catch (error: any) {
      console.error("Gemini Error:", error);
      throw new Error(error.message || "Generation failed.");
    }
  }
}

export const geminiService = new GeminiService();

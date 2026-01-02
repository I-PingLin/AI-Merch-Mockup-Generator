import { Injectable, signal } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private genAI: GoogleGenAI | null = null;
  public error = signal<string | null>(null);

  constructor() {
    try {
        if (typeof (globalThis as any).process === 'undefined' || typeof (globalThis as any).process.env === 'undefined') {
          (globalThis as any).process = { env: { API_KEY: 'YOUR_API_KEY_HERE' } };
        }
        this.genAI = new GoogleGenAI({ apiKey: (globalThis as any).process.env.API_KEY });
    } catch (e) {
      console.error('Error initializing GoogleGenAI:', e);
      this.error.set('Failed to initialize the AI service. Please ensure your API key is set up correctly.');
    }
  }

  private base64ToGenerativePart(base64: string, mimeType: string) {
    return {
      inlineData: {
        data: base64,
        mimeType,
      },
    };
  }

  async describeImage(imageData: { base64: string, mimeType: string }): Promise<string | null> {
    this.error.set(null);
    if (!this.genAI) {
      this.error.set('AI Service is not initialized.');
      return null;
    }

    const model = 'gemini-2.5-flash';
    const prompt = "Concisely describe this logo for an image generation prompt. Focus on key visual elements. Example: 'a stylized geometric fox head logo'.";
    
    try {
      const imagePart = this.base64ToGenerativePart(imageData.base64, imageData.mimeType);
      const response = await this.genAI.models.generateContent({
        model: model,
        contents: { parts: [ {text: prompt}, imagePart ] },
      });

      return response.text.trim();
    } catch (e: any) {
      console.error('Error describing image:', e);
      this.error.set(`Error from AI: ${e.message}`);
      return null;
    }
  }

  async generateImage(prompt: string): Promise<string | null> {
      this.error.set(null);
      if (!this.genAI) {
          this.error.set('AI Service is not initialized.');
          return null;
      }
      
      try {
          const response = await this.genAI.models.generateImages({
              model: 'imagen-4.0-generate-001',
              prompt: prompt,
              config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '1:1',
              },
          });

          if (response.generatedImages && response.generatedImages.length > 0) {
              return response.generatedImages[0].image.imageBytes;
          } else {
              this.error.set('The AI did not return an image. Please try a different prompt.');
              return null;
          }

      } catch (e: any) {
          console.error('Error generating image:', e);
          this.error.set(`Error from AI: ${e.message}`);
          return null;
      }
  }
}

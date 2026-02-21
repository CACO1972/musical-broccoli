
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

// Helper functions for manual audio handling as per guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  // Use fresh instances inside methods to ensure updated API keys from dialogs
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  // Fast chat with optional Search/Maps
  async chat(message: string, useSearch = false, useMaps = false, location?: { lat: number, lng: number }) {
    // Fix: Use correct model names
    const modelName = useSearch ? 'gemini-3-flash-preview' : useMaps ? 'gemini-2.5-flash' : 'gemini-flash-lite-latest';
    
    const tools: any[] = [];
    if (useSearch) tools.push({ googleSearch: {} });
    if (useMaps) tools.push({ googleMaps: {} });

    const config: any = {
      systemInstruction: SYSTEM_PROMPT,
      tools: tools.length > 0 ? tools : undefined,
    };

    if (useMaps && location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: { latitude: location.lat, longitude: location.lng }
        }
      };
    }

    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: modelName,
      contents: message,
      config
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks
    };
  }

  // High quality Image Generation
  async generateImage(prompt: string, aspectRatio: string = "1:1", size: string = "1K") {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio: aspectRatio as any, imageSize: size as any }
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  // Video Generation (Veo)
  async generateVideo(prompt: string, startImageBase64?: string, aspect: '16:9' | '9:16' = '16:9') {
    const ai = this.getAI();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      image: startImageBase64 ? { imageBytes: startImageBase64, mimeType: 'image/png' } : undefined,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: aspect }
    });

    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const link = operation.response?.generatedVideos?.[0]?.video?.uri;
    // Fix: Ensure API key is appended as per guidelines
    const res = await fetch(`${link}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  // Image Editing (Nano Banana)
  async editImage(base64: string, prompt: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64, mimeType: 'image/png' } },
          { text: prompt }
        ]
      }
    });
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  // Analysis (Vision/Video)
  async analyzeMedia(base64: string, prompt: string, mimeType: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      // Fix: Use correct Gemini 3 model name
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64, mimeType } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  }

  // TTS
  async speak(text: string): Promise<AudioBuffer> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data");
    
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    // Fix: Use recommended manual decoding logic
    const bytes = decode(base64Audio);
    return await decodeAudioData(bytes, ctx, 24000, 1);
  }
}

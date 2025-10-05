import { GoogleGenAI, Modality, Part } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64Data: string, mimeType: string): Part => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export const generateImage = async (
  prompt: string,
  base64Image?: string | null,
  mimeType?: string | null
): Promise<string> => {
  try {
    if (base64Image && mimeType) {
      // Use Nano-Banana for image editing and multi-modal tasks
      const model = 'gemini-2.5-flash-image';
      const parts: Part[] = [{ text: prompt }];
      parts.unshift(fileToGenerativePart(base64Image, mimeType));

      const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }

      const textResponse = response.text;
      if (textResponse) {
        throw new Error(`Model returned a text response instead of an image: ${textResponse}`);
      }
      throw new Error('No image data found in the API response.');

    } else {
      // Use Imagen for text-to-image generation
      const model = 'imagen-4.0-generate-001';
      const response = await ai.models.generateImages({
        model,
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
      throw new Error('No image data found in the API response from Imagen.');
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    if (error instanceof Error) {
        if (error.message.includes("API key not valid")) {
            throw new Error("Invalid API Key. Please check your environment variables.");
        }
        throw new Error(`Failed to generate image: ${error.message}`);
    }
    throw new Error('An unknown error occurred during image generation.');
  }
};

export const suggestPrompt = async (
  currentPrompt: string,
  base64Image?: string | null,
  mimeType?: string | null,
  additionalPrompt?: string | null
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const metaPrompt = `You are a creative assistant for an image generation app. Your task is to improve the user's prompt for a generative AI model.
Analyze the user's current prompt, the uploaded image (if any), and any additional instructions.
Based on this analysis, generate two versions of an improved prompt: one in Korean and one in English. The English prompt should be a direct and high-quality translation of the Korean one, suitable for an English-based image generation API.

The output format MUST be exactly as follows, with no extra text or explanations:
1. The improved Korean prompt.
2. A separator line containing only "---".
3. The improved English prompt.

Example output format:
아름다운 해변의 일몰, 부드러운 파스텔 톤으로 그려진 디지털 페인팅 스타일.
---
A beautiful sunset on the beach, digital painting style with soft pastel tones.

Here is the user's input:
Current Prompt: "${currentPrompt}"
${additionalPrompt ? `User's Additional Instructions: "${additionalPrompt}"` : ''}`;

    const parts: Part[] = [{ text: metaPrompt }];

    if (base64Image && mimeType) {
      parts.unshift(fileToGenerativePart(base64Image, mimeType));
    }

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
    });

    const newPrompt = response.text.trim();
    if (!newPrompt || !newPrompt.includes('---')) {
      throw new Error("AI did not return a suggestion in the correct format.");
    }
    return newPrompt;

  } catch (error) {
    console.error("Gemini Prompt Suggestion Error:", error);
    if (error instanceof Error) {
      throw new Error(`Failed to suggest prompt: ${error.message}`);
    }
    throw new Error('An unknown error occurred during prompt suggestion.');
  }
};
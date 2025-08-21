import { GoogleGenAI } from "@google/genai";
import { GenerationOptions, GenerationResult } from '../types';

/**
 * Generates images using the Google GenAI API.
 * Note: The `referenceImage` from options is currently ignored because
 * the 'imagen-3.0-generate-002' model and the `generateImages` endpoint
 * do not support image+text inputs for image generation. The parameter is
 * included to support history and potential future API updates.
 */
export const generateImages = async (
  options: Omit<GenerationOptions, 'model'> & { model: string },
  apiKey: string
): Promise<GenerationResult[]> => {
  if (!apiKey) {
    throw new Error("API Key is not set. Please enter your API Key above and click Save.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateImages({
      model: options.model,
      prompt: options.prompt,
      config: {
        numberOfImages: options.numberOfImages,
        aspectRatio: options.aspectRatio,
        outputMimeType: 'image/jpeg',
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("API returned no images.");
    }

    return response.generatedImages.map((img, index) => ({
      id: `${Date.now()}-${index}`,
      base64Image: img.image.imageBytes,
      prompt: options.prompt,
    }));
  } catch (error) {
    console.error("Error generating images:", error);
    if (error instanceof Error) {
        if(error.message.includes('API key not valid')) {
            throw new Error("Invalid API Key. Please check your key and save it again.");
        }
        throw new Error(`Failed to generate images: ${error.message}`);
    }
    throw new Error("An unknown error occurred during image generation.");
  }
};
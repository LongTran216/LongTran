import { GoogleGenAI, Modality } from "@google/genai";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove "data:mime/type;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const editImage = async (prompt: string, imageFile: File): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API key not found");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imageBase64 = await fileToBase64(imageFile);

  const imagePart = {
    inlineData: {
      data: imageBase64,
      mimeType: imageFile.type,
    },
  };
  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
    
    // FIX: Iterate through parts to find image data as per guidelines.
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("No image data returned from API.");
    
  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("Failed to edit the image. Please check the console for details.");
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key not found");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '1:1',
            },
        });

        const generatedImage = response.generatedImages?.[0]?.image?.imageBytes;
        if (generatedImage) {
            return generatedImage;
        } else {
            throw new Error("No image data returned from API.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate the image. Please check the console for details.");
    }
};
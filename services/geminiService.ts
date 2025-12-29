
import { GoogleGenAI, Type } from "@google/genai";
import { Constraints } from "../types";

export const parseRulesWithGemini = async (rulesText: string): Promise<Constraints> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract image upload constraints from the following text: "${rulesText}". 
    Look for maximum file size, dimensions (width/height), and preferred formats.
    If multiple constraints exist, pick the most restrictive ones.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          max_size_kb: {
            type: Type.NUMBER,
            description: "Maximum allowed file size in kilobytes",
          },
          width_px: {
            type: Type.NUMBER,
            description: "Target or maximum width in pixels",
          },
          height_px: {
            type: Type.NUMBER,
            description: "Target or maximum height in pixels",
          },
          format: {
            type: Type.STRING,
            description: "One of: jpg, png, webp",
          },
        },
      },
    },
  });

  const text = response.text || "{}";
  try {
    return JSON.parse(text) as Constraints;
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON", e);
    return {};
  }
};

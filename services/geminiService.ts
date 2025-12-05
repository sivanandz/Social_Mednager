
import { GoogleGenAI, Type } from "@google/genai";
import { Platform, GeneratedContent, BrandProfile } from '../types';

// Initialize Gemini Client
// NOTE: Process.env.API_KEY is handled by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCampaignIdeas = async (brandName: string, goal: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 5 creative social media campaign concepts for a brand named "${brandName}" with the goal: "${goal}". Keep them punchy and brief.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const jsonStr = response.text || "[]";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error generating ideas:", error);
    return ["Error generating ideas. Please check API Key."];
  }
};

export const generateMultiPlatformContent = async (
  topic: string,
  platforms: Platform[],
  tone: string,
  brand?: BrandProfile
): Promise<Record<string, GeneratedContent>> => {
  try {
    const platformList = platforms.join(', ');
    
    let brandContext = "";
    if (brand) {
      brandContext = `
      BRAND IDENTITY PROFILE:
      - Brand Name: ${brand.name}
      - Core Voice/Personality: ${brand.voice}
      - Target Audience: ${brand.audience}
      - Key Themes/Keywords: ${brand.keywords}
      - Special Instructions/Style Guide: ${brand.instructions}
      
      CRITICAL INSTRUCTION: Ensure ALL generated content aligns perfectly with the Brand Identity defined above.
      `;
    }

    const prompt = `
      You are an expert social media manager acting on behalf of a brand.
      
      ${brandContext}

      TASK DETAILS:
      - Topic/Campaign: "${topic}"
      - Specific Tone Modifier for this post: "${tone}"
      - Target Platforms: ${platformList}

      Generate optimized content for EACH selected platform.
      - LinkedIn: Professional, storytelling, spacing.
      - X (Twitter): Under 280 chars, punchy.
      - Instagram: Visual description suggestion in brackets, engaging caption.
      - Facebook: Conversational, community-focused.
      - Bluesky/Mastodon: Authentic, less corporate.

      Return ONLY a JSON object where keys are the platform names (e.g., "Instagram", "LinkedIn") matching the input list, and values are objects containing:
      - "text": The post content
      - "hashtags": Array of strings
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result;

  } catch (error) {
    console.error("Error generating text:", error);
    throw new Error("Failed to generate content.");
  }
};

export const generateCampaignImage = async (prompt: string, brand?: BrandProfile): Promise<string> => {
  try {
    let styleInstruction = "";
    
    if (brand) {
        styleInstruction += `\n\nBRAND VISUAL STYLE GUIDE:
        - Primary Color: ${brand.colors.primary}
        - Secondary Color: ${brand.colors.secondary}
        - Style Instructions: ${brand.instructions}
        
        IMPORTANT: Incorporate the brand's primary and secondary colors into the image composition subtly and professionally. The image should match the brand's aesthetic.`;
    }

    // Using flash-image for efficiency as requested in guidelines for general tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `Generate a high-quality, modern, photorealistic social media image for: ${prompt}. ${styleInstruction}` }
        ]
      }
    });

    // Iterate to find the image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data returned");

  } catch (error) {
    console.error("Error generating image:", error);
    // Fallback if image generation fails or model not available
    return `https://picsum.photos/800/800?random=${Math.random()}`;
  }
};

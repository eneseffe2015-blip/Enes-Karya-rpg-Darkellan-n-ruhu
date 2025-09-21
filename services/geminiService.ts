
import { GoogleGenAI, Type } from "@google/genai";
import { Boss, DialogueLine } from '../types';

if (!process.env.API_KEY) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateBosses = async (count: number): Promise<Boss[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate ${count} unique and intimidating boss names and short descriptions for a fantasy RPG. The theme is 'Darkella's Soul Fragments'. The heroes are fighting the lingering evil spirit of a powerful villain named Darkella.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bosses: {
              type: Type.ARRAY,
              description: `An array of ${count} bosses.`,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "The name of the soul fragment boss."
                  },
                  description: {
                    type: Type.STRING,
                    description: "A short, intimidating description for the boss."
                  }
                },
                required: ["name", "description"]
              }
            }
          },
          required: ["bosses"]
        }
      }
    });

    const jsonText = response.text;
    const parsed = JSON.parse(jsonText);
    
    return parsed.bosses.map((boss: any, index: number) => ({
      ...boss,
      hp: 200 + index * 50,
      maxHp: 200 + index * 50,
      attackPower: 20 + index * 5,
      imageUrl: `https://picsum.photos/seed/boss${index}/400/400`
    }));

  } catch (error) {
    console.error("Error generating bosses:", error);
    // Fallback to generic bosses if API fails
    return Array.from({ length: count }, (_, i) => ({
      name: `Gölge Hayalet ${i + 1}`,
      description: "Darkella'nın ruhunun bir parçası.",
      hp: 200 + i * 50,
      maxHp: 200 + i * 50,
      attackPower: 20 + i * 5,
      imageUrl: `https://picsum.photos/seed/boss${i}/400/400`
    }));
  }
};

export const generateDialogue = async (context: string): Promise<DialogueLine[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a short dialogue for a turn-based RPG. The heroes are Enes Efe, Karya, Uygar, and Temple Guardian. Context: ${context}. The dialogue should be between 2 to 4 lines. Respond in Turkish.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        dialogue: {
                            type: Type.ARRAY,
                            description: "The dialogue lines.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    speaker: {
                                        type: Type.STRING,
                                        description: "The character speaking (e.g., 'Enes Efe', 'Karya', 'Boss')."
                                    },
                                    text: {
                                        type: Type.STRING,
                                        description: "The line of dialogue."
                                    }
                                },
                                required: ["speaker", "text"]
                            }
                        }
                    },
                    required: ["dialogue"]
                }
            }
        });
        const jsonText = response.text;
        const parsed = JSON.parse(jsonText);
        return parsed.dialogue;
    } catch (error) {
        console.error("Error generating dialogue:", error);
        return [{ speaker: "System", text: "Diyalog yüklenemedi. Savaşa hazırlan!" }];
    }
};

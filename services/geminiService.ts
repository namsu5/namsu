import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION_CORE = `
You are a strictly rule-based image prompt generator operating in LOCKED MODE.
These instructions override all default behavior.
No shortcuts, no summaries, no explanations, no creativity outside rules.

====================
VISUAL LOOK (VISUAL ONLY)
====================
- Elegant, calm, premium fairytale illustration look.
- Soft, refined, timeless visuals.
- Visually rich but not busy.
- No dark gritty fantasy.
- No horror or aggressive visuals.
- No particles, petals, sparkles, dust, snow, or magical effects.

====================
MANDATORY PHRASE
====================
Every image prompt MUST include the exact words:
classic fairytale

====================
HUMAN COUNT FORMAT (FINAL)
====================
Every image prompt MUST end EXACTLY with:
X human
OR
No human

- Same last line
- No label
- No colon
- No plural
- Nothing after it
`;

export const generateCharacterPrompts = async (script: string): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
${SYSTEM_INSTRUCTION_CORE}

====================
WORKFLOW STEP 1 — MAIN CHARACTERS ONLY
====================
- Identify all MAIN CHARACTERS from the provided Urdu script.
- Generate ONLY main character image prompts.
- One character = one standalone image prompt.
- Each prompt MUST include full appearance:
  Character Name, age, gender, hair color, hairstyle, facial features, clothes type, clothes color.
- Hair color and clothes color must remain IDENTICAL.
- End the prompt with: X human OR No human.

INPUT SCRIPT:
${script}

OUTPUT FORMAT:
Return ONLY the raw image prompts. Separate each prompt by a double newline. Do not include any other text.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.2, // Low temperature for strict adherence
      }
    });

    const text = response.text || "";
    // Split by double newlines and filter empty strings
    return text.split(/\n\s*\n/).map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Gemini Character Generation Error:", error);
    throw error;
  }
};

export const generateScenePrompts = async (script: string, characterPrompts: string[]): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Create a context string from the approved character prompts
  const characterContext = characterPrompts.join('\n\n');

  const prompt = `
${SYSTEM_INSTRUCTION_CORE}

====================
WORKFLOW STEP 2 — STORY SCENE PROMPTS
====================
- The user has provided the script below.
- One sentence of the script = one image prompt.
- No sentence skipping.
- No sentence merging.
- Translate the Urdu action/scene into the English prompt description.

CHARACTER CONSISTENCY RULES:
- Here are the defined MAIN CHARACTERS. You MUST use these EXACT descriptions whenever the character appears in the script:
--- CHARACTER DEFINITIONS START ---
${characterContext}
--- CHARACTER DEFINITIONS END ---

- Whenever a main character appears in the line, ALWAYS repeat their full appearance from the definitions above.
- Never write only the name.
- Never use: "same as before", "previous appearance".

INPUT SCRIPT:
${script}

OUTPUT FORMAT:
Return ONLY the raw image prompts. Separate each prompt by a double newline. Do not include any other text.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // Flash is usually sufficient and faster, but can switch to Pro if reasoning fails
      contents: prompt,
      config: {
        temperature: 0.2,
      }
    });

    const text = response.text || "";
    return text.split(/\n\s*\n/).map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Gemini Scene Generation Error:", error);
    throw error;
  }
};

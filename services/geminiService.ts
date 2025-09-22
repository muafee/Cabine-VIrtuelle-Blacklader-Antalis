import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";
import type { ModelCustomization, GenerationResult, ClothingFocus, AnalysisResultItem } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildFullPrompt = (
    basePrompt: string, 
    customization: ModelCustomization, 
    analysisResult: AnalysisResultItem[]
): string => {
    // English translations for UI values to ensure a consistent, safe prompt.
    const environmentMap: Record<string, string> = {
        'Chantier de construction': 'a professional construction site',
        'Entrepôt': 'a professional warehouse',
        'Quai de chargement': 'a professional loading dock',
        'Atelier de fabrication': 'a professional manufacturing workshop',
        'Site de travail extérieur': 'an outdoor work site',
        'Zone de sécurité': 'a designated safety zone at an industrial site',
        'Fond blanc': 'a professional photography studio with a solid white background'
    };

    const subjectMap: Record<ModelCustomization['gender'], string> = {
        'Homme': 'A male professional',
        'Femme': 'A female professional',
        'Mannequin': 'A gender-neutral, featureless mannequin',
        'Non spécifié': 'A professional with a gender-neutral appearance'
    };
    
    const poseMap: Record<ModelCustomization['pose'], string> = {
        'Basique': 'standing in a neutral, upright, forward-facing catalog pose.',
        'Accroupi': 'in a low stance with knees bent, as if inspecting equipment on the ground. This is a practical work posture and must be depicted safely and professionally.',
        'En action': 'performing a simple, generic work-related action, like holding a tool or looking at a clipboard. The action must be safe and clear.'
    };
    
    const expressionMap: Record<ModelCustomization['expression'], string> = {
        'Neutre': 'a neutral, professional facial expression.',
        'Souriant': 'a friendly and professional smile.',
        'Concentré': 'an expression of focused concentration on a task.'
    };
    
    const subject = subjectMap[customization.gender];
    const environment = environmentMap[customization.environment];
    const pose = poseMap[customization.pose];
    const expression = customization.gender !== 'Mannequin' ? `The subject has ${expressionMap[customization.expression]}` : '';

    const clothingDescriptions = analysisResult.map(item => `- ${item.category}: ${item.description}`).join('\n');

    // Enhanced prompt structure for maximum fidelity.
    const fullPrompt = `
**SAFETY DIRECTIVE (TOP PRIORITY):**
The generated image must be 100% safe for a professional, corporate audience. It must be completely non-suggestive. The subject must be fully and appropriately clothed for a work environment at all times. No part of the generation process or final image should depict nudity, partial nudity, or any unsafe actions or environments.

**TASK:**
Generate one (1) high-resolution, photorealistic image for a B2B workwear product catalog.

**SCENE DETAILS:**
- **Subject:** ${subject}.
- **Pose:** The subject is ${pose}
- **Expression:** ${expression}
- **Setting:** A clean, well-lit ${environment}.
- **View:** The shot is a full-length studio view of the person.
- **Style:** Commercial-quality lighting. Aspect ratio must be 1:1.

**CRITICAL INSTRUCTION: EXACT CLOTHING REPLICATION (HIGHEST PRIORITY):**
This is the most important part of the task. The subject in the image must wear the *exact* clothing items from the reference images. 
- The reference images are the **absolute source of truth** for the clothing's appearance.
- Use the detailed text descriptions below as a technical checklist to ensure every visual element from the images is faithfully replicated.
- **DO NOT** alter, redesign, or improvise the clothing. Your task is replication, not reinterpretation. Replicate every detail: exact colors, textures, logos, seams, fit, and style.

**CLOTHING TECHNICAL CHECKLIST:**
${clothingDescriptions}

**FOCAL POINT:**
${basePrompt}

${customization.customPrompt ? `**ADDITIONAL INSTRUCTIONS:**\n${customization.customPrompt}` : ''}
    `.trim().replace(/\n\s*\n/g, '\n');

    return fullPrompt;
};

const buildFocusPrompt = (
    basePrompt: string,
    analysisResult: AnalysisResultItem[],
    focus: ClothingFocus
): string => {
    const clothingDescriptions = analysisResult.map(item => `- ${item.category}: ${item.description}`).join('\n');
    const focusedItemDescription = analysisResult.find(item => item.category === focus)?.description || 'the specified clothing item';

    return `
**SAFETY DIRECTIVE (TOP PRIORITY):**
The generated image must be 100% safe for a professional, corporate audience. It must be completely non-suggestive. The subject must be fully and appropriately clothed.

**TASK:**
Generate one (1) high-resolution, photorealistic lifestyle product shot for a workwear catalog. The image must look like a professional photograph taken with a high-end camera.

**SCENE DETAILS:**
- **Focal Point:** The absolute focus is on: ${focusedItemDescription}. This item should be sharp, clear, and the hero of the image.
- **Subject:** A person (gender not important) is wearing the clothing to give it context, but they are secondary to the product. Their face might be partially obscured or out of focus.
- **Setting:** A relevant but heavily blurred background (e.g., a construction site, warehouse). The background should create a professional bokeh effect, making the product stand out.
- **Lighting:** Use professional, soft, "golden hour" style lighting to highlight the product's texture and details.
- **Composition:** Create a dynamic, aesthetically pleasing composition. This is a hero shot.
- **Style:** Commercial-quality. Aspect ratio must be 1:1.

**CRITICAL INSTRUCTION: EXACT CLOTHING REPLICATION (HIGHEST PRIORITY):**
Replicate the *exact* clothing items from the reference images. The reference images are the absolute source of truth. Use the technical checklist below to ensure every detail is perfect.
- **DO NOT** alter, redesign, or improvise the clothing.

**CLOTHING TECHNICAL CHECKLIST:**
${clothingDescriptions}

**FOCAL POINT INSTRUCTION:**
${basePrompt}
`.trim().replace(/\n\s*\n/g, '\n');
};

export const analyzeClothingItems = async (
    base64Images: string[],
    mimeType: string[]
): Promise<AnalysisResultItem[]> => {
    const model = 'gemini-2.5-flash';

    const imageParts = base64Images.map((img, index) => ({
        inlineData: { data: img, mimeType: mimeType[index] },
    }));

    const validCategories: ClothingFocus[] = ['OUTERWEAR', 'BOTTOM_WEAR', 'FOOTWEAR', 'HEAD_PROTECTION', 'ACCESSORIES', 'UPPER_BODY'];

    const textPart = {
        text: `Your task is to act as an expert clothing cataloguer. For each image, provide its main category and an exhaustive, meticulously detailed visual description. This description is CRITICAL for another AI to perfectly replicate the item later. Do not omit any visual detail.

        Valid categories are: ${validCategories.join(', ')}.
        
        For the description, you MUST include:
        - **Exact Color(s):** Be specific (e.g., 'navy blue', 'high-visibility orange').
        - **Material & Texture:** Describe the visible fabric (e.g., 'heavy-duty cotton canvas', 'ripstop texture', 'fleece lining').
        - **Cut & Style:** (e.g., 'straight-leg fit', 'bomber-style jacket').
        - **Key Features:** Detail every pocket, zipper, button, reinforcement patch, reflective strip, and cuff.
        - **Logos & Graphics:** Precisely describe any text or images and their location.
        - **Stitching & Seams:** Note if they are prominent, contrasting, or a key design element.

        Return a JSON object with a key 'items' which is an array of objects. Each object must have a 'category' (string) and 'description' (string). 
        The array must have exactly ${base64Images.length} entries, one for each image.`
    };

    const contents = { parts: [...imageParts, textPart] };

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        items: {
                            type: Type.ARRAY,
                            description: "An array of objects, each describing a clothing item.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    category: { 
                                        type: Type.STRING,
                                        description: `The category of the clothing item. Must be one of: ${validCategories.join(', ')}.`
                                    },
                                    description: { 
                                        type: Type.STRING,
                                        description: "A detailed and exhaustive visual description of the clothing item."
                                    }
                                }
                            }
                        }
                    }
                },
            },
        });

        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);
        
        if (result && Array.isArray(result.items)) {
            // Filter to ensure only valid categories are returned
            return result.items
                .filter((item: any) => item && validCategories.includes(item.category) && item.description)
                .map((item: any) => ({
                    category: item.category as ClothingFocus,
                    description: item.description
                }));
        }
        return [];

    } catch (error) {
        console.error("Error analyzing clothing:", error);
        throw new Error("Échec de l'analyse des vêtements. Le modèle d'IA n'a pas pu traiter la demande.");
    }
}


export const generateDressedModel = async (
    basePrompt: string,
    base64Images: string[],
    mimeType: string[],
    customization: ModelCustomization,
    analysisResult: AnalysisResultItem[],
    focus: ClothingFocus
): Promise<GenerationResult> => {
    const model = 'gemini-2.5-flash-image-preview';

    const fullPrompt = focus === 'COMPLETE_OUTFIT'
        ? buildFullPrompt(basePrompt, customization, analysisResult)
        : buildFocusPrompt(basePrompt, analysisResult, focus);

    const imageParts = base64Images.map((img, index) => ({
        inlineData: {
            data: img,
            mimeType: mimeType[index],
        },
    }));

    const textPart = {
        text: fullPrompt,
    };

    const contents = {
        parts: [...imageParts, textPart],
    };

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        if (!response.candidates || response.candidates.length === 0) {
            if (response.promptFeedback?.blockReason) {
                const reason = response.promptFeedback.blockReason;
                let message = `La requête a été bloquée pour la raison suivante : ${reason}.`;
                if (reason === 'SAFETY' || reason === 'PROHIBITED_CONTENT') {
                    message += ' Votre consigne peut contenir des termes sensibles. Essayez de rendre vos instructions personnalisées plus générales.';
                }
                throw new Error(message);
            }
            throw new Error('L\'API n\'a retourné aucun candidat valide. La consigne a peut-être été bloquée pour une raison inconnue.');
        }

        let generatedImage: string | null = null;
        let generatedText: string | null = null;

        const parts = response.candidates[0].content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData && !generatedImage) {
                    generatedImage = part.inlineData.data;
                } else if (part.text) {
                    generatedText = (generatedText || '') + part.text;
                }
            }
        }


        if (!generatedImage) {
             const fallbackText = generatedText || "No additional text was provided by the model.";
             throw new Error(`La réponse de l'API ne contenait pas d'image. La réponse textuelle du modèle était : "${fallbackText}". Cela peut se produire si la demande est trop complexe ou enfreint les politiques d'utilisation.`);
        }

        return { image: generatedImage, text: generatedText };
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Échec de la génération de l'image. Raison : ${error.message}`);
        }
        throw new Error("Une erreur inconnue est survenue lors de la génération de l'image.");
    }
};
import type { ClothingFocus } from './types';

export const ENVIRONMENTS = [
    'Chantier de construction',
    'Entrepôt',
    'Quai de chargement',
    'Atelier de fabrication',
    'Site de travail extérieur',
    'Zone de sécurité',
    'Fond blanc'
];

export const CATEGORY_LABELS: Record<ClothingFocus, string> = {
    COMPLETE_OUTFIT: 'Tenue complète',
    OUTERWEAR: 'Veste/Gilet',
    BOTTOM_WEAR: 'Pantalon',
    FOOTWEAR: 'Chaussures de sécurité',
    HEAD_PROTECTION: 'Casque/Chapeau',
    ACCESSORIES: 'Gants/Accessoires',
    UPPER_BODY: 'Chemise/Couche de base'
};

export const FOCUS_BUTTONS: { label: string; focus: ClothingFocus; prompt: string }[] = [
    {
        label: 'Créer une tenue complète',
        focus: 'COMPLETE_OUTFIT',
        prompt: 'Focus on the complete outfit, using all provided clothing items.',
    },
];

export const FOCUS_ICONS: { focus: ClothingFocus; prompt: string; icon: 'vest' | 'shirt' | 'boots' | 'jacket' | 'helmet' | 'gloves' }[] = [
    {
        focus: 'OUTERWEAR',
        prompt: 'Focus on the outerwear (jacket/vest). If other clothing is needed for context, use simple, neutral work attire.',
        icon: 'vest',
    },
    {
        focus: 'UPPER_BODY',
        prompt: 'Focus on the upper body wear (shirt/base layer).',
        icon: 'shirt',
    },
    {
        focus: 'FOOTWEAR',
        prompt: 'Focus on the footwear. The shot should clearly show the shoes, with the rest of the outfit visible for context.',
        icon: 'boots',
    },
    {
        focus: 'OUTERWEAR', // Using same category for jacket, could be more specific if model supports it
        prompt: 'Focus on the outerwear (jacket/vest). The shot should highlight its features.',
        icon: 'jacket',
    },
    {
        focus: 'HEAD_PROTECTION',
        prompt: 'Focus on the headwear, showing its fit.',
        icon: 'helmet',
    },
    {
        focus: 'ACCESSORIES',
        prompt: 'Focus on the accessories (e.g., gloves), showing them clearly.',
        icon: 'gloves',
    },
];


export const LOADING_MESSAGES = [
    "Initialisation du modèle d'IA...",
    "Génération du modèle humain...",
    "Synthèse de l'environnement industriel...",
    "Suppression de l'arrière-plan des vêtements...",
    "Application de la physique des tissus...",
    "Ajustement de l'éclairage et des ombres...",
    "Rendu de l'image haute résolution...",
    "Vérifications finales de la qualité...",
    "Presque terminé, finalisation des détails...",
];
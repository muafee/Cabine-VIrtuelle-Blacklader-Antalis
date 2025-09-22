export interface UploadedFile {
    file: File;
    previewUrl: string;
    base64: string;
}

export interface ModelCustomization {
    environment: 'Chantier de construction' | 'Entrepôt' | 'Quai de chargement' | 'Atelier de fabrication' | 'Site de travail extérieur' | 'Zone de sécurité' | 'Fond blanc';
    gender: 'Homme' | 'Femme' | 'Non spécifié' | 'Mannequin';
    pose: 'Basique' | 'Accroupi' | 'En action';
    expression: 'Neutre' | 'Souriant' | 'Concentré';
    customPrompt: string;
}

export type ClothingFocus = 
    | 'COMPLETE_OUTFIT'
    | 'OUTERWEAR'
    | 'BOTTOM_WEAR'
    | 'FOOTWEAR'
    | 'HEAD_PROTECTION'
    | 'ACCESSORIES'
    | 'UPPER_BODY';

export interface GenerationResult {
    image: string | null;
    text: string | null;
}

export interface AnalysisResultItem {
    category: ClothingFocus;
    description: string;
}
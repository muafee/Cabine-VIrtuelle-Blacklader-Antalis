import React, { useState, useCallback, useEffect } from 'react';
import type { UploadedFile, ModelCustomization, ClothingFocus, AnalysisResultItem } from './types';
import { generateDressedModel, analyzeClothingItems } from './services/geminiService';
import Header from './components/Header';
import UploadPanel from './components/UploadPanel';
import ControlPanel from './components/ControlPanel';
import DisplayPanel from './components/DisplayPanel';
import WarningModal from './components/WarningModal';
import { LOADING_MESSAGES } from './constants';

const App: React.FC = () => {
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [customization, setCustomization] = useState<ModelCustomization>({
        environment: 'Chantier de construction',
        gender: 'Non spécifié',
        pose: 'Basique',
        expression: 'Neutre',
        customPrompt: '',
    });
    const [analysisResult, setAnalysisResult] = useState<AnalysisResultItem[] | null>(null);
    const [showDuplicateWarning, setShowDuplicateWarning] = useState<boolean>(false);
    const [duplicateCategories, setDuplicateCategories] = useState<ClothingFocus[]>([]);

    useEffect(() => {
        // FIX: Use ReturnType<typeof setInterval> for browser compatibility instead of NodeJS.Timeout
        let interval: ReturnType<typeof setInterval>;
        if (isLoading) {
            interval = setInterval(() => {
                setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleFilesChange = useCallback((updater: React.SetStateAction<UploadedFile[]>) => {
        setUploadedFiles(updater);
        setAnalysisResult(null); // Reset analysis when files change
    }, []);


    const handleAnalyzeOutfit = useCallback(async () => {
        if (uploadedFiles.length === 0) {
            setError("Veuillez télécharger des articles vestimentaires à analyser.");
            return;
        }

        setIsAnalyzing(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const base64Images = uploadedFiles.map(f => f.base64);
            const imageMimeTypes = uploadedFiles.map(f => f.file.type);
            const analysisData = await analyzeClothingItems(base64Images, imageMimeTypes);
            
            const allCategories = analysisData.map(item => item.category);

            // Check for duplicates
            const categoryCounts = allCategories.reduce((acc, category) => {
                acc[category] = (acc[category] || 0) + 1;
                return acc;
            }, {} as Record<ClothingFocus, number>);

            const duplicates = Object.entries(categoryCounts)
                .filter(([, count]) => count > 1)
                .map(([category]) => category as ClothingFocus);
            
            if (duplicates.length > 0) {
                setDuplicateCategories(duplicates);
                setShowDuplicateWarning(true);
            }
            
            setAnalysisResult(analysisData);

        } catch (err) {
             console.error(err);
             setError(err instanceof Error ? err.message : "Une erreur inconnue est survenue lors de l'analyse.");
        } finally {
            setIsAnalyzing(false);
        }
    }, [uploadedFiles]);

    const handleGeneration = useCallback(async (focus: ClothingFocus, promptText: string) => {
        if (uploadedFiles.length === 0) {
            setError("Veuillez télécharger au moins un article vestimentaire.");
            return;
        }
        if (!analysisResult) {
            setError("Veuillez d'abord analyser la tenue avant de générer une image.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setLoadingMessage(LOADING_MESSAGES[0]);

        try {
            const base64Images = uploadedFiles.map(f => f.base64);
            const imageMimeTypes = uploadedFiles.map(f => f.file.type);
            
            const result = await generateDressedModel(promptText, base64Images, imageMimeTypes, customization, analysisResult, focus);
            if (result.image) {
                setGeneratedImage(`data:image/png;base64,${result.image}`);
            } else {
                setError("L'IA n'a pas retourné d'image. Veuillez essayer d'affiner votre consigne ou les images téléchargées.");
            }
        } catch (err)
 {
            console.error(err);
            setError(err instanceof Error ? err.message : "Une erreur inconnue est survenue lors de la génération de l'image.");
        } finally {
            setIsLoading(false);
        }
    }, [uploadedFiles, customization, analysisResult]);
    
    const handleDownload = () => {
        if (!generatedImage) return;

        const itemType = "outfit"; // simplified for example
        const modelType = `professional-model`;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `Blaklader-${itemType}-${modelType}-${timestamp}.png`;
        
        const link = document.createElement('a');
        link.href = generatedImage;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen text-primary-text font-sans">
            <Header />
            <main className="px-4 sm:px-6 lg:px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                <div className="lg:col-span-4 space-y-6">
                     <h1 className="text-xl font-bold text-center text-primary-text uppercase tracking-wider">Cabine d'essayage virtuelle</h1>
                    <UploadPanel uploadedFiles={uploadedFiles} setUploadedFiles={handleFilesChange} disabled={isLoading || isAnalyzing} />
                    <ControlPanel 
                        customization={customization} 
                        setCustomization={setCustomization}
                        onGenerate={handleGeneration}
                        isLoading={isLoading}
                        hasFiles={uploadedFiles.length > 0}
                        onAnalyze={handleAnalyzeOutfit}
                        isAnalyzing={isAnalyzing}
                        analysisResult={analysisResult}
                    />
                </div>
                <div className="lg:col-span-8">
                    <DisplayPanel 
                        generatedImage={generatedImage} 
                        isLoading={isLoading} 
                        loadingMessage={loadingMessage}
                        error={error} 
                        onDownload={handleDownload}
                    />
                </div>
            </main>
            <WarningModal
                isOpen={showDuplicateWarning}
                onClose={() => setShowDuplicateWarning(false)}
                duplicates={duplicateCategories}
            />
        </div>
    );
};

export default App;
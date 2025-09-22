import React from 'react';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ImagePlaceholderIcon } from './icons/ImagePlaceholderIcon';

interface DisplayPanelProps {
    generatedImage: string | null;
    isLoading: boolean;
    loadingMessage: string;
    error: string | null;
    onDownload: () => void;
}

const DisplayPanel: React.FC<DisplayPanelProps> = ({ generatedImage, isLoading, loadingMessage, error, onDownload }) => {
    return (
        <div className="flex flex-col items-center h-full">
            <div className="w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4">
                <h2 className="text-lg font-semibold mb-4 text-center uppercase tracking-wider">Modèle généré</h2>
                <div className="flex-grow flex items-center justify-center bg-gray-100 rounded-lg aspect-square w-full mx-auto border-2 border-primary-action p-2">
                    {isLoading && (
                        <div className="text-center p-4">
                            <SpinnerIcon className="animate-spin mx-auto h-12 w-12 text-primary-action" />
                            <p className="mt-4 text-lg font-medium">Génération de votre image...</p>
                            <p className="text-sm text-gray-500 mt-2">{loadingMessage}</p>
                        </div>
                    )}
                    {error && !isLoading && (
                        <div className="text-center text-red-600 p-4">
                            <p className="font-bold">La génération a échoué</p>
                            <p className="text-sm mt-2">{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && generatedImage && (
                        <img src={generatedImage} alt="Modèle généré par IA portant des vêtements de travail Blåkläder" className="object-contain h-full w-full rounded-md" />
                    )}
                    {!isLoading && !error && !generatedImage && (
                        <div className="text-center text-gray-500 p-4">
                            <ImagePlaceholderIcon className="mx-auto h-16 w-16 text-gray-300" />
                            <p className="mt-4 font-medium">Votre image générée apparaîtra ici</p>
                            <p className="text-sm">Suivez les étapes à gauche pour commencer.</p>
                        </div>
                    )}
                </div>
            </div>
             {generatedImage && !isLoading && !error && (
                <div className="mt-6 text-center">
                    <button
                        onClick={onDownload}
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-lg text-white bg-primary-action hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-action transition-transform hover:scale-105"
                    >
                        <DownloadIcon className="-ml-1 mr-3 h-5 w-5" />
                        Télécharger l'image
                    </button>
                </div>
            )}
        </div>
    );
};

export default DisplayPanel;
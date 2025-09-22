import React, { useCallback, useState } from 'react';
import type { UploadedFile } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';

interface UploadPanelProps {
    uploadedFiles: UploadedFile[];
    setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
    disabled: boolean;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const UploadPanel: React.FC<UploadPanelProps> = ({ uploadedFiles, setUploadedFiles, disabled }) => {
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        setError(null);
        // FIX: Explicitly type `files` as `File[]` and safely handle null `event.target.files`.
        // This resolves multiple subsequent errors where properties on the `file` object were
        // inaccessible because TypeScript was incorrectly inferring it as type `unknown`.
        const files: File[] = event.target.files ? Array.from(event.target.files) : [];
        if (files.length === 0) return;

        const newFiles: UploadedFile[] = [];
        for (const file of files) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                setError(`Le fichier ${file.name} est trop volumineux (max 10Mo).`);
                continue;
            }
            if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                setError(`Le fichier ${file.name} a un type non pris en charge.`);
                continue;
            }
            const base64 = await fileToBase64(file);
            newFiles.push({
                file,
                previewUrl: URL.createObjectURL(file),
                base64,
            });
        }
        setUploadedFiles(prev => [...prev, ...newFiles]);
    }, [setUploadedFiles]);
    
    const removeFile = (index: number) => {
        setUploadedFiles(prev => {
            const newFiles = [...prev];
            URL.revokeObjectURL(newFiles[index].previewUrl);
            newFiles.splice(index, 1);
            return newFiles;
        });
    };

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-5">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-primary-action text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">1</div>
                <h2 className="text-lg font-semibold">Télécharger vos vêtements</h2>
            </div>

            <div className="border-2 border-dashed border-medium-gray rounded-lg p-6 text-center">
                <label htmlFor="file-upload" className={`cursor-pointer ${disabled ? 'opacity-50' : 'hover:bg-gray-50/50'}`}>
                    <UploadIcon className="mx-auto h-10 w-10 text-gray-500" />
                    <span className="mt-2 block text-sm font-medium text-primary-text">
                        Cliquez pour télécharger ou glissez-déposez
                    </span>
                    <span className="block text-xs text-gray-500">PNG, JPG, WEBP jusqu'à 10Mo</span>
                </label>
                <input id="file-upload" name="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" disabled={disabled}/>
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            
            {uploadedFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {uploadedFiles.map((uploadedFile, index) => (
                        <div key={index} className="relative group border rounded-md p-1 bg-white">
                            <img src={uploadedFile.previewUrl} alt={uploadedFile.file.name} className="h-20 w-20 object-contain mx-auto" />
                            <button
                                onClick={() => removeFile(index)}
                                className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 shadow-lg"
                                aria-label="Supprimer le fichier"
                                disabled={disabled}
                            >
                                <TrashIcon className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UploadPanel;
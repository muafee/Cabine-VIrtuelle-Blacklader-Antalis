import React from 'react';
import type { ClothingFocus } from '../types';
import { CATEGORY_LABELS } from '../constants';
import { WarningIcon } from './icons/WarningIcon';

interface WarningModalProps {
    isOpen: boolean;
    onClose: () => void;
    duplicates: ClothingFocus[];
}

const WarningModal: React.FC<WarningModalProps> = ({ isOpen, onClose, duplicates }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
        >
            <div className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-md w-full transform transition-all">
                <div className="flex items-center">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-amber-100 sm:mx-0 sm:h-10 sm:w-10">
                        <WarningIcon className="h-6 w-6 text-amber-500" aria-hidden="true" />
                    </div>
                    <div className="ml-4 text-left">
                        <h3 className="text-lg leading-6 font-bold text-primary-text" id="modal-title">
                            Avertissement de duplicata
                        </h3>
                    </div>
                </div>

                <div className="mt-4">
                    <p className="text-sm text-gray-600">
                        Attention, nous avons détecté plusieurs articles dans les catégories suivantes :
                    </p>
                    <ul className="list-disc list-inside mt-2 text-sm text-gray-800 font-medium">
                        {duplicates.map(category => (
                            <li key={category}>{CATEGORY_LABELS[category] || category}</li>
                        ))}
                    </ul>
                    <p className="text-sm text-gray-600 mt-3">
                        Pour un résultat optimal, nous recommandons de ne télécharger qu'un seul article par catégorie. Vous pouvez continuer, mais le résultat de la génération pourrait être inattendu.
                    </p>
                </div>
                <div className="mt-6 sm:mt-5 sm:flex sm:flex-row-reverse">
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-action text-base font-medium text-white hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-action sm:ml-3 sm:w-auto sm:text-sm"
                        onClick={onClose}
                    >
                        Compris
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WarningModal;

import React from 'react';
import type { ModelCustomization, ClothingFocus, AnalysisResultItem } from '../types';
import { ENVIRONMENTS, FOCUS_BUTTONS, FOCUS_ICONS } from '../constants';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { AnalysisIcon } from './icons/AnalysisIcon';
import { VestIcon } from './icons/VestIcon';
import { ShirtIcon } from './icons/ShirtIcon';
import { BootsIcon } from './icons/BootsIcon';
import { JacketIcon } from './icons/JacketIcon';
import { HelmetIcon } from './icons/HelmetIcon';
import { GlovesIcon } from './icons/GlovesIcon';

interface ControlPanelProps {
    customization: ModelCustomization;
    setCustomization: React.Dispatch<React.SetStateAction<ModelCustomization>>;
    onGenerate: (focus: ClothingFocus, prompt: string) => void;
    isLoading: boolean;
    hasFiles: boolean;
    onAnalyze: () => void;
    isAnalyzing: boolean;
    analysisResult: AnalysisResultItem[] | null;
}

const GENDERS = ['Non spécifié', 'Homme', 'Femme', 'Mannequin'] as const;
const POSES = ['Basique', 'Accroupi', 'En action'] as const;
const EXPRESSIONS = ['Neutre', 'Souriant', 'Concentré'] as const;

const StepPanel: React.FC<React.PropsWithChildren<{ number: number; title: string }>> = ({ number, title, children }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-5">
        <div className="flex items-center gap-3 mb-4">
            <div className="bg-primary-action text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">{number}</div>
            <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        {children}
    </div>
);

const iconMap: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
    vest: VestIcon,
    shirt: ShirtIcon,
    boots: BootsIcon,
    jacket: JacketIcon,
    helmet: HelmetIcon,
    gloves: GlovesIcon,
};

const ControlPanel: React.FC<ControlPanelProps> = ({ 
    customization, 
    setCustomization, 
    onGenerate, 
    isLoading, 
    hasFiles,
    onAnalyze,
    isAnalyzing,
    analysisResult 
}) => {
    const handleSelectChange = <K extends keyof ModelCustomization,>(key: K, value: ModelCustomization[K]) => {
        setCustomization(prev => {
            const newState = { ...prev, [key]: value };
            if (key === 'gender' && value === 'Mannequin') {
                newState.expression = 'Neutre';
            }
            return newState;
        });
    };

    const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setCustomization(prev => ({...prev, customPrompt: event.target.value}));
    };
    
    const allDisabled = isLoading || isAnalyzing;
    const detectedCategories = analysisResult ? new Set(analysisResult.map(item => item.category)) : null;
    if (detectedCategories) {
        detectedCategories.add('COMPLETE_OUTFIT');
    }

    return (
        <div className="space-y-6">
            <StepPanel number={2} title="Analyser la tenue">
                 <div className="text-center">
                    <AnalysisIcon className="h-16 w-16 mx-auto text-primary-action opacity-80" />
                    <p className="text-sm text-gray-600 my-3">
                        Cliquez pour analyser les articles téléchargés. Cela activera les options de génération les plus pertinentes.
                    </p>
                    <button
                        type="button"
                        onClick={onAnalyze}
                        disabled={allDisabled || !hasFiles}
                        className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-primary-text bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-text disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                    >
                        {isAnalyzing && <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5" />}
                        {isAnalyzing ? 'Analyse en cours...' : 'Analyser les articles'}
                    </button>
                    {analysisResult !== null && !isAnalyzing && (
                        <p className="text-xs text-green-700 mt-2">Analyse terminée. Prêt à générer.</p>
                    )}
                </div>
            </StepPanel>
            
            <StepPanel number={3} title="Personnaliser la scène">
                <div className="space-y-4 border-l-2 border-primary-action pl-4">
                    <SelectControl label="Environnement de travail" value={customization.environment} options={ENVIRONMENTS} onChange={(val) => handleSelectChange('environment', val as ModelCustomization['environment'])} disabled={allDisabled} />
                    <SelectControl label="Genre du modèle" value={customization.gender} options={GENDERS} onChange={(val) => handleSelectChange('gender', val as ModelCustomization['gender'])} disabled={allDisabled} />
                    <SelectControl label="Position du modèle" value={customization.pose} options={POSES} onChange={(val) => handleSelectChange('pose', val as ModelCustomization['pose'])} disabled={allDisabled} />
                    <SelectControl 
                        label="Expression du visage" 
                        value={customization.expression} 
                        options={EXPRESSIONS} 
                        onChange={(val) => handleSelectChange('expression', val as ModelCustomization['expression'])} 
                        disabled={allDisabled || customization.gender === 'Mannequin'} 
                    />
                    <div>
                        <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-700 mb-1">Instructions personnalisées (Optionnel)</label>
                        <textarea
                            id="custom-prompt"
                            rows={3}
                            className="block w-full text-sm border-gray-300 rounded-md focus:ring-primary-action focus:border-primary-action disabled:bg-gray-100"
                            placeholder="ex: modèle tenant un outil, gros plan sur les chaussures..."
                            value={customization.customPrompt}
                            onChange={handleTextChange}
                            disabled={allDisabled}
                        />
                    </div>
                </div>
            </StepPanel>

            <StepPanel number={4} title="Générer l'image">
                 <div className="space-y-4">
                    {FOCUS_BUTTONS.map(({label, focus, prompt}) => (
                        <button
                            key={focus}
                            type="button"
                            onClick={() => onGenerate(focus, prompt)}
                            disabled={allDisabled || !analysisResult}
                            className="w-full inline-flex justify-center items-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-action hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-action disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isLoading && focus === 'COMPLETE_OUTFIT' ? 'Génération...' : label}
                        </button>
                    ))}

                    <p className="text-center text-sm text-gray-600 pt-2">
                        Ou créer des mises en avant des produits téléchargés :
                    </p>

                    <div className="grid grid-cols-3 gap-3 text-center">
                        {FOCUS_ICONS.map(({ focus, prompt, icon }) => {
                            const isButtonDisabled = allDisabled || !analysisResult || !detectedCategories?.has(focus);
                            const IconComponent = iconMap[icon];
                            return (
                                <button
                                    key={`${focus}-${icon}`}
                                    type="button"
                                    onClick={() => onGenerate(focus, prompt)}
                                    disabled={isButtonDisabled}
                                    className="p-2 border border-gray-200 rounded-lg flex flex-col items-center justify-center space-y-1 hover:bg-gray-100 disabled:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    aria-label={`Mise en avant : ${icon}`}
                                >
                                    <IconComponent className="h-10 w-10 text-primary-action" />
                                </button>
                            );
                        })}
                    </div>
                 </div>
                 {!hasFiles && <p className="text-xs text-red-600 mt-2 text-center">Veuillez télécharger des vêtements pour commencer.</p>}
                 {hasFiles && analysisResult === null && !isAnalyzing && (
                    <p className="text-xs text-amber-600 mt-2 text-center">Veuillez cliquer sur "Analyser les articles" ci-dessus pour activer la génération.</p>
                 )}
            </StepPanel>
        </div>
    );
};

interface SelectControlProps {
    label: string;
    value: string;
    options: readonly string[];
    onChange: (value: string) => void;
    disabled: boolean;
}

const SelectControl: React.FC<SelectControlProps> = ({ label, value, options, onChange, disabled }) => (
    <div className="grid grid-cols-2 items-center">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="block w-full pl-3 pr-8 py-2 text-sm border-gray-300 focus:outline-none focus:ring-primary-action focus:border-primary-action rounded-md disabled:bg-gray-100"
        >
            {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
    </div>
);

export default ControlPanel;
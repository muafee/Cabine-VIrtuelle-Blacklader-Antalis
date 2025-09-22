import React from 'react';
import { AntalisLogo } from './icons/AntalisLogo';
import { BlakladerLogo } from './icons/BlakladerLogo';

const Header: React.FC = () => {
    return (
        <header className="py-6">
            <div className="max-w-screen-xl mx-auto flex items-center justify-center gap-6 sm:gap-8 px-4">
                <AntalisLogo className="h-9 sm:h-10 text-primary-text" />
                <div className="h-10 w-px bg-gray-400"></div>
                <BlakladerLogo className="h-10 sm:h-12" />
            </div>
        </header>
    );
};

export default Header;
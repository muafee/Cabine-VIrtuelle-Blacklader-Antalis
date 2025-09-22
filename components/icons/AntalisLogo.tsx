import React from 'react';

export const AntalisLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 170 40" xmlns="http://www.w3.org/2000/svg" {...props}>
        <text
            x="0"
            y="28"
            fontFamily="Arial, sans-serif"
            fontSize="30"
            fontWeight="bold"
            fill="currentColor"
        >
            antalis
        </text>
        <circle cx="148" cy="12" r="10" fill="#e5007e" />
        <text
            x="143"
            y="16"
            fontFamily="Arial, sans-serif"
            fontSize="8"
            fontWeight="bold"
            fill="white"
        >
            TM
        </text>
    </svg>
);
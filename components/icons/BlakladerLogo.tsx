import React from 'react';

export const BlakladerLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 250 60" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M0 0 H250 V35 H0 Z" fill="#E20031" />
        <path d="M0 35 H250 V60 H0 Z" fill="#003882" />
        <text 
            x="125" 
            y="27" 
            fontFamily="Impact, sans-serif" 
            fontSize="26" 
            fill="#FFD100" 
            textAnchor="middle" 
            letterSpacing="1"
        >
            BLÅKLÄDER
        </text>
        <text 
            x="125" 
            y="52" 
            fontFamily="Impact, sans-serif" 
            fontSize="20" 
            fill="white" 
            textAnchor="middle" 
            letterSpacing="2"
        >
            WORKWEAR
        </text>
    </svg>
);
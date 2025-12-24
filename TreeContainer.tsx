import React from 'react';
import { Group } from 'three';
import Foliage from './Foliage';
import OrnamentGroup from './Ornaments';
import Lights from './Lights';
import Star from './Star';
import { TreeProps } from '../types';

const TreeContainer: React.FC<TreeProps> = ({ mode }) => {
    // Luxury Color Palette
    const gold = '#D4AF37';
    const silver = '#C0C0C0';
    const deepRed = '#8B0000';
    const royalBlue = '#002366';

    return (
        <group position={[0, -2, 0]}>
            {/* The Needles - Reduced count and mixed colors handled in Foliage shader */}
            <Foliage mode={mode} count={7000} />
            
            {/* The Lights */}
            <Lights mode={mode} count={1500} />

            {/* Heavy Ornaments (Gifts) */}
            <OrnamentGroup 
                mode={mode} 
                count={50} 
                type="gift" 
                colors={[gold, deepRed]} 
                scale={0.5} 
                weight={1.0} // Heaviest, moves last
            />

            {/* Medium Ornaments (Big Balls) */}
            <OrnamentGroup 
                mode={mode} 
                count={150} 
                type="ball" 
                colors={[gold, gold, silver]} // Mostly gold
                scale={0.3} 
                weight={0.6} 
            />
            
            {/* Light Ornaments (Small Balls) */}
            <OrnamentGroup 
                mode={mode} 
                count={300} 
                type="ball" 
                colors={[deepRed, royalBlue, silver]} 
                scale={0.15} 
                weight={0.3} 
            />

            {/* The Golden Hexagonal Star Topper */}
            <Star mode={mode} />
        </group>
    );
};

export default TreeContainer;
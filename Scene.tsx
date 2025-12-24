import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import TreeContainer from './TreeContainer';
import { TreeProps } from '../types';

const Scene: React.FC<TreeProps> = ({ mode }) => {
  return (
    <Canvas 
      dpr={[1, 2]} 
      gl={{ antialias: false, toneMappingExposure: 1.5 }}
      shadows
    >
      <PerspectiveCamera makeDefault position={[0, 2, 18]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 2}
        minDistance={8}
        maxDistance={25}
        autoRotate={mode === 'FORMED'}
        autoRotateSpeed={0.5}
      />

      {/* Environment & Lighting */}
      <color attach="background" args={['#000500']} />
      <fog attach="fog" args={['#000500', 10, 40]} />
      
      {/* Luxury Studio Lighting */}
      <ambientLight intensity={0.2} color="#001100" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={200} 
        color="#D4AF37" // Golden spotlight
        castShadow 
      />
      <spotLight 
        position={[-10, 10, -10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={100} 
        color="#ffffff" 
      />
      
      {/* Background Ambience */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <TreeContainer mode={mode} />

      {/* Post Processing for the "Cinematic Glow" */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
      
      {/* High-Gloss Reflections */}
      <Environment preset="city" />
    </Canvas>
  );
};

export default Scene;
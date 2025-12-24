import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';
import { generatePositions } from '../utils/math';

// Custom Shader for high-performance particle interpolation
const foliageVertexShader = `
  uniform float uProgress;
  uniform float uTime;
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aRandom;
  
  varying vec3 vColor;

  // Gold color: vec3(0.83, 0.68, 0.21)
  // Emerald Green: vec3(0.0, 0.26, 0.15)
  // White/Snow: vec3(0.95, 0.98, 1.0)
  
  void main() {
    // Interpolate position
    vec3 newPos = mix(aChaosPos, aTargetPos, uProgress);
    
    // Add a little wind sway when formed
    if (uProgress > 0.8) {
        newPos.x += sin(uTime * 2.0 + newPos.y) * 0.1 * uProgress;
        newPos.z += cos(uTime * 1.5 + newPos.y) * 0.1 * uProgress;
    }

    vec4 mvPosition = modelViewMatrix * vec4(newPos, 1.0);
    
    // Size attenuation
    gl_PointSize = (6.0 * aRandom + 2.0) * (20.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;

    // Mix color based on random factor
    // > 0.75 becomes white (snow effect), rest is green gradient
    if (aRandom > 0.75) {
        vColor = vec3(0.95, 0.98, 1.0); // White
    } else {
        vec3 emerald = vec3(0.0, 0.4, 0.2);
        vec3 darkGreen = vec3(0.0, 0.2, 0.1);
        // Normalize random value for the green range
        float greenRandom = aRandom / 0.75;
        vColor = mix(darkGreen, emerald, greenRandom);
    }
    
    // Sparkle effect
    float sparkle = sin(uTime * 5.0 + aRandom * 100.0);
    if (sparkle > 0.95) vColor += 0.3; 
  }
`;

const foliageFragmentShader = `
  varying vec3 vColor;
  
  void main() {
    // Round particles
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Soft edge
    float glow = 1.0 - (r * 2.0);
    glow = pow(glow, 1.5);
    
    gl_FragColor = vec4(vColor, 1.0);
  }
`;

interface FoliageProps {
  mode: TreeMode;
  count?: number;
}

const Foliage: React.FC<FoliageProps> = ({ mode, count = 15000 }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Target lerp value
  const progress = useRef(0);

  const { positions, chaosPositions, randoms } = useMemo(() => {
    const { chaosData, targetData } = generatePositions(count, 15, 12, 5);
    const randoms = new Float32Array(count);
    for (let i = 0; i < count; i++) randoms[i] = Math.random();
    
    return {
      positions: targetData, // Initial buffer (will be overridden by shader but needed for bounding box)
      chaosPositions: chaosData,
      randoms
    };
  }, [count]);

  useFrame((state, delta) => {
    if (materialRef.current) {
      const targetProgress = mode === TreeMode.FORMED ? 1.0 : 0.0;
      // Smooth easing
      progress.current = THREE.MathUtils.lerp(progress.current, targetProgress, delta * 1.5);
      
      materialRef.current.uniforms.uProgress.value = progress.current;
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={chaosPositions.length / 3}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={{
          uProgress: { value: 0 },
          uTime: { value: 0 }
        }}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        transparent
      />
    </points>
  );
};

export default Foliage;
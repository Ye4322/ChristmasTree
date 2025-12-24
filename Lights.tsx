import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';
import { generatePositions } from '../utils/math';

const lightVertexShader = `
  uniform float uProgress;
  uniform float uTime;
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aBlinkOffset;
  
  varying float vAlpha;

  void main() {
    vec3 newPos = mix(aChaosPos, aTargetPos, uProgress);
    
    // Tight spiral effect for lights when forming
    if (uProgress > 0.5) {
       float angle = newPos.y * 2.0 + uTime * 0.5;
       // Subtle orbiting
       // newPos.x += cos(angle) * 0.1;
       // newPos.z += sin(angle) * 0.1;
    }

    vec4 mvPosition = modelViewMatrix * vec4(newPos, 1.0);
    gl_PointSize = (8.0) * (20.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;

    // Blinking logic
    float blink = sin(uTime * 3.0 + aBlinkOffset * 10.0);
    vAlpha = smoothstep(0.2, 0.8, blink);
  }
`;

const lightFragmentShader = `
  varying float vAlpha;
  
  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Warm light color
    vec3 warmLight = vec3(1.0, 0.95, 0.7);
    
    // Strong core
    float core = 1.0 - smoothstep(0.0, 0.1, r);
    // Glow
    float glow = 1.0 - smoothstep(0.0, 0.5, r);
    
    gl_FragColor = vec4(warmLight, (glow * 0.8 + core) * vAlpha);
  }
`;

interface LightsProps {
    mode: TreeMode;
    count?: number;
}

const Lights: React.FC<LightsProps> = ({ mode, count = 2000 }) => {
    const materialRef = useRef<THREE.ShaderMaterial>(null);
    const progress = useRef(0);

    const { positions, chaosPositions, blinkOffsets } = useMemo(() => {
        // Lights are slightly tighter to the tree body
        const { chaosData, targetData } = generatePositions(count, 18, 11.5, 4.8);
        const blinkOffsets = new Float32Array(count);
        for(let i=0; i<count; i++) blinkOffsets[i] = Math.random();

        return {
            positions: targetData,
            chaosPositions: chaosData,
            blinkOffsets
        };
    }, [count]);

    useFrame((state, delta) => {
        if (materialRef.current) {
            const targetProgress = mode === TreeMode.FORMED ? 1.0 : 0.0;
            // Lights move fastest (light weight)
            progress.current = THREE.MathUtils.lerp(progress.current, targetProgress, delta * 2.5);
            
            materialRef.current.uniforms.uProgress.value = progress.current;
            materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
        }
    });

    return (
        <points>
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
                    attach="attributes-aBlinkOffset"
                    count={blinkOffsets.length}
                    array={blinkOffsets}
                    itemSize={1}
                />
            </bufferGeometry>
            <shaderMaterial
                ref={materialRef}
                vertexShader={lightVertexShader}
                fragmentShader={lightFragmentShader}
                uniforms={{
                    uProgress: { value: 0 },
                    uTime: { value: 0 }
                }}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
};

export default Lights;
import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';
import { generatePositions } from '../utils/math';

interface OrnamentGroupProps {
  mode: TreeMode;
  count: number;
  type: 'ball' | 'gift';
  colors: string[];
  scale: number;
  weight: number; // 0 (light) to 1 (heavy), affects lerp speed
}

const tempObject = new THREE.Object3D();
const tempPos = new THREE.Vector3();
const tempTarget = new THREE.Vector3();
const tempChaos = new THREE.Vector3();

const OrnamentGroup: React.FC<OrnamentGroupProps> = ({ mode, count, type, colors, scale, weight }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Store simulation state in a ref to avoid re-renders
  const stateRef = useRef<{
    currentPositions: Float32Array;
    chaosPositions: Float32Array;
    targetPositions: Float32Array;
    rotations: Float32Array; // Random initial rotations
    scales: Float32Array;
  } | null>(null);

  useLayoutEffect(() => {
    // Initialize Data
    const { chaosData, targetData } = generatePositions(count, 20, 11, 4.5);
    const currentPositions = new Float32Array(chaosData); // Start at chaos
    const rotations = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    const colorArray = new Float32Array(count * 3);
    const _color = new THREE.Color();

    for (let i = 0; i < count; i++) {
        // Random rotations
        rotations[i*3] = Math.random() * Math.PI;
        rotations[i*3+1] = Math.random() * Math.PI;
        rotations[i*3+2] = Math.random() * Math.PI;
        
        // Varying scales
        scales[i] = scale * (0.8 + Math.random() * 0.4);

        // Assign colors randomly
        _color.set(colors[Math.floor(Math.random() * colors.length)]);
        colorArray[i*3] = _color.r;
        colorArray[i*3+1] = _color.g;
        colorArray[i*3+2] = _color.b;
    }

    stateRef.current = {
        currentPositions,
        chaosPositions: chaosData,
        targetPositions: targetData,
        rotations,
        scales
    };

    if (meshRef.current) {
        meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(colorArray, 3);
    }
  }, [count, scale]);


  useFrame((_, delta) => {
    if (!meshRef.current || !stateRef.current) return;

    const { currentPositions, chaosPositions, targetPositions, rotations, scales } = stateRef.current;
    
    // Heavier objects move slower. 
    // Weight 1 = very slow (0.5 speed), Weight 0 = fast (3.0 speed)
    const lerpSpeed = THREE.MathUtils.lerp(3.0, 0.5, weight) * delta;
    
    // We also want a global progress to know if we are generally chaos or formed
    const isForming = mode === TreeMode.FORMED;

    for (let i = 0; i < count; i++) {
        // Read current
        tempPos.set(currentPositions[i*3], currentPositions[i*3+1], currentPositions[i*3+2]);
        
        // Determine target based on mode
        if (isForming) {
            tempTarget.set(targetPositions[i*3], targetPositions[i*3+1], targetPositions[i*3+2]);
        } else {
            tempTarget.set(chaosPositions[i*3], chaosPositions[i*3+1], chaosPositions[i*3+2]);
        }

        // Interpolate
        tempPos.lerp(tempTarget, lerpSpeed);

        // Save back to current
        currentPositions[i*3] = tempPos.x;
        currentPositions[i*3+1] = tempPos.y;
        currentPositions[i*3+2] = tempPos.z;

        // Update Matrix
        tempObject.position.copy(tempPos);
        tempObject.rotation.set(rotations[i*3], rotations[i*3+1], rotations[i*3+2]);
        
        // Spin slightly if chaos
        if (!isForming) {
             rotations[i*3] += delta * 0.2;
             rotations[i*3+1] += delta * 0.1;
        }

        tempObject.scale.setScalar(scales[i]);
        tempObject.updateMatrix();
        meshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const geometry = useMemo(() => {
     return type === 'ball' ? new THREE.SphereGeometry(1, 16, 16) : new THREE.BoxGeometry(1, 1, 1);
  }, [type]);

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} castShadow receiveShadow>
        <meshStandardMaterial 
            roughness={0.15} 
            metalness={0.9} 
            envMapIntensity={1.5}
        />
    </instancedMesh>
  );
};

export default OrnamentGroup;
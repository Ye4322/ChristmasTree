import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';
import { getRandomSpherePoint } from '../utils/math';

interface StarProps {
  mode: TreeMode;
}

const Star: React.FC<StarProps> = ({ mode }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Random chaos position for the star
  const chaosPos = useMemo(() => getRandomSpherePoint(15), []);
  // Target position: Top of the tree (approx y=6.2 based on tree height logic in other components)
  const targetPos = new THREE.Vector3(0, 6.2, 0);
  
  // Create 6-pointed star shape
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 6;
    const outerRadius = 0.8;
    const innerRadius = 0.4;
    
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points - Math.PI / 2; // Start pointing up
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    
    const extrudeSettings = {
      steps: 1,
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3
    };
    
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center(); // Ensure pivot is in center
    return geom;
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const isFormed = mode === TreeMode.FORMED;
    const target = isFormed ? targetPos : chaosPos;
    
    // Move interpolation
    meshRef.current.position.lerp(target, delta * 2.0);
    
    // Rotation logic
    if (isFormed) {
      // Gentle majestic spin when formed
      meshRef.current.rotation.y += delta * 0.8;
      // Subtle float/bobbing
      meshRef.current.position.y = targetPos.y + Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
      // Reset chaos rotation
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, 0, delta);
      meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, delta);
    } else {
      // Chaotic tumble
      meshRef.current.rotation.x += delta;
      meshRef.current.rotation.y += delta;
      meshRef.current.rotation.z += delta;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial 
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={0.6}
          metalness={1.0}
          roughness={0.1}
          envMapIntensity={2.0}
      />
      {/* Light emitted by the star */}
      <pointLight color="#FFD700" intensity={10} distance={8} decay={2} />
    </mesh>
  );
};

export default Star;
import * as THREE from 'three';

// Generate a random point inside a sphere
export const getRandomSpherePoint = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
};

// Generate a point on a cone surface (the tree)
export const getTreePoint = (height: number, baseRadius: number): THREE.Vector3 => {
  // Height varies from 0 (bottom) to height (top)
  const y = Math.random() * height;
  
  // Radius at this height (linear interpolation)
  const r = baseRadius * (1 - y / height);
  
  // Random angle, but lets spiral it a bit for better distribution if needed, 
  // or just random uniform for volume
  const theta = Math.random() * Math.PI * 2;
  
  // We want volume, not just surface, so randomize radius slightly
  const radiusJitter = r * Math.sqrt(Math.random()); 
  
  const x = radiusJitter * Math.cos(theta);
  const z = radiusJitter * Math.sin(theta);
  
  // Center the tree vertically roughly
  return new THREE.Vector3(x, y - height / 2, z);
};

export const generatePositions = (count: number, sphereRadius: number, treeHeight: number, treeRadius: number) => {
  const chaosData = new Float32Array(count * 3);
  const targetData = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const chaos = getRandomSpherePoint(sphereRadius);
    const target = getTreePoint(treeHeight, treeRadius);

    chaosData[i * 3] = chaos.x;
    chaosData[i * 3 + 1] = chaos.y;
    chaosData[i * 3 + 2] = chaos.z;

    targetData[i * 3] = target.x;
    targetData[i * 3 + 1] = target.y;
    targetData[i * 3 + 2] = target.z;
  }

  return { chaosData, targetData };
};
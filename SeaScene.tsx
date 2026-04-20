import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const SeaScene = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const positionAttribute = meshRef.current.geometry.getAttribute('position');
      
      for (let i = 0; i < positionAttribute.count; i++) {
        const x = positionAttribute.getX(i);
        const y = positionAttribute.getY(i);
        
        // Dynamic wave animation
        const wave1 = Math.sin(x * 0.5 + time) * 0.5;
        const wave2 = Math.cos(y * 0.3 + time * 0.5) * 0.3;
        
        positionAttribute.setZ(i, wave1 + wave2);
      }
      
      positionAttribute.needsUpdate = true;
      meshRef.current.rotation.z = Math.sin(time * 0.1) * 0.05;
    }
  });

  return (
    <group rotation={[-Math.PI / 2.5, 0, 0]} position={[0, -2, 0]}>
      <mesh ref={meshRef} receiveShadow>
        <planeGeometry args={[100, 100, 64, 64]} />
        <meshStandardMaterial 
          color="#006994" 
          roughness={0.1} 
          metalness={0.2}
          flatShading={false}
          wireframe={false}
        />
      </mesh>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 10]} intensity={1.2} castShadow />
      <fog attach="fog" args={['#006994', 10, 50]} />
    </group>
  );
};

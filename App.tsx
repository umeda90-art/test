
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Environment } from './components/World/Environment';
import { Player } from './components/World/Player';
import { LevelManager } from './components/World/LevelManager';
import { Effects } from './components/World/Effects';
import { HUD } from './components/UI/HUD';
import { useStore } from './store';

const CameraController = () => {
  const { camera } = useThree();
  
  useFrame((state, delta) => {
    // 2인용이므로 더 뒤에서 넓게 봄
    const targetPos = new THREE.Vector3(0, 7, 12);
    camera.position.lerp(targetPos, delta * 2.0);
    camera.lookAt(0, 0, -20); 
  });
  
  return null;
};

function Scene() {
  return (
    <>
        <Environment />
        <group>
            <Player id={1} />
            <Player id={2} />
            <LevelManager />
        </group>
        <Effects />
    </>
  );
}

function App() {
  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      <HUD />
      <Canvas
        shadows
        dpr={[1, 1.5]} 
        gl={{ antialias: false, stencil: false, depth: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 7, 12], fov: 65 }}
      >
        <CameraController />
        <Suspense fallback={null}>
            <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default App;

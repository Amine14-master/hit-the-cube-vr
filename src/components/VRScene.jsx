import { Canvas } from '@react-three/fiber'
import { XR, Controllers, Hands } from '@react-three/xr'
import { Physics } from '@react-three/cannon'
import { Suspense, useState, useEffect } from 'react'
import { Target, PowerUp } from './GameTargets'
import Environment from './Environment'
import Particles from './Particles'
import Cube from './Cube'

/**
 * Enhanced VR scene component for Meta Quest
 * Sets up the canvas, VR context, physics world, and renders all game objects
 */
function VRScene({ onScoreIncrease, onPowerUpCollect, level, activePowerUp }) {
  const [targets, setTargets] = useState([])
  const [powerUps, setPowerUps] = useState([])

  // Initialize targets based on level
  useEffect(() => {
    const targetCount = Math.min(3 + Math.floor(level / 2), 8)
    const newTargets = []
    
    for (let i = 0; i < targetCount; i++) {
      const types = ['cube', 'sphere', 'diamond', 'star']
      const type = types[Math.floor(Math.random() * Math.min(types.length, Math.ceil(level / 2)))]
      
      newTargets.push({
        id: `target-${i}`,
        type: type,
        position: [
          (Math.random() - 0.5) * 8,
          Math.random() * 2 + 2,
          (Math.random() - 0.5) * 8 - 2
        ]
      })
    }
    
    setTargets(newTargets)
  }, [level])

  // Spawn power-ups randomly
  useEffect(() => {
    const spawnPowerUp = () => {
      const types = ['multiball', 'slowmo', 'bonus']
      const type = types[Math.floor(Math.random() * types.length)]
      
      const newPowerUp = {
        id: `powerup-${Date.now()}`,
        type: type,
        position: [
          (Math.random() - 0.5) * 6,
          Math.random() * 2 + 1.5,
          (Math.random() - 0.5) * 6 - 2
        ]
      }
      
      setPowerUps(prev => [...prev, newPowerUp])
      
      // Remove power-up after 15 seconds if not collected
      setTimeout(() => {
        setPowerUps(prev => prev.filter(p => p.id !== newPowerUp.id))
      }, 15000)
    }

    // Spawn power-up every 10-20 seconds
    const interval = setInterval(spawnPowerUp, 10000 + Math.random() * 10000)
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="vr-scene">
      <Canvas camera={{ position: [0, 2, 5], fov: 75 }}>
        {/* VR setup - enables WebXR and controller tracking */}
        <XR>
          {/* Enhanced physics world */}
          <Physics gravity={[0, -9.81, 0]}>
            <Suspense fallback={null}>
              {/* Enhanced lighting setup */}
              <ambientLight intensity={0.3} />
              <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
              <pointLight position={[-5, 5, -5]} color="#4ecdc4" intensity={0.5} />
              <pointLight position={[5, 5, 5]} color="#ff6b6b" intensity={0.5} />
              <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={0.5} castShadow />
              
              {/* Environment and atmosphere */}
              <Environment />
              
              {/* Particle effects */}
              <Particles count={150} color="#4ecdc4" />
              <Particles count={100} color="#ff6b6b" />
              
              {/* Game targets */}
              {targets.map(target => (
                <Target
                  key={target.id}
                  id={target.id}
                  type={target.type}
                  position={target.position}
                  onHit={onScoreIncrease}
                />
              ))}
              
              {/* Power-ups */}
              {powerUps.map(powerUp => (
                <PowerUp
                  key={powerUp.id}
                  id={powerUp.id}
                  type={powerUp.type}
                  position={powerUp.position}
                  onCollect={onPowerUpCollect}
                />
              ))}
              
              {/* Original cube for nostalgia */}
              <Cube onScoreIncrease={onScoreIncrease} />
            </Suspense>
          </Physics>
          
          {/* Enhanced VR interaction */}
          <Controllers />
          <Hands 
            modelUrl="https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-pro/left.glb"
            modelLeftUrl="https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-pro/left.glb"
            modelRightUrl="https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-pro/right.glb"
          />
        </XR>
      </Canvas>
    </div>
  )
}

export default VRScene

import { useRef, useState, useEffect } from 'react'
import { useBox } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Interactive cube component with physics and VR controller interaction
 * Handles collision detection, random positioning, and visual feedback
 */
function Cube({ onScoreIncrease }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [isHit, setIsHit] = useState(false)
  const [position, setPosition] = useState([0, 2, -3])
  
  // Physics body for the cube
  const [ref, api] = useBox(() => ({
    mass: 1,
    position: position,
    args: [0.5, 0.5, 0.5], // Cube dimensions
  }))

  // Generate random position within defined 3D area
  const getRandomPosition = () => {
    const x = (Math.random() - 0.5) * 6 // -3 to 3
    const y = Math.random() * 2 + 1 // 1 to 3
    const z = (Math.random() - 0.5) * 6 - 2 // -5 to -1
    return [x, y, z]
  }

  // Smooth movement state
  const [targetPosition, setTargetPosition] = useState(position)
  const [isMoving, setIsMoving] = useState(false)
  const movementSpeed = useRef(0.08)

  // Move cube to new random position with smooth animation
  const moveToRandomPosition = () => {
    const newPosition = getRandomPosition()
    setTargetPosition(newPosition)
    setIsMoving(true)
    
    // Add physics impulse for dynamic movement
    const impulse = [
      (newPosition[0] - position[0]) * 0.15,
      3 + Math.random() * 3, // Upward bounce
      (newPosition[2] - position[2]) * 0.15
    ]
    api.applyImpulse(impulse, [0, 0, 0])
    
    // Add spin on hit
    api.angularVelocity.set(
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8
    )
    
    // Smooth position transition
    const smoothMove = setInterval(() => {
      setPosition(prev => {
        const dx = targetPosition[0] - prev[0]
        const dy = targetPosition[1] - prev[1]
        const dz = targetPosition[2] - prev[2]
        
        if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(dz) < 0.1) {
          clearInterval(smoothMove)
          setIsMoving(false)
          return targetPosition
        }
        
        return [
          prev[0] + dx * movementSpeed.current,
          prev[1] + dy * movementSpeed.current,
          prev[2] + dz * movementSpeed.current
        ]
      })
    }, 16) // 60 FPS
  }

  // Enhanced fluid animation loop
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      
      // Complex floating animation with multiple sine waves
      const floatX = Math.sin(time * 2 + position[0]) * 0.2
      const floatY = Math.sin(time * 3 + Math.PI / 3) * 0.25
      const floatZ = Math.cos(time * 1.5 + position[2]) * 0.15
      
      // Apply floating only if not moving
      if (!isMoving) {
        meshRef.current.position.x = position[0] + floatX
        meshRef.current.position.y = position[1] + floatY
        meshRef.current.position.z = position[2] + floatZ
      }
      
      // Smooth multi-axis rotation
      meshRef.current.rotation.x += 0.015
      meshRef.current.rotation.y += 0.02
      meshRef.current.rotation.z += 0.008

      // Smooth scale transitions with easing
      const targetScale = hovered ? 1.3 : (isHit ? 1.8 : 1.0)
      const currentScale = meshRef.current.scale.x
      const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.12)
      meshRef.current.scale.set(newScale, newScale, newScale)

      // Enhanced glow effect with pulsing
      if (meshRef.current.material) {
        const baseColor = hovered ? 0x4444ff : 0x000000
        const pulseIntensity = hovered ? 
          0.6 + Math.sin(time * 12) * 0.4 : 
          (isHit ? 0.9 : 0.1)
        meshRef.current.material.emissive = new THREE.Color(baseColor)
        meshRef.current.material.emissiveIntensity = pulseIntensity
        
        // Dynamic color shift when hit
        if (isHit) {
          const hue = (time * 3) % 1
          meshRef.current.material.color.setHSL(hue, 0.7, 0.6)
        } else {
          meshRef.current.material.color.setHex(hovered ? 0x4ecdc4 : 0x95e1d3)
        }
      }
    }
  })

  // Handle click/touch for desktop and mobile interaction
  const handleClick = () => {
    if (!isHit) {
      setIsHit(true)
      onScoreIncrease(5, 'cube') // Cube gives 5 points
      moveToRandomPosition()
      setTimeout(() => setIsHit(false), 500)
    }
  }

  return (
    <mesh
      ref={ref}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial 
        color={isHit ? '#ff6b6b' : (hovered ? '#4ecdc4' : '#95e1d3')}
        metalness={0.3}
        roughness={0.4}
      />
    </mesh>
  )
}

export default Cube

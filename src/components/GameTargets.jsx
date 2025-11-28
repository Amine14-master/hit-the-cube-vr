import { useRef, useState, useEffect } from 'react'
import { useBox, useSphere } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Different target types for enhanced gameplay
 * Each target has different point values, colors, and behaviors
 */
function Target({ type, position, onHit, id }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [isHit, setIsHit] = useState(false)
  const [currentPosition, setCurrentPosition] = useState(position)

  // Target configurations
  const targetConfigs = {
    cube: {
      geometry: 'box',
      args: [0.5, 0.5, 0.5],
      color: '#4ecdc4',
      emissiveColor: '#2a7f7e',
      points: 10,
      mass: 1,
      floatSpeed: 0.01
    },
    sphere: {
      geometry: 'sphere',
      args: [0.3, 16, 16],
      color: '#ff6b6b',
      emissiveColor: '#cc3333',
      points: 25,
      mass: 0.5,
      floatSpeed: 0.02
    },
    diamond: {
      geometry: 'octahedron',
      args: [0.4, 0],
      color: '#95e1d3',
      emissiveColor: '#5aa394',
      points: 50,
      mass: 0.3,
      floatSpeed: 0.03
    },
    star: {
      geometry: 'tetrahedron',
      args: [0.6, 0],
      color: '#f38181',
      emissiveColor: '#cc3333',
      points: 100,
      mass: 0.2,
      floatSpeed: 0.04
    }
  }

  const config = targetConfigs[type]

  // Physics body
  const [ref, api] = useBox(() => ({
    mass: config.mass,
    position: currentPosition,
    args: config.args,
  }))

  // Generate new random position
  const getRandomPosition = () => {
    const x = (Math.random() - 0.5) * 8
    const y = Math.random() * 3 + 1.5
    const z = (Math.random() - 0.5) * 8 - 2
    return [x, y, z]
  }

  // Smooth movement animation
  const [targetPosition, setTargetPosition] = useState(currentPosition)
  const [isMoving, setIsMoving] = useState(false)
  const movementSpeed = useRef(0.05)

  // Move to new position with smooth animation
  const moveToRandomPosition = () => {
    const newPosition = getRandomPosition()
    setTargetPosition(newPosition)
    setIsMoving(true)
    
    // Add physics impulse for more dynamic movement
    const impulse = [
      (newPosition[0] - currentPosition[0]) * 0.1,
      2 + Math.random() * 2, // Add upward bounce
      (newPosition[2] - currentPosition[2]) * 0.1
    ]
    api.applyImpulse(impulse, [0, 0, 0])
    
    // Smooth position update
    const smoothMove = setInterval(() => {
      setCurrentPosition(prev => {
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

  // Handle hit with enhanced effects
  const handleHit = () => {
    if (!isHit) {
      setIsHit(true)
      onHit(config.points, type)
      
      // Add explosion effect
      const explosionForce = 5 + Math.random() * 5
      const randomDirection = [
        (Math.random() - 0.5) * explosionForce,
        Math.random() * explosionForce + 2,
        (Math.random() - 0.5) * explosionForce
      ]
      api.applyImpulse(randomDirection, [0, 0, 0])
      
      // Add spin
      api.angularVelocity.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      )
      
      moveToRandomPosition()
      setTimeout(() => setIsHit(false), 500)
    }
  }

  // Enhanced fluid animation
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      
      // Enhanced floating animation with multiple sine waves
      const floatX = Math.sin(time * config.floatSpeed * 2) * 0.15
      const floatY = Math.sin(time * config.floatSpeed * 3 + Math.PI / 2) * 0.2
      const floatZ = Math.cos(time * config.floatSpeed * 1.5) * 0.1
      
      // Apply floating only if not moving
      if (!isMoving) {
        meshRef.current.position.x = currentPosition[0] + floatX
        meshRef.current.position.y = currentPosition[1] + floatY
        meshRef.current.position.z = currentPosition[2] + floatZ
      }
      
      // Smooth rotation with different speeds
      meshRef.current.rotation.x += config.floatSpeed * 0.8
      meshRef.current.rotation.y += config.floatSpeed * 1.2
      meshRef.current.rotation.z += config.floatSpeed * 0.6

      // Smooth scale transitions
      const targetScale = hovered ? 1.4 : (isHit ? 2.0 : 1.0)
      const currentScale = meshRef.current.scale.x
      const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1)
      meshRef.current.scale.set(newScale, newScale, newScale)

      // Enhanced glow effect with pulsing
      if (meshRef.current.material) {
        const glowIntensity = hovered ? 
          0.5 + Math.sin(time * 10) * 0.3 : 
          (isHit ? 0.8 : 0.1)
        meshRef.current.material.emissive = new THREE.Color(config.emissiveColor)
        meshRef.current.material.emissiveIntensity = glowIntensity
      }
    }
  })

  // Render geometry based on type
  const renderGeometry = () => {
    switch (config.geometry) {
      case 'sphere':
        return <sphereGeometry args={config.args} />
      case 'octahedron':
        return <octahedronGeometry args={config.args} />
      case 'tetrahedron':
        return <tetrahedronGeometry args={config.args} />
      default:
        return <boxGeometry args={config.args} />
    }
  }

  return (
    <mesh
      ref={ref}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={handleHit}
      castShadow
      receiveShadow
    >
      {renderGeometry()}
      <meshStandardMaterial
        color={isHit ? '#ffffff' : (hovered ? '#ffffff' : config.color)}
        emissive={config.emissiveColor}
        emissiveIntensity={hovered ? 0.8 : 0.3}
        metalness={0.6}
        roughness={0.3}
      />
    </mesh>
  )
}

/**
 * Power-up collectibles with special effects
 */
function PowerUp({ position, type, onCollect, id }) {
  const meshRef = useRef()
  const [collected, setCollected] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [collecting, setCollecting] = useState(false)

  const powerUpConfigs = {
    multiball: {
      color: '#ffd93d',
      emissiveColor: '#ffb700',
      icon: '⚡',
      effect: 'Multi-target bonus'
    },
    slowmo: {
      color: '#6bcf7f',
      emissiveColor: '#4a9d5a',
      icon: '🕐',
      effect: 'Slow motion'
    },
    bonus: {
      color: '#e056fd',
      emissiveColor: '#b834a4',
      icon: '💎',
      effect: 'Double points'
    }
  }

  const config = powerUpConfigs[type]

  // Enhanced fluid animation
  useFrame((state) => {
    if (meshRef.current && !collected && !collecting) {
      const time = state.clock.elapsedTime
      
      // Complex floating animation
      const floatX = Math.sin(time * 2.5 + position[0]) * 0.3
      const floatY = Math.sin(time * 3 + Math.PI / 2) * 0.4 + 0.2
      const floatZ = Math.cos(time * 2 + position[2]) * 0.2
      
      meshRef.current.position.x = position[0] + floatX
      meshRef.current.position.y = position[1] + floatY
      meshRef.current.position.z = position[2] + floatZ
      
      // Smooth rotation on multiple axes
      meshRef.current.rotation.x += 0.02
      meshRef.current.rotation.y += 0.04
      meshRef.current.rotation.z += 0.01

      // Pulsing scale
      const pulseScale = 1 + Math.sin(time * 5) * 0.1
      const targetScale = hovered ? 1.5 : pulseScale
      const currentScale = meshRef.current.scale.x
      const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1)
      meshRef.current.scale.set(newScale, newScale, newScale)

      // Enhanced glow effect
      if (meshRef.current.material) {
        const glowIntensity = hovered ? 
          1.0 + Math.sin(time * 15) * 0.5 : 
          0.8 + Math.sin(time * 8) * 0.3
        meshRef.current.material.emissiveIntensity = glowIntensity
        
        // Color shifting effect
        if (hovered) {
          const hue = (time * 2) % 1
          meshRef.current.material.emissive.setHSL(hue, 0.8, 0.5)
        }
      }
    }
    
    // Collection animation
    if (collecting && meshRef.current) {
      meshRef.current.scale.multiplyScalar(0.9)
      meshRef.current.rotation.y += 0.2
      if (meshRef.current.scale.x < 0.01) {
        setCollected(true)
      }
    }
  })

  const handleCollect = () => {
    if (!collected && !collecting) {
      setCollecting(true)
      onCollect(type)
      
      // Respawn after 10 seconds
      setTimeout(() => {
        setCollected(false)
        setCollecting(false)
      }, 10000)
    }
  }

  if (collected) return null

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={handleCollect}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onPointerEnter={(e) => e.stopPropagation()}
      castShadow
    >
      <sphereGeometry args={[0.25, 24, 24]} />
      <meshStandardMaterial
        color={config.color}
        emissive={config.emissiveColor}
        emissiveIntensity={0.8}
        metalness={0.9}
        roughness={0.1}
      />
    </mesh>
  )
}

export { Target, PowerUp }

import { useRef } from 'react'
import { useSphere, usePlane } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Immersive 3D environment with sky, ground, and decorative elements
 * Creates a beautiful VR space for the Meta Quest
 */
function Environment() {
  // Ground physics
  const [groundRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    type: 'Static',
  }))

  // Floating orbs for decoration
  const FloatingOrb = ({ position, color, scale = 0.3 }) => {
    const meshRef = useRef()
    
    useFrame((state) => {
      if (meshRef.current) {
        meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2
        meshRef.current.rotation.x += 0.01
        meshRef.current.rotation.y += 0.02
      }
    })

    return (
      <mesh ref={meshRef} position={position}>
        <sphereGeometry args={[scale, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    )
  }

  return (
    <>
      {/* Ground with grid pattern */}
      <mesh ref={groundRef} receiveShadow>
        <planeGeometry args={[50, 50, 50, 50]} />
        <meshStandardMaterial
          color="#1a1a2e"
          roughness={0.8}
          metalness={0.2}
          wireframe={false}
        />
      </mesh>

      {/* Grid overlay for depth perception */}
      <gridHelper args={[50, 50, '#4ecdc4', '#16213e']} position={[0, 0.01, 0]} />

      {/* Floating decorative orbs */}
      <FloatingOrb position={[-5, 3, -5]} color="#ff6b6b" scale={0.2} />
      <FloatingOrb position={[5, 4, -3]} color="#4ecdc4" scale={0.25} />
      <FloatingOrb position={[0, 5, -8]} color="#95e1d3" scale={0.3} />
      <FloatingOrb position={[-3, 2, 3]} color="#f38181" scale={0.2} />
      <FloatingOrb position={[4, 3, 4]} color="#aa96da" scale={0.25} />

      {/* Boundary walls (invisible) */}
      <mesh position={[0, 5, -10]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshBasicMaterial color="#0f3460" transparent opacity={0.1} />
      </mesh>
      <mesh position={[0, 5, 10]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshBasicMaterial color="#0f3460" transparent opacity={0.1} />
      </mesh>
      <mesh position={[-15, 5, 0]} receiveShadow rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 10]} />
        <meshBasicMaterial color="#0f3460" transparent opacity={0.1} />
      </mesh>
      <mesh position={[15, 5, 0]} receiveShadow rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 10]} />
        <meshBasicMaterial color="#0f3460" transparent opacity={0.1} />
      </mesh>
    </>
  )
}

export default Environment

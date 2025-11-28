import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Particle system for magical effects and atmosphere
 * Creates floating particles that respond to player proximity
 */
function Particles({ count = 200, color = '#4ecdc4' }) {
  const mesh = useRef()
  const light = useRef()

  // Generate random particle positions
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 10
      positions[i3 + 1] = Math.random() * 10
      positions[i3 + 2] = (Math.random() - 0.5) * 10

      const particleColor = new THREE.Color(color)
      colors[i3] = particleColor.r
      colors[i3 + 1] = particleColor.g
      colors[i3 + 2] = particleColor.b

      sizes[i] = Math.random() * 0.1 + 0.05
    }

    return { positions, colors, sizes }
  }, [count, color])

  // Animate particles
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.1
      mesh.current.rotation.x = state.clock.elapsedTime * 0.05

      // Floating animation
      const positions = mesh.current.geometry.attributes.position.array
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(state.clock.elapsedTime + i) * 0.001
      }
      mesh.current.geometry.attributes.position.needsUpdate = true
    }

    if (light.current) {
      light.current.intensity = 1 + Math.sin(state.clock.elapsedTime) * 0.2
    }
  })

  return (
    <>
      <pointLight ref={light} position={[0, 5, 0]} color={color} intensity={1} />
      <points ref={mesh}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particles.positions.length / 3}
            array={particles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particles.colors.length / 3}
            array={particles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={particles.sizes.length}
            array={particles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  )
}

export default Particles

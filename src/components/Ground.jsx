import { usePlane } from '@react-three/cannon'

/**
 * Ground plane component with physics
 * Provides a solid surface for the cube to rest on
 */
function Ground() {
  // Physics body for the ground plane
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0], // Rotate to be horizontal
    position: [0, 0, 0],
    type: 'Static', // Ground doesn't move
  }))

  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial 
        color="#808080" 
        roughness={0.8}
        metalness={0.2}
      />
    </mesh>
  )
}

export default Ground

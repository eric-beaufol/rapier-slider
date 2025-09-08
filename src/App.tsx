import { useFrame } from '@react-three/fiber'
import { Stats, OrbitControls, useGLTF, Environment } from '@react-three/drei'
import { Physics, RigidBody, RapierRigidBody } from '@react-three/rapier'
import { useEffect, useLayoutEffect, useState, useRef, forwardRef } from 'react'
import ShortUniqueId from 'short-unique-id'
import * as THREE from 'three'

const uid = new ShortUniqueId({ length: 10 })

type BoxProps = {
  key: string
  id: string
}

const Box = forwardRef<RapierRigidBody, BoxProps>((props, ref) => (
  <RigidBody ref={ref} position={[0, 15, 0]} userData={{ id: props.id }}>
    <mesh>
      <boxGeometry />
      <meshStandardMaterial color="crimson" />
    </mesh>
  </RigidBody>
))

const Ball = forwardRef<RapierRigidBody, BoxProps>((props, ref) => {
  const [isAsleep, setIsAsleep] = useState(false)

  return (
    <RigidBody
      ref={ref}
      colliders="ball"
      position={[1.2, 3.5, 0.4]}
      userData={{ id: props.id }}
      onSleep={() => setIsAsleep(true)}
      onWake={() => setIsAsleep(false)}
    >
      <mesh>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial color={isAsleep ? 'green' : 'white'} />
      </mesh>
    </RigidBody>
  )
})

function App() {
  const [boxes, setBoxes] = useState<string[]>([])
  const boxesRef = useRef<RapierRigidBody[]>([])
  const [balls, setBalls] = useState<string[]>([])
  const ballsRef = useRef<RapierRigidBody[]>([])

  const { scene } = useGLTF('/model.glb')

  useEffect(() => {
    const interval = setInterval(() => {
      // setBoxes((prev) => [...prev, uid.rnd()])
      setBalls((prev) => [...prev, uid.rnd()])
    }, 2000)
    return () => clearInterval(interval)
  }, [boxes])

  useFrame(() => {
    boxesRef.current.forEach((ref) => {
      if (ref?.translation().y < -5) {
        const { id } = ref.userData as { id: string }

        setBoxes((prev) => prev.filter((box) => box !== id))
        boxesRef.current = boxesRef.current.filter((box) => box !== ref)
      }
    })
  })

  useLayoutEffect(() => {
    scene.traverse((o) => {
      if (o.type === 'Mesh') {
        if (o.userData.name.indexOf('rail') !== -1) {
          o.material = new THREE.MeshStandardMaterial({
            color: 'white',
            metalness: 1,
            roughness: 0.1,
          })
        } else {
          o.material = new THREE.MeshStandardMaterial({
            color: 'white',
            transparent: true,
            opacity: 0.5,
          })
        }
      }
    })
  }, [scene])

  return (
    <>
      <Physics debug={false} gravity={[0, -9.81, 0]}>
        {boxes.map((id) => (
          <Box
            key={id}
            id={id}
            ref={(ref) => {
              if (ref) {
                boxesRef.current.push(ref)
              }
            }}
          />
        ))}
        {balls.map((id) => (
          <Ball
            key={id}
            id={id}
            ref={(ref) => {
              if (ref) {
                ballsRef.current.push(ref)
              }
            }}
          />
        ))}
        <RigidBody type="fixed" position={[0, 0.1, 0]}>
          <mesh>
            <boxGeometry args={[10, 0.2, 10]} />
            <meshStandardMaterial color="mediumAquamarine" />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" colliders="trimesh">
          <primitive object={scene} />
        </RigidBody>
      </Physics>
      <gridHelper />
      <Environment preset="city" />
      <ambientLight intensity={1} color="white" />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <Stats />
      <OrbitControls />
    </>
  )
}

export default App

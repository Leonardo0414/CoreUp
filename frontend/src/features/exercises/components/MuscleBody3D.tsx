import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

type Muscle = {
  slug: string
  role: string
}

type Props = {
  muscleGroups: Muscle[]
  version: 'masculina' | 'feminina'
}

function HumanModel({ muscleGroups, version }: Props) {
  const active = (slug: string) => {
    const muscle = muscleGroups.find(m => m.slug === slug)

    if (muscle?.role === 'primary') return '#2563eb'
    if (muscle?.role === 'secondary') return '#93c5fd'

    return '#cbd5e1'
  }

  const female = version === 'feminina'

  function Part({
    position,
    scale,
    muscle,
  }: {
    position: [number, number, number]
    scale: [number, number, number]
    muscle: string
  }) {
    return (
      <mesh position={position} scale={scale}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial
          color={active(muscle)}
          roughness={0.7}
        />
      </mesh>
    )
  }

  return (
    <group>
      {/* Cabeça e pescoço */}
      <Part position={[0, 2.55, 0]} scale={[0.3, 0.38, 0.28]} muscle="" />
      <Part position={[0, 2.07, 0]} scale={[0.13, 0.2, 0.13]} muscle="" />

      {/* Peito e costas */}
      <Part position={[-0.3, 1.55, 0.12]} scale={[female ? 0.38 : 0.45, 0.52, 0.29]} muscle="chest" />
      <Part position={[0.3, 1.55, 0.12]} scale={[female ? 0.38 : 0.45, 0.52, 0.29]} muscle="chest" />
      <Part position={[0, 1.55, -0.22]} scale={[0.64, 0.63, 0.19]} muscle="back" />

      {/* Abdômen e quadril */}
      <Part position={[0, 0.85, 0]} scale={[female ? 0.37 : 0.42, 0.42, 0.29]} muscle="abs" />
      <Part position={[0, 0.3, -0.05]} scale={[female ? 0.56 : 0.46, 0.3, 0.3]} muscle="glutes" />

      {/* Ombros */}
      <Part position={[-0.77, 1.85, 0]} scale={[0.28, 0.3, 0.3]} muscle="shoulders" />
      <Part position={[0.77, 1.85, 0]} scale={[0.28, 0.3, 0.3]} muscle="shoulders" />

      {/* Braços */}
      <Part position={[-0.93, 1.3, 0]} scale={[0.22, 0.49, 0.22]} muscle="biceps" />
      <Part position={[0.93, 1.3, 0]} scale={[0.22, 0.49, 0.22]} muscle="biceps" />
      <Part position={[-0.97, 0.55, 0]} scale={[0.17, 0.4, 0.17]} muscle="triceps" />
      <Part position={[0.97, 0.55, 0]} scale={[0.17, 0.4, 0.17]} muscle="triceps" />

      {/* Pernas */}
      <Part position={[-0.28, -0.45, 0]} scale={[0.29, 0.67, 0.3]} muscle="quadriceps" />
      <Part position={[0.28, -0.45, 0]} scale={[0.29, 0.67, 0.3]} muscle="quadriceps" />
      <Part position={[-0.28, -1.55, 0]} scale={[0.2, 0.55, 0.22]} muscle="calves" />
      <Part position={[0.28, -1.55, 0]} scale={[0.2, 0.55, 0.22]} muscle="calves" />
    </group>
  )
}

export function MuscleBody3D({ muscleGroups, version }: Props) {
  return (
    <div className="w-full overflow-hidden rounded-xl bg-slate-50">
      <div className="h-[420px] w-full">
        <Canvas camera={{ position: [0, 0.4, 7], fov: 40 }}>
          <ambientLight intensity={1.6} />
          <directionalLight position={[4, 6, 5]} intensity={2} />

          <HumanModel
            muscleGroups={muscleGroups}
            version={version}
          />

          <OrbitControls
            enablePan={false}
            minDistance={4}
            maxDistance={10}
          />
        </Canvas>
      </div>

      <p className="pb-3 text-center text-xs text-slate-500">
        Arraste para girar • Role para aproximar
      </p>
    </div>
  )
}

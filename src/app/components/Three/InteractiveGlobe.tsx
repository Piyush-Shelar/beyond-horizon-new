import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader, ShaderMaterial, DoubleSide, Color } from 'three';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

import { Atmosphere } from './Atmosphere';
import { AgricultureShader, ClimateShader, PollutionShader } from './shaders/EarthShaders';

// Assets
import earthTextureUrl from '../../../assets/earth_texture.png';

interface InteractiveGlobeProps {
    layer?: 'agriculture' | 'climate' | 'disasters' | 'pollution' | 'none';
    intensity?: number;
}

function DataLayer({ layer, intensity = 0.5 }: { layer: string, intensity: number }) {
    const meshRef = useRef<THREE.Mesh>(null);

    // Memoize shaders to prevent recreation
    const agMaterial = useMemo(() => new ShaderMaterial({
        ...AgricultureShader,
        transparent: true,
        side: DoubleSide,
        uniforms: THREE.UniformsUtils.clone(AgricultureShader.uniforms)
    }), []);

    const climateMaterial = useMemo(() => new ShaderMaterial({
        ...ClimateShader,
        transparent: true,
        side: DoubleSide,
        uniforms: THREE.UniformsUtils.clone(ClimateShader.uniforms)
    }), []);

    const pollutionMaterial = useMemo(() => new ShaderMaterial({
        ...PollutionShader,
        transparent: true,
        side: DoubleSide,
        uniforms: THREE.UniformsUtils.clone(PollutionShader.uniforms)
    }), []);

    useFrame(({ clock }) => {
        if (meshRef.current) {
            const mat = meshRef.current.material as ShaderMaterial;
            if (mat.uniforms) {
                mat.uniforms.uTime.value = clock.getElapsedTime();
                // Smoothly interpolate intensity
                mat.uniforms.uIntensity.value = THREE.MathUtils.lerp(mat.uniforms.uIntensity.value, intensity, 0.1);
            }
        }
    });

    if (layer === 'none') return null;

    let activeMaterial = agMaterial;
    if (layer === 'climate') activeMaterial = climateMaterial;
    else if (layer === 'pollution') activeMaterial = pollutionMaterial;
    // Fallback for Disasters (using Climate for now or add specific one later)
    else if (layer === 'disasters') activeMaterial = climateMaterial;

    return (
        <mesh ref={meshRef} scale={[1.01, 1.01, 1.01]}> {/* Slightly larger than Earth */}
            <sphereGeometry args={[1, 128, 128]} /> {/* High poly for vertex displacement */}
            <primitive object={activeMaterial} attach="material" />
        </mesh>
    );
}

export default function InteractiveGlobe({ layer = 'none', intensity = 0 }: InteractiveGlobeProps) {
    const earthRef = useRef<THREE.Mesh>(null);
    const [earthMap] = useLoader(TextureLoader, [earthTextureUrl]);

    useFrame(({ clock }) => {
        if (earthRef.current) {
            // Slow rotation for "Living" feel
            earthRef.current.rotation.y = clock.getElapsedTime() * 0.02;
        }
    });

    return (
        <>
            <ambientLight intensity={0.1} />
            <directionalLight position={[5, 3, 5]} intensity={1.5} castShadow />

            {/* Background */}
            <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            {/* Earth Group */}
            <group>
                {/* Main Planet */}
                <mesh ref={earthRef} receiveShadow castShadow>
                    <sphereGeometry args={[1, 64, 64]} />
                    <meshStandardMaterial
                        map={earthMap}
                        roughness={0.7}
                        metalness={0.1}
                    />
                    {/* Render Data Overlay as a child so it rotates with Earth? 
              Actually no, if we want independent rotation/static clouds we separate them.
              But for surface data, they should align. 
          */}
                    <DataLayer layer={layer} intensity={intensity} />
                </mesh>

                {/* Atmosphere Glow (Static, always facing camera effectively if spherical, but here it's a mesh) */}
                <Atmosphere />
            </group>

            <OrbitControls
                enablePan={false}
                enableZoom={true}
                minDistance={1.5}
                maxDistance={5}
                autoRotate={true}
                autoRotateSpeed={0.5}
            />
        </>
    );
}

import { useRef, useState, useCallback, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { createXRStore, XR, useXRHitTest } from '@react-three/xr';
import { Matrix4, Vector3, Group, Mesh, DoubleSide } from 'three';
import { ThreeEvent } from '@react-three/fiber';
import type { Mission } from '../../utils/missionsData';



// ─── Constants & Multi-render helpers ──────────────────────────────────────────
const _matrix = new Matrix4();
const _position = new Vector3();

// ─── 3D Model for the placed mission object ────────────────────────────────────
interface MissionModelProps {
    mission: Mission;
}

function MissionModel({ mission }: MissionModelProps) {
    const groupRef = useRef<Group>(null);

    useFrame((_, delta) => {
        if (groupRef.current) {
            groupRef.current.rotation.y += delta * 0.4;
        }
    });

    // Determine color based on mission status
    const color = mission.status === 'Completed' ? '#22c55e' :
        mission.status === 'Active' ? '#3b82f6' : '#a855f7';

    return (
        <group ref={groupRef}>
            {/* Main body — a glowing sphere representing the mission object */}
            <mesh>
                <sphereGeometry args={[0.08, 32, 32]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.6}
                    metalness={0.8}
                    roughness={0.2}
                />
            </mesh>

            {/* Orbiting ring */}
            <mesh rotation={[Math.PI / 3, 0, 0]}>
                <torusGeometry args={[0.14, 0.005, 16, 64]} />
                <meshStandardMaterial
                    color="#ffffff"
                    emissive="#ffffff"
                    emissiveIntensity={0.3}
                    transparent
                    opacity={0.6}
                />
            </mesh>

            {/* Second ring */}
            <mesh rotation={[Math.PI / 6, Math.PI / 4, 0]}>
                <torusGeometry args={[0.18, 0.003, 16, 64]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.4}
                    transparent
                    opacity={0.4}
                />
            </mesh>

            {/* Info overlay using Html from drei */}
            <Html
                position={[0, 0.2, 0]}
                center
                distanceFactor={0.5}
                style={{
                    pointerEvents: 'none',
                    userSelect: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <div style={{
                    background: 'rgba(0, 8, 20, 0.85)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '16px',
                    padding: '12px 18px',
                    minWidth: '180px',
                    maxWidth: '240px',
                    fontFamily: "'Montserrat', sans-serif",
                    color: 'white',
                    textAlign: 'center',
                }}>
                    <div style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: color,
                        marginBottom: '4px',
                    }}>
                        {mission.status} • {mission.agency}
                    </div>
                    <div style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        marginBottom: '4px',
                        lineHeight: 1.2,
                    }}>
                        {mission.name}
                    </div>
                    <div style={{
                        fontSize: '10px',
                        color: 'rgba(255,255,255,0.5)',
                        lineHeight: 1.4,
                    }}>
                        {mission.destination}
                    </div>
                </div>
            </Html>
        </group>
    );
}

// ─── Reticle that follows hit-test ──────────────────────────────────────────────
function HitTestReticle({ onPlace }: { onPlace: (position: Vector3) => void }) {
    const reticleRef = useRef<Mesh>(null);

    useXRHitTest((results, getWorldMatrix) => {
        if (results.length === 0 || !reticleRef.current) {
            if (reticleRef.current) reticleRef.current.visible = false;
            return;
        }

        getWorldMatrix(_matrix, results[0]);
        _position.setFromMatrixPosition(_matrix);
        reticleRef.current.position.copy(_position);
        reticleRef.current.visible = true;
    }, 'viewer');

    return (
        <mesh
            ref={reticleRef}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={false}
            onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                if (reticleRef.current) {
                    onPlace(reticleRef.current.position.clone());
                }
            }}
        >
            <ringGeometry args={[0.04, 0.06, 32]} />
            <meshBasicMaterial
                color="#3b82f6"
                transparent
                opacity={0.8}
                side={DoubleSide}
            />
        </mesh>
    );
}

// ─── Main AR Experience (inside <XR>) ───────────────────────────────────────────
interface ARExperienceProps {
    mission: Mission;
    onClose: () => void;
}

function ARExperience({ mission, onClose }: ARExperienceProps) {
    const [placedPosition, setPlacedPosition] = useState<Vector3 | null>(null);

    const handlePlace = useCallback((position: Vector3) => {
        setPlacedPosition(position);
    }, []);

    const color = mission.status === 'Completed' ? '#22c55e' :
        mission.status === 'Active' ? '#3b82f6' : '#a855f7';

    return (
        <>
            {/* Lighting */}
            <ambientLight intensity={1.5} />
            <directionalLight position={[2, 4, 2]} intensity={1.5} />
            <pointLight position={[0, 2, 0]} intensity={1.0} color="#3b82f6" />

            {/* DOM Overlay content is now rendered inside the regular React tree
                but since we're inside Canvas, we use Html from drei for complex UI
                or handle it outside the Canvas by wrapping the whole thing.
                The user suggests handling via xrStore or standard HTML in <XR>. */}
            <Html fullscreen style={{ pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '24px',
                    fontFamily: "'Montserrat', sans-serif",
                }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={onClose}
                            style={{
                                pointerEvents: 'auto',
                                background: 'rgba(0,0,0,0.7)',
                                backdropFilter: 'blur(12px)',
                                color: 'white',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '50%',
                                width: '48px',
                                height: '48px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '20px',
                                borderStyle: 'none',
                                outline: 'none',
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '60px' }}>
                        <div style={{
                            pointerEvents: 'auto',
                            background: 'rgba(0, 8, 20, 0.9)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '24px',
                            padding: '20px 32px',
                            maxWidth: '320px',
                            width: '100%',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                        }}>
                            <div style={{ fontSize: '10px', color: color, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px', textAlign: 'center' }}>
                                Interactive AR Mission
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: 700, color: 'white', textAlign: 'center', marginBottom: '8px' }}>
                                {mission.name}
                            </div>
                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 1.5 }}>
                                {placedPosition
                                    ? 'Object successfully deployed. Move your device to explore.'
                                    : 'Scan a flat surface (floor or table) and tap the reticle to place.'}
                            </div>
                            {placedPosition && (
                                <button
                                    onClick={() => setPlacedPosition(null)}
                                    style={{
                                        pointerEvents: 'auto',
                                        width: '100%',
                                        marginTop: '16px',
                                        padding: '12px',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white',
                                        fontWeight: 600,
                                        fontSize: '13px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Relocate Object
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </Html>

            {/* Hit-test reticle — only when not placed */}
            {!placedPosition && <HitTestReticle onPlace={handlePlace} />}

            {/* Placed mission model */}
            {placedPosition && (
                <group position={placedPosition}>
                    <MissionModel mission={mission} />
                </group>
            )}
        </>
    );
}

// ─── Exported ARScene component ─────────────────────────────────────────────────
interface ARSceneProps {
    mission: Mission;
    onClose: () => void;
}

export const xrStore = createXRStore({
    domOverlay: true,
    hitTest: true,
});

export default function ARScene({ mission, onClose }: ARSceneProps) {
    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: '#000',
        }}>
            {/* Link Canvas to xrStore via the xr prop as per latest v6 patterns */}
            <Canvas xr={xrStore} {...({} as any)}>
                <XR store={xrStore}>
                    <ARExperience mission={mission} onClose={onClose} />
                </XR>
            </Canvas>
        </div>
    );
}


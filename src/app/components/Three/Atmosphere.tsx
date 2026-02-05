import { BackSide, AdditiveBlending } from 'three';

export function Atmosphere() {
    return (
        <mesh scale={[1.2, 1.2, 1.2]}>
            <sphereGeometry args={[1, 64, 64]} />
            <shaderMaterial
                side={BackSide}
                blending={AdditiveBlending}
                transparent
                vertexShader={`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
                fragmentShader={`
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.6 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
            gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity * 1.5;
          }
        `}
            />
        </mesh>
    );
}

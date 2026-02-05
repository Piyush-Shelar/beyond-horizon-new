import * as THREE from 'three';
import { extend } from '@react-three/fiber';

// ==========================================
// 1. AGRICULTURE SHADER (NDVI)
// ==========================================
export const AgricultureShader = {
    uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 }, // 0 to 1
        uColorHigh: { value: new THREE.Color('#ef4444') }, // Red (Stress)
        uColorLow: { value: new THREE.Color('#22c55e') }, // Green (Healthy)
    },
    vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColorHigh;
    uniform vec3 uColorLow;
    varying vec2 vUv;
    
    // Simplex Noise (Simplified)
    float random (in vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    float noise (in vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.y * u.x;
    }

    void main() {
      // Generate dynamic noise pattern
      float n = noise(vUv * 10.0 + uTime * 0.1);
      
      // Mix colors based on noise and intensity
      vec3 color = mix(uColorLow, uColorHigh, n * uIntensity);
      
      // Pulse effect at high intensity
      float pulse = sin(uTime * 2.0) * 0.1 + 0.9;
      
      // Mask: Only show on land (simulated by noise threshold for now, ideally use texture)
      float mask = step(0.4, n); 

      gl_FragColor = vec4(color * pulse, mask * uIntensity * 0.8);
    }
  `
};

// ==========================================
// 2. CLIMATE SHADER (Heatmap + Distortion)
// ==========================================
export const ClimateShader = {
    uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
    },
    vertexShader: `
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;
    varying float vDisplacement;

    // Perlin-like noise function
    float random (in vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    float noise (in vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.y * u.x;
    }

    void main() {
      vUv = uv;
      
      // Calculate displacement mapping based on noise
      float n = noise(uv * 5.0 + uTime * 0.1);
      vDisplacement = n;
      
      // Displace vertices outwardly based on intensity
      vec3 newPosition = position + normal * (n * uIntensity * 0.3); // 0.3 factor for height
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
    }
  `,
    fragmentShader: `
    uniform float uIntensity;
    varying float vDisplacement;

    void main() {
      // Heatmap Color Ramp: Blue (Cold) -> Red (Hot)
      vec3 cold = vec3(0.0, 0.5, 1.0);
      vec3 hot = vec3(1.0, 0.2, 0.0);
      
      vec3 color = mix(cold, hot, vDisplacement);
      
      gl_FragColor = vec4(color, uIntensity * 0.9); // Transparency controlled by intensity
    }
  `
};

// ==========================================
// 3. POLLUTION SHADER (Smog/Noise)
// ==========================================
export const PollutionShader = {
    uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
    },
    vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;

    // Cloud/Smog Noise
    float random (in vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123); }
    float noise (in vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.y * u.x;
    }
    float fbm (in vec2 st) {
        float v = 0.0;
        float a = 0.5;
        vec2 shift = vec2(100.0);
        mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.50));
        for (int i = 0; i < 5; ++i) {
            v += a * noise(st);
            st = rot * st * 2.0 + shift;
            a *= 0.5;
        }
        return v;
    }

    void main() {
      // Flowing smog
      vec2 st = vUv * 3.0;
      float smog = fbm(st + uTime * 0.1);
      
      // Color: Brownish Grey
      vec3 color = vec3(0.4, 0.35, 0.3);
      
      // Density based on intensity
      float alpha = smoothstep(0.4, 0.8, smog) * uIntensity;
      
      gl_FragColor = vec4(color, alpha);
    }
  `
};

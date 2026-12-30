import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import './TableScene3D.css';

/**
 * Photoreal casino-table backdrop rendered with Three.js PBR:
 *  - Procedural diffuse textures (felt weave, wood grain, card faces, chip edges)
 *  - Roughness maps + normal maps generated from the same height fields
 *  - Ambient occlusion (baked AO map on the felt + contact shadows)
 *  - Warm key spotlight with soft shadows, cool rim light, hemisphere fill
 *  - Subsurface-scattering approximation on chips (physical material:
 *    transmission + thickness + attenuation)
 *  - Emissive neon signage with Unreal bloom
 *  - Planar reflection (Reflector) for the polished floor
 *  - Volumetric light cones (additive fresnel shader)
 *  - Depth of field (Bokeh pass, desktop only)
 *  - Filmic tone mapping (ACES) with sRGB output
 *
 * Purely decorative: pointer-events none, pauses when hidden, and falls
 * back to a CSS gradient when WebGL is unavailable.
 */

// ---------- procedural texture helpers ----------

function makeCanvas(size, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    draw(canvas.getContext('2d'), size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
}

function noiseHeight(size, scale = 1) {
    const data = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const weave = Math.sin(x * scale) * Math.cos(y * scale) * 0.35;
            const grain = Math.sin((x + Math.sin(y * 0.11) * 14) * 0.16) * 0.4;
            data[y * size + x] = 0.5 + weave * 0.3 + grain * 0.3 + (Math.random() - 0.5) * 0.22;
        }
    }
    return data;
}

function normalMapFromHeight(height, size, strength = 2.2) {
    return makeCanvas(size, (ctx) => {
        const image = ctx.createImageData(size, size);
        const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
                const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
                const inv = 1 / Math.hypot(dx, dy, 1);
                const i = (y * size + x) * 4;
                image.data[i] = (-dx * inv * 0.5 + 0.5) * 255;
                image.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
                image.data[i + 2] = (inv * 0.5 + 0.5) * 255;
                image.data[i + 3] = 255;
            }
        }
        ctx.putImageData(image, 0, 0);
    });
}

function feltTextures() {
    const size = 512;
    const height = noiseHeight(size, 1.9);
    const map = makeCanvas(size, (ctx) => {
        ctx.fillStyle = '#0b5d3b';
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 26000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const shade = 70 + Math.random() * 70;
            ctx.fillStyle = `rgba(${shade * 0.25},${shade + 40},${shade * 0.62},0.5)`;
            ctx.fillRect(x, y, 1.6, 1.6);
        }
        // faint printed betting arc, like a real layout
        ctx.strokeStyle = 'rgba(255,215,130,0.16)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(size / 2, size * 1.18, size * 0.62, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
    });
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(3, 3);
    const roughnessMap = makeCanvas(size, (ctx) => {
        ctx.fillStyle = '#e8e8e8'; // felt is very rough
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 9000; i++) {
            const v = 205 + Math.random() * 50;
            ctx.fillStyle = `rgb(${v},${v},${v})`;
            ctx.fillRect(Math.random() * size, Math.random() * size, 3, 3);
        }
    });
    roughnessMap.repeat.set(3, 3);
    const normalMap = normalMapFromHeight(height, size, 1.5);
    normalMap.repeat.set(3, 3);
    return { map, roughnessMap, normalMap };
}

function woodTextures() {
    const size = 512;
    const height = noiseHeight(size, 0.35);
    const map = makeCanvas(size, (ctx) => {
        const gradient = ctx.createLinearGradient(0, 0, size, 0);
        gradient.addColorStop(0, '#4a2c17');
        gradient.addColorStop(0.5, '#6b4226');
        gradient.addColorStop(1, '#3d2412');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 130; i++) {
            const y = Math.random() * size;
            ctx.strokeStyle = `rgba(${30 + Math.random() * 60},${18 + Math.random() * 34},10,${0.16 + Math.random() * 0.3})`;
            ctx.lineWidth = 0.8 + Math.random() * 2.6;
            ctx.beginPath();
            ctx.moveTo(0, y);
            for (let x = 0; x <= size; x += 32) {
                ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 5);
            }
            ctx.stroke();
        }
    });
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(6, 1);
    const roughnessMap = makeCanvas(size, (ctx) => {
        ctx.fillStyle = '#7a7a7a'; // polished rail: mid-low roughness
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 5000; i++) {
            const v = 92 + Math.random() * 70;
            ctx.fillStyle = `rgb(${v},${v},${v})`;
            ctx.fillRect(Math.random() * size, Math.random() * size, 14, 2);
        }
    });
    roughnessMap.repeat.set(6, 1);
    const normalMap = normalMapFromHeight(height, size, 1.1);
    normalMap.repeat.set(6, 1);
    return { map, roughnessMap, normalMap };
}

function cardTexture(rank, suit, red) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 358;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fdfdf8';
    ctx.beginPath();
    ctx.roundRect(2, 2, 252, 354, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = red ? '#c0272d' : '#17181c';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText(rank, 20, 66);
    ctx.font = '52px Georgia, serif';
    ctx.fillText(suit, 22, 122);
    ctx.save();
    ctx.translate(236, 292);
    ctx.rotate(Math.PI);
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText(rank, 0, 0);
    ctx.restore();
    ctx.font = '150px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(suit, 128, 238);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

function chipEdgeTexture(color) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#f5f2e8';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 32 + 8, 0, 16, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function signTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = 'center';
    ctx.font = '300 118px Georgia, serif';
    ctx.shadowColor = '#ffb84d';
    ctx.shadowBlur = 42;
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('S U I T E  2 1', 512, 128);
    ctx.shadowBlur = 18;
    ctx.font = '300 40px Georgia, serif';
    ctx.fillStyle = '#ffe9bd';
    ctx.fillText('B L A C K J A C K', 512, 196);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function feltAoMap() {
    // Baked ambient occlusion: darker toward the rail, gentle pool of light center.
    const texture = makeCanvas(512, (ctx, size) => {
        const gradient = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.52);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.72, '#b9b9b9');
        gradient.addColorStop(1, '#4d4d4d');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    });
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
}

function contactShadowTexture() {
    return makeCanvas(256, (ctx, size) => {
        const gradient = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
        gradient.addColorStop(0, 'rgba(0,0,0,0.55)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    });
}

// ---------- scene ----------

export default function TableScene3D() {
    const mountRef = useRef(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        } catch {
            return undefined; // CSS gradient fallback stays visible
        }

        const isSmall = window.matchMedia('(max-width: 820px)').matches;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.25 : 1.75));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping; // filmic tone mapping
        renderer.toneMappingExposure = 1.12;
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x05070a);
        scene.fog = new THREE.FogExp2(0x05070a, 0.028);

        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
        camera.position.set(0, 6.4, 11.5);

        // ----- lights: warm key, cool rim, hemisphere fill -----
        const keyLight = new THREE.SpotLight(0xffd9a0, 260, 40, Math.PI / 4.6, 0.55, 1.6);
        keyLight.position.set(-4.5, 11, 5.5);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(2048, 2048);
        keyLight.shadow.bias = -0.0004;
        keyLight.shadow.radius = 6;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x7fb4ff, 1.5);
        rimLight.position.set(7, 5, -8);
        scene.add(rimLight);
        scene.add(new THREE.HemisphereLight(0x2c3e55, 0x0b0f0a, 0.85));

        const signGlow = new THREE.PointLight(0xffb84d, 30, 22, 1.8);
        signGlow.position.set(0, 4.6, -7.5);
        scene.add(signGlow);

        // ----- polished floor: planar reflection under a dark tint -----
        const mirror = new Reflector(new THREE.PlaneGeometry(60, 60), {
            clipBias: 0.003,
            textureWidth: isSmall ? 512 : 1024,
            textureHeight: isSmall ? 512 : 1024,
            color: 0x889099,
        });
        mirror.rotation.x = -Math.PI / 2;
        mirror.position.y = -1.62;
        scene.add(mirror);
        const floorTint = new THREE.Mesh(
            new THREE.PlaneGeometry(60, 60),
            new THREE.MeshStandardMaterial({
                color: 0x0a0d10, roughness: 0.42, metalness: 0.1,
                transparent: true, opacity: 0.82,
            }),
        );
        floorTint.rotation.x = -Math.PI / 2;
        floorTint.position.y = -1.6;
        floorTint.receiveShadow = true;
        scene.add(floorTint);

        // ----- table: felt top + wooden rail + pedestal -----
        const felt = feltTextures();
        const wood = woodTextures();
        const table = new THREE.Group();
        scene.add(table);

        const feltTop = new THREE.Mesh(
            new THREE.CylinderGeometry(6.4, 6.4, 0.32, 72),
            new THREE.MeshStandardMaterial({
                ...felt, aoMap: feltAoMap(), aoMapIntensity: 0.85,
                roughness: 1, metalness: 0,
                normalScale: new THREE.Vector2(0.55, 0.55),
            }),
        );
        feltTop.receiveShadow = true;
        table.add(feltTop);

        const rail = new THREE.Mesh(
            new THREE.TorusGeometry(6.55, 0.42, 24, 96),
            new THREE.MeshPhysicalMaterial({
                ...wood, roughness: 1, clearcoat: 0.65, clearcoatRoughness: 0.28,
                normalScale: new THREE.Vector2(0.4, 0.4),
            }),
        );
        rail.rotation.x = Math.PI / 2;
        rail.position.y = 0.16;
        rail.castShadow = true;
        rail.receiveShadow = true;
        table.add(rail);

        const goldTrim = new THREE.Mesh(
            new THREE.TorusGeometry(6.18, 0.045, 12, 96),
            new THREE.MeshStandardMaterial({
                color: 0xd4af37, metalness: 1, roughness: 0.24,
                emissive: 0x694d00, emissiveIntensity: 0.55,
            }),
        );
        goldTrim.rotation.x = Math.PI / 2;
        goldTrim.position.y = 0.2;
        table.add(goldTrim);

        const pedestal = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 2.3, 1.5, 48),
            new THREE.MeshPhysicalMaterial({ ...wood, roughness: 1, clearcoat: 0.4 }),
        );
        pedestal.position.y = -0.9;
        pedestal.castShadow = true;
        table.add(pedestal);

        // ----- cards fanned on the felt -----
        const shadowTex = contactShadowTexture();
        const addContactShadow = (x, z, scale) => {
            const shadow = new THREE.Mesh(
                new THREE.PlaneGeometry(scale, scale),
                new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
            );
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.set(x, 0.175, z);
            table.add(shadow);
        };

        const cardGeo = new THREE.BoxGeometry(1.05, 0.016, 1.47);
        const cardEdge = new THREE.MeshStandardMaterial({ color: 0xf2efe4, roughness: 0.55 });
        const faces = [
            ['A', '♠', false], ['K', '♥', true], ['Q', '♠', false],
            ['J', '♦', true], ['10', '♣', false],
        ];
        faces.forEach(([rank, suit, red], i) => {
            const face = new THREE.MeshPhysicalMaterial({
                map: cardTexture(rank, suit, red),
                roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35,
            });
            const card = new THREE.Mesh(cardGeo, [cardEdge, cardEdge, face, cardEdge, cardEdge, cardEdge]);
            const angle = (i - 2) * 0.34;
            card.position.set(Math.sin(angle) * 2.5, 0.19 + i * 0.004, -0.7 + Math.cos(angle) * 0.55);
            card.rotation.y = -angle;
            card.castShadow = true;
            card.receiveShadow = true;
            table.add(card);
        });
        addContactShadow(0, -0.4, 5.4);

        // ----- chip stacks with subsurface-scattering approximation -----
        const chipColors = ['#b91c1c', '#1d4ed8', '#15803d', '#17181c', '#7c3aed'];
        const chipGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.075, 40);
        chipColors.forEach((color, stack) => {
            const edge = new THREE.MeshPhysicalMaterial({
                map: chipEdgeTexture(color), roughness: 0.32,
                transmission: 0.12, thickness: 0.5,
                attenuationColor: new THREE.Color(color), attenuationDistance: 0.7,
            });
            const top = new THREE.MeshPhysicalMaterial({
                color, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25,
                transmission: 0.12, thickness: 0.5,
                attenuationColor: new THREE.Color(color), attenuationDistance: 0.7,
                emissive: new THREE.Color(color), emissiveIntensity: 0.06,
            });
            const x = -3.6 + stack * 0.95;
            const z = 2.65 + (stack % 2) * 0.35;
            const count = 5 + ((stack * 3) % 6);
            for (let i = 0; i < count; i++) {
                const chip = new THREE.Mesh(chipGeo, [edge, top, top]);
                chip.position.set(x + (Math.random() - 0.5) * 0.03, 0.2 + i * 0.078, z);
                chip.rotation.y = Math.random() * Math.PI;
                chip.castShadow = true;
                chip.receiveShadow = true;
                table.add(chip);
            }
            addContactShadow(x, z, 1.25);
        });

        // ----- dealer shoe -----
        const shoe = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 0.85, 1.9),
            new THREE.MeshPhysicalMaterial({
                color: 0x14161c, roughness: 0.22, metalness: 0.15,
                clearcoat: 0.9, clearcoatRoughness: 0.18,
            }),
        );
        shoe.position.set(4.15, 0.6, -2.3);
        shoe.rotation.y = -0.5;
        shoe.castShadow = true;
        table.add(shoe);
        addContactShadow(4.15, -2.3, 2.2);

        // ----- emissive neon sign (bloom source) -----
        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(11, 2.75),
            new THREE.MeshBasicMaterial({
                map: signTexture(), transparent: true,
                blending: THREE.AdditiveBlending, depthWrite: false,
            }),
        );
        sign.position.set(0, 4.7, -9.5);
        scene.add(sign);

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(3.1, 0.035, 10, 96),
            new THREE.MeshStandardMaterial({
                color: 0x201404, emissive: 0xffb84d, emissiveIntensity: 3.2, roughness: 0.4,
            }),
        );
        ring.position.set(0, 4.7, -9.7);
        scene.add(ring);

        // ----- hanging lamps + volumetric cones -----
        const coneMaterial = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            uniforms: { uColor: { value: new THREE.Color(0xffd9a0) }, uIntensity: { value: 0.16 } },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vNormal;
                varying vec3 vView;
                void main() {
                    vUv = uv;
                    vNormal = normalize(normalMatrix * normal);
                    vec4 mv = modelViewMatrix * vec4(position, 1.0);
                    vView = normalize(-mv.xyz);
                    gl_Position = projectionMatrix * mv;
                }`,
            fragmentShader: `
                uniform vec3 uColor;
                uniform float uIntensity;
                varying vec2 vUv;
                varying vec3 vNormal;
                varying vec3 vView;
                void main() {
                    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 1.6);
                    float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
                    gl_FragColor = vec4(uColor, fresnel * fade * uIntensity);
                }`,
        });
        [-4.2, 0, 4.2].forEach((x) => {
            const shade = new THREE.Mesh(
                new THREE.ConeGeometry(0.85, 0.8, 40, 1, true),
                new THREE.MeshStandardMaterial({
                    color: 0x1a1d24, metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide,
                }),
            );
            shade.position.set(x, 7.6, -1.2);
            scene.add(shade);
            const bulb = new THREE.Mesh(
                new THREE.SphereGeometry(0.17, 20, 16),
                new THREE.MeshStandardMaterial({
                    color: 0x201404, emissive: 0xffcf87, emissiveIntensity: 5.5,
                }),
            );
            bulb.position.set(x, 7.32, -1.2);
            scene.add(bulb);
            const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7.1, 40, 1, true), coneMaterial);
            cone.position.set(x, 3.85, -1.2);
            scene.add(cone);
        });

        // ----- post-processing: AO, bloom, DOF, filmic output -----
        const composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));

        const bloom = new UnrealBloomPass(
            new THREE.Vector2(mount.clientWidth, mount.clientHeight), 0.55, 0.75, 0.82,
        );
        composer.addPass(bloom);

        if (!isSmall) {
            const bokeh = new BokehPass(scene, camera, {
                focus: 12.6, aperture: 0.00016, maxblur: 0.006,
            });
            composer.addPass(bokeh);
        }
        composer.addPass(new OutputPass());

        const resize = () => {
            const width = mount.clientWidth || window.innerWidth;
            const height = mount.clientHeight || window.innerHeight;
            renderer.setSize(width, height);
            composer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };
        resize();
        window.addEventListener('resize', resize);

        let pointerX = 0;
        let pointerY = 0;
        const onPointer = (event) => {
            pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
            pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
        };
        if (!reducedMotion) window.addEventListener('pointermove', onPointer);

        let raf = 0;
        let running = true;
        const clock = new THREE.Clock();
        const animate = () => {
            if (!running) return;
            raf = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            const drift = reducedMotion ? 0 : Math.sin(t * 0.12) * 0.35;
            camera.position.x += ((pointerX * 1.1 + drift) - camera.position.x) * 0.03;
            camera.position.y += ((6.4 - pointerY * 0.55) - camera.position.y) * 0.03;
            camera.lookAt(0, 0.1, -0.6);
            ring.material.emissiveIntensity = 3.0 + Math.sin(t * 1.7) * 0.35;
            composer.render();
        };
        animate();

        const onVisibility = () => {
            if (document.hidden) {
                running = false;
                cancelAnimationFrame(raf);
            } else if (!running) {
                running = true;
                clock.start();
                animate();
            }
        };
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
            running = false;
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', onPointer);
            document.removeEventListener('visibilitychange', onVisibility);
            scene.traverse((object) => {
                object.geometry?.dispose?.();
                const materials = Array.isArray(object.material) ? object.material : [object.material];
                materials.forEach((material) => {
                    if (!material) return;
                    Object.values(material).forEach((value) => {
                        if (value?.isTexture) value.dispose();
                    });
                    material.dispose?.();
                });
            });
            composer.dispose?.();
            renderer.dispose();
            mount.removeChild(renderer.domElement);
        };
    }, []);

    return <div ref={mountRef} className="table-scene-3d" aria-hidden="true" />;
}

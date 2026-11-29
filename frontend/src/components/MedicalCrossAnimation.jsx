import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function MedicalCrossAnimation({ width = 420, height = 380 }) {
    const mountRef = useRef(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        // ── Scene ──────────────────────────────────────────────────────────
        const scene = new THREE.Scene();
        scene.background = null;

        // ── Camera ─────────────────────────────────────────────────────────
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 1.5, 7);
        camera.lookAt(0, 0, 0);

        // ── Renderer ───────────────────────────────────────────────────────
        const renderer = new THREE.WebGLRenderer({ canvas: mount, antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;

        // ── Lighting ───────────────────────────────────────────────────────
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambient);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(5, 8, 5);
        dirLight.castShadow = true;
        scene.add(dirLight);

        const fillLight = new THREE.DirectionalLight(0x00c4a8, 0.4);
        fillLight.position.set(-5, -3, -3);
        scene.add(fillLight);

        // ── Materials ──────────────────────────────────────────────────────
        const tealMat = new THREE.MeshPhongMaterial({
            color: 0x00c4a8,
            specular: 0x44ffee,
            shininess: 80,
        });
        const darkTealMat = new THREE.MeshPhongMaterial({
            color: 0x0d7a6e,
            specular: 0x22bbaa,
            shininess: 60,
        });
        const whiteMat = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            specular: 0xccffff,
            shininess: 120,
        });

        // ── Medical Cross ──────────────────────────────────────────────────
        // Cross = horizontal bar + vertical bar merged via a group
        const crossGroup = new THREE.Group();

        // Horizontal bar
        const hGeo = new THREE.BoxGeometry(2.6, 0.9, 0.55);
        const hBar = new THREE.Mesh(hGeo, tealMat);
        hBar.castShadow = true;
        crossGroup.add(hBar);

        // Vertical bar
        const vGeo = new THREE.BoxGeometry(0.9, 2.6, 0.55);
        const vBar = new THREE.Mesh(vGeo, tealMat);
        vBar.castShadow = true;
        crossGroup.add(vBar);

        // Center sphere (white)
        const sphereGeo = new THREE.SphereGeometry(0.55, 32, 32);
        const sphere = new THREE.Mesh(sphereGeo, whiteMat);
        sphere.castShadow = true;
        crossGroup.add(sphere);

        scene.add(crossGroup);

        // ── Orbital Ring 1 (outer, tilted) ─────────────────────────────────
        const ring1Curve = new THREE.EllipseCurve(0, 0, 2.8, 1.7, 0, Math.PI * 2, false, 0);
        const ring1Points = ring1Curve.getPoints(80);
        const ring1Geo = new THREE.BufferGeometry().setFromPoints(
            ring1Points.map(p => new THREE.Vector3(p.x, p.y, 0))
        );
        const ring1Mat = new THREE.LineBasicMaterial({ color: 0x00c4a8, linewidth: 2 });
        const ring1 = new THREE.Line(ring1Geo, ring1Mat);
        ring1.rotation.x = Math.PI / 2.5;
        ring1.rotation.y = 0.3;
        scene.add(ring1);

        // ── Orbital Ring 2 (inner, different tilt) ─────────────────────────
        const ring2Curve = new THREE.EllipseCurve(0, 0, 2.4, 1.4, 0, Math.PI * 2, false, 0);
        const ring2Points = ring2Curve.getPoints(80);
        const ring2Geo = new THREE.BufferGeometry().setFromPoints(
            ring2Points.map(p => new THREE.Vector3(p.x, p.y, 0))
        );
        const ring2Mat = new THREE.LineBasicMaterial({ color: 0x00c4a8, linewidth: 1 });
        const ring2 = new THREE.Line(ring2Geo, ring2Mat);
        ring2.rotation.x = -Math.PI / 3;
        ring2.rotation.z = 0.5;
        scene.add(ring2);

        // ── Capsule Pills (orbiting) ────────────────────────────────────────
        function makeCapsule(mat) {
            const group = new THREE.Group();
            // Body (cylinder)
            const bodyGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.55, 16);
            const body = new THREE.Mesh(bodyGeo, mat);
            group.add(body);
            // Top cap
            const capGeo = new THREE.SphereGeometry(0.18, 16, 16);
            const capTop = new THREE.Mesh(capGeo, mat);
            capTop.position.y = 0.275;
            group.add(capTop);
            // Bottom cap
            const capBot = new THREE.Mesh(capGeo, mat);
            capBot.position.y = -0.275;
            group.add(capBot);
            return group;
        }

        // Pill 1 — on ring 1
        const pill1 = makeCapsule(darkTealMat);
        pill1.rotation.z = Math.PI / 3;
        scene.add(pill1);

        // Pill 2 — on ring 2
        const pill2 = makeCapsule(darkTealMat);
        pill2.rotation.z = -Math.PI / 4;
        scene.add(pill2);

        // Small floating dot particles
        const dotGeo = new THREE.SphereGeometry(0.06, 8, 8);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0x00c4a8, transparent: true, opacity: 0.6 });
        const dots = [];
        for (let i = 0; i < 8; i++) {
            const dot = new THREE.Mesh(dotGeo, dotMat);
            const angle = (i / 8) * Math.PI * 2;
            dot.position.set(Math.cos(angle) * 3.2, Math.sin(angle) * 0.5, Math.sin(angle) * 1.5);
            dots.push({ mesh: dot, angle, speed: 0.003 + Math.random() * 0.002 });
            scene.add(dot);
        }

        // ── Animation Loop ─────────────────────────────────────────────────
        let animId;
        let t = 0;

        function animate() {
            animId = requestAnimationFrame(animate);
            t += 0.01;

            // Slowly rotate the cross group
            crossGroup.rotation.y = Math.sin(t * 0.3) * 0.3;
            crossGroup.rotation.x = Math.sin(t * 0.2) * 0.08;

            // Rotate orbital rings
            ring1.rotation.z = t * 0.4;
            ring2.rotation.z = -t * 0.55;

            // Move pill1 along ring1 ellipse
            const p1Angle = t * 0.5;
            pill1.position.set(
                Math.cos(p1Angle) * 2.8,
                Math.sin(p1Angle) * 1.7 * Math.sin(Math.PI / 2.5),
                Math.sin(p1Angle) * 1.7 * Math.cos(Math.PI / 2.5)
            );
            pill1.rotation.y = p1Angle;

            // Move pill2 along ring2 ellipse
            const p2Angle = -t * 0.65 + Math.PI;
            pill2.position.set(
                Math.cos(p2Angle) * 2.4,
                Math.sin(p2Angle) * 1.4 * Math.sin(-Math.PI / 3),
                Math.sin(p2Angle) * 1.4 * Math.cos(-Math.PI / 3)
            );
            pill2.rotation.y = p2Angle;

            // Animate floating dots
            dots.forEach(d => {
                d.angle += d.speed;
                d.mesh.position.x = Math.cos(d.angle) * 3.2;
                d.mesh.position.y = Math.sin(d.angle * 2) * 0.8;
                d.mesh.position.z = Math.sin(d.angle) * 1.5;
            });

            renderer.render(scene, camera);
        }

        animate();

        // ── Cleanup ────────────────────────────────────────────────────────
        return () => {
            cancelAnimationFrame(animId);
            renderer.dispose();
            [hGeo, vGeo, sphereGeo, ring1Geo, ring2Geo].forEach(g => g.dispose());
            [tealMat, darkTealMat, whiteMat, ring1Mat, ring2Mat, dotMat].forEach(m => m.dispose());
        };
    }, [width, height]);

    return (
        <canvas
            ref={mountRef}
            width={width}
            height={height}
            style={{ display: 'block', maxWidth: '100%' }}
        />
    );
}

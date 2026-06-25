import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function CuteMailbox3D({ state, messages, onSelectMessage, selectedMessageIndex, hasMore, triggerReset }) {
    const mountRef = useRef(null);
    const mouse = useRef({ x: 0, y: 0 });
    const targetState = useRef(state);
    const targetReadingIndex = useRef(selectedMessageIndex);
    
    // Store refs to scene objects for dynamic updates
    const sceneRef = useRef(null);
    const envelopesGroupRef = useRef(null);
    const envelopeMeshesRef = useRef([]);
    const tearsRef = useRef([]);
    const confettiRef = useRef([]);
    const cloudsRef = useRef([]);
    const particleMeshesRef = useRef([]);
    const lettersPileRef = useRef(null);
    const pileShadowRef = useRef(null);
    const windmillBladesRef = useRef(null);
    const butterflyGroupRef = useRef(null);
    const butterflyWingLRef = useRef(null);
    const butterflyWingRRef = useRef(null);
    const treeGroupRef = useRef(null);
    const zzzParticlesRef = useRef([]);
    
    // Refs for camera lerping
    const currentLookAtRef = useRef(new THREE.Vector3(0, 0.1, 0));
    
    // Refs for animations
    const mailboxBodyRef = useRef(null);
    const doorPivotRef = useRef(null);
    const flagPivotRef = useRef(null);
    const eyeLRef = useRef(null);
    const eyeRRef = useRef(null);
    const pupilLRef = useRef(null);
    const pupilRRef = useRef(null);
    const browLRef = useRef(null);
    const browRRef = useRef(null);
    const mouthRef = useRef(null);
    
    const animState = useRef({
        lidRotation: 0,
        flagRotation: 0,
        shakeTime: 0,
        bounceTime: 0,
        blinkTimer: 0,
        tearTimer: 0,
        confettiTimer: 0,
        zzzTimer: 0
    });

    // Update target references
    useEffect(() => {
        targetState.current = state;
    }, [state]);

    useEffect(() => {
        targetReadingIndex.current = selectedMessageIndex;
    }, [selectedMessageIndex]);

    // Handle mouse and touch movement tracking
    useEffect(() => {
        const handleMove = (clientX, clientY) => {
            if (!mountRef.current) return;
            const rect = mountRef.current.getBoundingClientRect();
            mouse.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            mouse.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        };

        const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
        const onTouchMove = (e) => {
            if (e.touches && e.touches[0]) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('touchmove', onTouchMove);
        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('touchmove', onTouchMove);
        };
    }, []);

    // Effect to handle dynamic envelope updates when messages change
    useEffect(() => {
        const scene = sceneRef.current;
        const envelopesGroup = envelopesGroupRef.current;
        if (!scene || !envelopesGroup) return;

        // 1. Clear old envelopes
        while (envelopesGroup.children.length > 0) {
            const child = envelopesGroup.children[0];
            envelopesGroup.remove(child);
            child.traverse(node => {
                if (node.isMesh) {
                    node.geometry.dispose();
                    if (Array.isArray(node.material)) {
                        node.material.forEach(m => m.dispose());
                    } else {
                        node.material.dispose();
                    }
                }
            });
        }
        envelopeMeshesRef.current = [];

        // 2. Return if not in 'found' state or no messages
        if (targetState.current !== 'found' || !messages || messages.length === 0) {
            return;
        }

        // 3. Create new colorful pastel envelopes with wings and letters inside
        const pastelColors = [
            0xFFC6FF, // Pink Pastel
            0xFDFFB6, // Yellow Pastel
            0xBDB2FF, // Purple/Blue Pastel
            0xCAFFBF, // Green Mint Pastel
            0xFFD6A5  // Peach/Orange Pastel
        ];

        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
        const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 });

        messages.forEach((_, index) => {
            const envGroup = new THREE.Group();

            // Envelope color
            const colorHex = pastelColors[index % pastelColors.length];
            const envelopeMat = new THREE.MeshStandardMaterial({
                color: colorHex,
                roughness: 0.3,
                metalness: 0.1
            });

            // Main envelope body
            const bodyGeom = new THREE.BoxGeometry(0.55, 0.36, 0.04);
            const bodyMesh = new THREE.Mesh(bodyGeom, envelopeMat);
            envGroup.add(bodyMesh);

            // Heart Seal
            const heartGroup = new THREE.Group();
            heartGroup.position.set(0, 0, 0.025);
            
            const heartLeft = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), redMat);
            heartLeft.position.x = -0.02;
            heartLeft.scale.set(1, 1, 0.2);
            
            const heartRight = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), redMat);
            heartRight.position.x = 0.02;
            heartRight.scale.set(1, 1, 0.2);
            
            const heartBottom = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.07, 4), redMat);
            heartBottom.rotation.x = Math.PI;
            heartBottom.position.y = -0.026;
            heartBottom.scale.set(1, 1, 0.2);

            heartGroup.add(heartLeft, heartRight, heartBottom);
            envGroup.add(heartGroup);

            // Letter sheet (slid inside the envelope)
            const letterGeom = new THREE.BoxGeometry(0.48, 0.28, 0.01);
            const letterSheet = new THREE.Mesh(letterGeom, whiteMat);
            letterSheet.position.set(0, 0, -0.01);
            letterSheet.scale.y = 0.01; // collapsed inside
            envGroup.add(letterSheet);

            // Cute small wings that flap
            const wingGeom = new THREE.BoxGeometry(0.2, 0.08, 0.01);
            const wingL = new THREE.Mesh(wingGeom, whiteMat);
            wingL.position.set(-0.35, 0.05, 0);
            wingL.rotation.y = -0.2;
            
            const wingR = new THREE.Mesh(wingGeom, whiteMat);
            wingR.position.set(0.35, 0.05, 0);
            wingR.rotation.y = 0.2;

            envGroup.add(wingL, wingR);

            // Position envelope randomly in a circle/orbit
            const angle = (index / messages.length) * Math.PI * 2 + Math.random() * 0.4;
            const radius = 1.35 + Math.random() * 0.35;
            
            envGroup.position.set(
                Math.cos(angle) * radius,
                0.4 + Math.sin(index) * 0.4,
                Math.sin(angle) * radius
            );

            // UserData for animation loop
            envGroup.userData = {
                index: index,
                baseX: envGroup.position.x,
                baseY: envGroup.position.y,
                baseZ: envGroup.position.z,
                floatSpeed: 0.8 + Math.random() * 1.2,
                rotSpeed: 0.4 + Math.random() * 0.6,
                randomOffset: Math.random() * 200,
                scaleVal: 1.0,
                isHovered: false,
                wingL: wingL,
                wingR: wingR,
                letterSheet: letterSheet
            };

            envelopesGroup.add(envGroup);
            envelopeMeshesRef.current.push(envGroup);
        });

    }, [messages, state, triggerReset]);

    // Main Three.js Initialization (RUNS ONCE ON MOUNT)
    useEffect(() => {
        const currentMount = mountRef.current;
        if (!currentMount) return;

        const width = currentMount.clientWidth;
        const height = currentMount.clientHeight;

        // 1. Scene setup
        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // 2. Camera Setup
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 1.1, 5.2);
        camera.lookAt(0, 0.1, 0);

        // 3. Renderer Setup
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // FAKE SHADOWS APPLIED: Disable real dynamic shadow maps
        renderer.shadowMap.enabled = false; 
        currentMount.appendChild(renderer.domElement);

        // 4. Lighting
        const ambientLight = new THREE.AmbientLight(0xfff5ff, 1.1);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
        dirLight.position.set(5, 8, 5);
        scene.add(dirLight);

        const fillLight = new THREE.DirectionalLight(0xf472b6, 0.6);
        fillLight.position.set(-6, -2, -5);
        scene.add(fillLight);

        // 5. Materials
        const primaryMat = new THREE.MeshStandardMaterial({
            color: 0xD946EF, // Purple
            roughness: 0.25,
            metalness: 0.1
        });
        const secondaryMat = new THREE.MeshStandardMaterial({
            color: 0xE879F9, // Soft Pink
            roughness: 0.25,
            metalness: 0.1
        });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x2e1047, roughness: 0.8 });
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 });
        const orangeMat = new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.2, metalness: 0.2 });
        const shoeMat = new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.3 }); // Yellow shoes
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.85 });
        const grassMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 }); // soft green grass
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }); // brown wood trunk
        const greenFoliageMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8 }); // bright green foliage
        
        // Flat shadow decal material: cartoon flat shadow
        const shadowDecalMat = new THREE.MeshBasicMaterial({
            color: 0x15803d,
            transparent: true,
            opacity: 0.38
        });

        // 6. Character Mailbox Group
        const mailboxGroup = new THREE.Group();
        scene.add(mailboxGroup);

        // Main Body Group
        const mailboxBody = new THREE.Group();
        mailboxGroup.add(mailboxBody);
        mailboxBodyRef.current = mailboxBody;

        // Post / Stand
        const postGeom = new THREE.CylinderGeometry(0.05, 0.05, 1.4, 16);
        const post = new THREE.Mesh(postGeom, darkMat);
        post.position.y = -0.8;
        mailboxGroup.add(post);

        // Leg 1 (Left Stripe Leg)
        const legLGroup = new THREE.Group();
        legLGroup.position.set(-0.2, -0.1, 0);
        mailboxBody.add(legLGroup);

        for (let i = 0; i < 4; i++) {
            const segGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12);
            const segMat = i % 2 === 0 ? secondaryMat : whiteMat;
            const seg = new THREE.Mesh(segGeom, segMat);
            seg.position.y = -0.06 - (i * 0.12);
            legLGroup.add(seg);
        }
        
        // Shoe L
        const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), shoeMat);
        shoeL.scale.set(1.3, 1, 1.6);
        shoeL.position.set(0, -0.52, 0.04);
        legLGroup.add(shoeL);

        // Leg 2 (Right Stripe Leg)
        const legRGroup = new THREE.Group();
        legRGroup.position.set(0.2, -0.1, 0);
        mailboxBody.add(legRGroup);

        for (let i = 0; i < 4; i++) {
            const segGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12);
            const segMat = i % 2 === 0 ? secondaryMat : whiteMat;
            const seg = new THREE.Mesh(segGeom, segMat);
            seg.position.y = -0.06 - (i * 0.12);
            legRGroup.add(seg);
        }
        
        // Shoe R
        const shoeR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), shoeMat);
        shoeR.scale.set(1.3, 1, 1.6);
        shoeR.position.set(0, -0.52, 0.04);
        legRGroup.add(shoeR);

        // Mailbox main body
        const boxGeom = new THREE.BoxGeometry(1.15, 0.65, 1.5);
        const bodyBox = new THREE.Mesh(boxGeom, primaryMat);
        bodyBox.position.y = 0.325;
        mailboxBody.add(bodyBox);

        const topGeom = new THREE.CylinderGeometry(0.575, 0.575, 1.5, 24, 1, false, 0, Math.PI);
        const bodyTop = new THREE.Mesh(topGeom, primaryMat);
        bodyTop.rotation.x = Math.PI / 2;
        bodyTop.rotation.y = Math.PI;
        bodyTop.position.set(0, 0.65, 0);
        mailboxBody.add(bodyTop);

        // Back Cap
        const capGeom = new THREE.SphereGeometry(0.575, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2);
        const backCap = new THREE.Mesh(capGeom, primaryMat);
        backCap.rotation.x = -Math.PI / 2;
        backCap.position.set(0, 0.65, -0.75);
        mailboxBody.add(backCap);
        
        const backBoxCapGeom = new THREE.BoxGeometry(1.15, 0.65, 0.04);
        const backBoxCap = new THREE.Mesh(backBoxCapGeom, primaryMat);
        backBoxCap.position.set(0, 0.325, -0.75);
        mailboxBody.add(backBoxCap);

        // 7. Mailbox Door
        const doorPivot = new THREE.Group();
        doorPivot.position.set(0, 0, 0.75);
        mailboxBody.add(doorPivot);
        doorPivotRef.current = doorPivot;

        const doorGroup = new THREE.Group();
        doorPivot.add(doorGroup);

        const doorBottomGeom = new THREE.BoxGeometry(1.15, 0.65, 0.06);
        const doorBottom = new THREE.Mesh(doorBottomGeom, secondaryMat);
        doorBottom.position.y = 0.325;
        doorGroup.add(doorBottom);

        const doorTopGeom = new THREE.CylinderGeometry(0.575, 0.575, 0.06, 24, 1, false, 0, Math.PI);
        const doorTop = new THREE.Mesh(doorTopGeom, secondaryMat);
        doorTop.rotation.x = Math.PI / 2;
        doorTop.rotation.y = Math.PI;
        doorTop.position.set(0, 0.65, 0);
        doorGroup.add(doorTop);

        // Cute Face
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(0, 0.85, 0.77);
        mailboxBody.add(eyeGroup);

        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), whiteMat);
        eyeL.position.x = -0.22;
        eyeL.scale.set(1, 1, 0.25);
        eyeLRef.current = eyeL;

        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), whiteMat);
        eyeR.position.x = 0.22;
        eyeR.scale.set(1, 1, 0.25);
        eyeRRef.current = eyeR;
        eyeGroup.add(eyeL, eyeR);

        const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), darkMat);
        pupilL.position.set(-0.22, 0, 0.06);
        pupilL.scale.set(1, 1, 0.2);
        pupilLRef.current = pupilL;

        const pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), darkMat);
        pupilR.position.set(0.22, 0, 0.06);
        pupilR.scale.set(1, 1, 0.2);
        pupilRRef.current = pupilR;
        eyeGroup.add(pupilL, pupilR);

        // Eyebrows
        const browL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), darkMat);
        browL.position.set(-0.22, 0.13, 0.06);
        browLRef.current = browL;

        const browR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), darkMat);
        browR.position.set(0.22, 0.13, 0.06);
        browRRef.current = browR;
        eyeGroup.add(browL, browR);

        // Cheek Blushes
        const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), redMat);
        blushL.position.set(-0.33, -0.07, 0.03);
        blushL.scale.set(1.2, 0.6, 0.2);
        
        const blushR = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), redMat);
        blushR.position.set(0.33, -0.07, 0.03);
        blushR.scale.set(1.2, 0.6, 0.2);
        eyeGroup.add(blushL, blushR);

        // Cute Curved 3D Mouth
        const mouthGeom = new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI);
        const mouth = new THREE.Mesh(mouthGeom, darkMat);
        mouth.position.set(0, -0.14, 0.04);
        mouth.rotation.z = Math.PI; // Smile default
        eyeGroup.add(mouth);
        mouthRef.current = mouth;

        // 8. Mailbox Flag
        const flagPivot = new THREE.Group();
        flagPivot.position.set(0.61, 0.35, 0.15);
        mailboxBody.add(flagPivot);
        flagPivotRef.current = flagPivot;

        const flagStick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.65, 0.03), darkMat);
        flagStick.position.y = 0.28;
        flagPivot.add(flagStick);

        const flagPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.04), orangeMat);
        flagPlate.position.set(0, 0.5, 0);
        flagPivot.add(flagPlate);

        // Cute Heart Deco
        const heartDeco = new THREE.Group();
        heartDeco.position.set(0.61, 0.35, -0.3);
        heartDeco.rotation.y = Math.PI / 2;
        heartDeco.scale.set(1.5, 1.5, 1.5);
        
        const hdLeft = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), redMat);
        hdLeft.position.x = -0.025;
        hdLeft.scale.set(1, 1, 0.2);
        
        const hdRight = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), redMat);
        hdRight.position.x = 0.025;
        hdRight.scale.set(1, 1, 0.2);
        
        const hdBottom = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 4), redMat);
        hdBottom.rotation.x = Math.PI;
        hdBottom.position.y = -0.03;
        hdBottom.scale.set(1, 1, 0.2);
        
        heartDeco.add(hdLeft, hdRight, hdBottom);
        mailboxBody.add(heartDeco);

        // 9. Floating Envelopes Group
        const envelopesGroup = new THREE.Group();
        scene.add(envelopesGroup);
        envelopesGroupRef.current = envelopesGroup;

        // 10. Environment Objects
        
        // Grass Terrain Base
        const grassGeom = new THREE.CylinderGeometry(1.9, 1.9, 0.12, 32);
        const grassBase = new THREE.Mesh(grassGeom, grassMat);
        grassBase.position.y = -1.55;
        scene.add(grassBase);

        // FAKE DECAL SHADOWS (Soft circle overlays)
        
        // 1. Post Shadow Decal
        const postShadow = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), shadowDecalMat);
        postShadow.rotation.x = -Math.PI / 2;
        postShadow.position.set(0, -1.48, 0); 
        scene.add(postShadow);

        // 2. Tree Shadow Decal
        const treeShadow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), shadowDecalMat);
        treeShadow.rotation.x = -Math.PI / 2;
        treeShadow.position.set(-1.4, -1.48, -0.8);
        scene.add(treeShadow);

        // 3. Letters Pile Shadow Decal
        const pileShadow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), shadowDecalMat);
        pileShadow.rotation.x = -Math.PI / 2;
        pileShadow.position.set(0.55, -1.48, 0.4);
        scene.add(pileShadow);
        pileShadowRef.current = pileShadow;

        // 4. Windmill Shadow Decal
        const windmillShadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), shadowDecalMat);
        windmillShadow.rotation.x = -Math.PI / 2;
        windmillShadow.position.set(1.4, -1.48, -0.8);
        scene.add(windmillShadow);

        // Swaying Tree
        const treeGroup = new THREE.Group();
        treeGroup.position.set(-1.4, -1.5, -0.8);
        scene.add(treeGroup);
        treeGroupRef.current = treeGroup;

        const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 8), woodMat);
        treeTrunk.position.y = 0.35;
        treeGroup.add(treeTrunk);

        const foliageM = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), greenFoliageMat);
        foliageM.position.y = 0.75;
        
        const foliageL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), greenFoliageMat);
        foliageL.position.set(-0.18, 0.65, 0.05);
        
        const foliageR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), greenFoliageMat);
        foliageR.position.set(0.18, 0.68, -0.05);

        treeGroup.add(foliageM, foliageL, foliageR);

        // Flowers
        const createFlower = (x, z, stemColor = 0x22c55e, petalColor = 0xf43f5e) => {
            const flower = new THREE.Group();
            flower.position.set(x, -1.5, z);
            scene.add(flower);

            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), new THREE.MeshStandardMaterial({ color: stemColor }));
            stem.position.y = 0.11;
            flower.add(stem);

            const center = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
            center.position.y = 0.22;
            flower.add(center);

            const petalsGroup = new THREE.Group();
            petalsGroup.position.y = 0.22;
            flower.add(petalsGroup);

            const pMat = new THREE.MeshStandardMaterial({ color: petalColor });
            for (let i = 0; i < 5; i++) {
                const petal = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pMat);
                const angle = (i / 5) * Math.PI * 2;
                petal.position.set(Math.cos(angle) * 0.045, Math.sin(angle) * 0.02, Math.sin(angle) * 0.04);
                petalsGroup.add(petal);
            }

            return petalsGroup;
        };

        const flowerPetalR1 = createFlower(0.8, -0.7, 0x16a34a, 0xf472b6);
        const flowerPetalR2 = createFlower(-0.6, 0.9, 0x16a34a, 0x38bdf8);
        const flowerPetalR3 = createFlower(1.15, 0.25, 0x16a34a, 0xfb923c);

        // Mushrooms
        const createMushroom = (x, z) => {
            const shroom = new THREE.Group();
            shroom.position.set(x, -1.5, z);
            scene.add(shroom);

            const stem = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 8), whiteMat);
            stem.position.y = 0.07;
            shroom.add(stem);

            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2), redMat);
            cap.position.y = 0.12;
            shroom.add(cap);
        };

        createMushroom(-0.9, -0.4);
        createMushroom(-1.1, -0.2);

        // Letters Pile (next to mailbox post)
        const lettersPileGroup = new THREE.Group();
        lettersPileGroup.position.set(0.55, -1.5, 0.4);
        lettersPileGroup.scale.set(0, 0, 0); 
        scene.add(lettersPileGroup);
        lettersPileRef.current = lettersPileGroup;

        const pileMat1 = new THREE.MeshStandardMaterial({ color: 0xFFC6FF, roughness: 0.3 });
        const pileMat2 = new THREE.MeshStandardMaterial({ color: 0xFDFFB6, roughness: 0.3 });
        const pileMat3 = new THREE.MeshStandardMaterial({ color: 0xBDB2FF, roughness: 0.3 });
        const pGeom = new THREE.BoxGeometry(0.32, 0.2, 0.024);

        const p1 = new THREE.Mesh(pGeom, pileMat1);
        p1.rotation.set(Math.PI / 2, 0, 0.25);
        p1.position.set(0, 0.012, 0);
        
        const p2 = new THREE.Mesh(pGeom, pileMat2);
        p2.rotation.set(Math.PI / 2, 0, -0.2);
        p2.position.set(-0.04, 0.036, 0.02);

        const p3 = new THREE.Mesh(pGeom, pileMat3);
        p3.rotation.set(Math.PI / 2, 0, 0.1);
        p3.position.set(0.03, 0.06, -0.01);

        lettersPileGroup.add(p1, p2, p3);

        // 11. 3D WINDMILL ITEM (Kincir Angin)
        const windmillGroup = new THREE.Group();
        windmillGroup.position.set(1.4, -1.5, -0.8);
        scene.add(windmillGroup);

        const windmillTower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.9, 12), secondaryMat);
        windmillTower.position.y = 0.45;
        windmillGroup.add(windmillTower);

        const windmillCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2), primaryMat);
        windmillCap.position.y = 0.9;
        windmillCap.rotation.x = -Math.PI / 6; 
        windmillGroup.add(windmillCap);

        const bladesGroup = new THREE.Group();
        bladesGroup.position.set(1.4, -0.6, -0.65); 
        scene.add(bladesGroup);
        windmillBladesRef.current = bladesGroup;

        const bladesHub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), darkMat);
        bladesHub.rotation.x = Math.PI / 2;
        bladesGroup.add(bladesHub);

        for (let i = 0; i < 4; i++) {
            const bladePivot = new THREE.Group();
            bladePivot.rotation.z = (i / 4) * Math.PI * 2;

            const stick = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.42, 0.008), darkMat);
            stick.position.y = 0.21;
            bladePivot.add(stick);

            const sail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.28, 0.002), whiteMat);
            sail.position.set(0.038, 0.24, 0.002);
            bladePivot.add(sail);

            bladesGroup.add(bladePivot);
        }

        // 12. WOODEN FENCE
        const fenceGroup = new THREE.Group();
        scene.add(fenceGroup);

        const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.9 });
        const fencePostGeom = new THREE.BoxGeometry(0.035, 0.35, 0.035);
        const fenceRailGeom = new THREE.BoxGeometry(0.65, 0.025, 0.015);

        const postX = [-1.15, -0.58, 0, 0.58, 1.15];
        postX.forEach(x => {
            const pMesh = new THREE.Mesh(fencePostGeom, fenceMat);
            pMesh.position.set(x, -1.375, -1.1);
            fenceGroup.add(pMesh);
        });

        for (let i = 0; i < 4; i++) {
            const midX = (postX[i] + postX[i+1]) / 2;
            const rail1 = new THREE.Mesh(fenceRailGeom, fenceMat);
            rail1.position.set(midX, -1.28, -1.1);
            const rail2 = new THREE.Mesh(fenceRailGeom, fenceMat);
            rail2.position.set(midX, -1.42, -1.1);
            fenceGroup.add(rail1, rail2);
        }

        // 13. ANIMATED BUTTERFLY 3D
        const butterflyGroup = new THREE.Group();
        butterflyGroup.position.set(0, 0.2, 0);
        scene.add(butterflyGroup);
        butterflyGroupRef.current = butterflyGroup;

        const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.07, 8), darkMat);
        butterflyGroup.add(bBody);

        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.002), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
        wingL.position.set(-0.026, 0.01, 0);
        wingL.rotation.y = 0.2;
        butterflyGroup.add(wingL);
        butterflyWingLRef.current = wingL;

        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.002), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
        wingR.position.set(0.026, 0.01, 0);
        wingR.rotation.y = -0.2;
        butterflyGroup.add(wingR);
        butterflyWingRRef.current = wingR;

        // 14. Background Magic Particles
        const particlesGroup = new THREE.Group();
        scene.add(particlesGroup);

        const pColors = [0xFDFFB6, 0xCAFFBF, 0xFFC6FF, 0x38bdf8];
        for (let i = 0; i < 9; i++) {
            const pMesh = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.028 + Math.random() * 0.018, 0),
                new THREE.MeshBasicMaterial({
                    color: pColors[i % pColors.length],
                    transparent: true,
                    opacity: 0.65
                })
            );
            pMesh.position.set(
                (Math.random() - 0.5) * 3.8,
                -1.0 + Math.random() * 3.2,
                -1.6 + Math.random() * 1.8
            );
            particlesGroup.add(pMesh);
            particleMeshesRef.current.push({
                mesh: pMesh,
                speed: 0.12 + Math.random() * 0.22,
                rotSpeed: 0.4 + Math.random() * 1.2,
                baseX: pMesh.position.x
            });
        }

        // 15. Background Clouds
        const createCloud = (x, y, z, scale = 1) => {
            const cloudGroup = new THREE.Group();
            cloudGroup.position.set(x, y, z);
            cloudGroup.scale.set(scale, scale, scale);

            const mSphere = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), cloudMat);
            cloudGroup.add(mSphere);

            const lSphere = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), cloudMat);
            lSphere.position.set(-0.25, -0.05, 0);
            cloudGroup.add(lSphere);

            const rSphere = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), cloudMat);
            rSphere.position.set(0.25, -0.05, 0);
            cloudGroup.add(rSphere);

            scene.add(cloudGroup);
            cloudsRef.current.push({
                group: cloudGroup,
                speed: 0.05 + Math.random() * 0.05,
                baseX: x
            });
        };

        createCloud(-2.2, 1.2, -2, 0.85);
        createCloud(1.8, 0.9, -1.8, 0.7);
        createCloud(-0.8, -1.1, -1.5, 0.6);

        // 16. Raycasting
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();

        const handleCanvasPointerMove = (e) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        };

        const handleCanvasTouchMove = (e) => {
            if (e.touches && e.touches[0]) {
                const rect = renderer.domElement.getBoundingClientRect();
                pointer.x = ((e.touches[0].clientX - rect.left) / rect.width) * 2 - 1;
                pointer.y = -((e.touches[0].clientY - rect.top) / rect.height) * 2 + 1;
            }
        };

        const handleCanvasClick = () => {
            raycaster.setFromCamera(pointer, camera);
            const intersects = raycaster.intersectObjects(envelopeMeshesRef.current, true);

            if (intersects.length > 0) {
                let current = intersects[0].object;
                while (current && current.parent !== envelopesGroup) {
                    current = current.parent;
                }
                if (current && current.userData) {
                    onSelectMessage(current.userData.index);
                }
            }
        };

        renderer.domElement.addEventListener('mousemove', handleCanvasPointerMove);
        renderer.domElement.addEventListener('touchmove', handleCanvasTouchMove);
        renderer.domElement.addEventListener('click', handleCanvasClick);

        // 17. Custom Timer (performance.now() timer implementation)
        let startTime = performance.now();
        let prevTime = performance.now();

        const animate = () => {
            requestAnimationFrame(animate);

            // Calculate elapsedTime and delta smoothly
            const currentTime = performance.now();
            const elapsedTime = (currentTime - startTime) * 0.001;
            const delta = Math.min((currentTime - prevTime) * 0.001, 0.1); 
            prevTime = currentTime;

            // Handle cinematic camera positioning based on welcome / reading states
            const targetCamPos = new THREE.Vector3();
            const targetLookAt = new THREE.Vector3();

            const aspect = camera.aspect || 1;
            const zoomFactor = aspect < 1 ? Math.min(1.4, 1.15 / aspect) : 1.0;

            if (targetReadingIndex.current !== null) {
                targetCamPos.set(0, 0.62 * (aspect < 1 ? 1.05 : 1.0), 3.4 * (aspect < 1 ? Math.min(1.25, 1.1 / aspect) : 1.0));
                targetLookAt.set(0, 0.38, 1.8);
            } else if (targetState.current === 'welcome') {
                // Compose mailbox slightly higher to avoid bottom overlay card
                targetCamPos.set(0, 0.95, 3.8 * zoomFactor);
                targetLookAt.set(0, 0.22, 0.5);
            } else if (targetState.current === 'wake') {
                // Wide stable camera for the backflip animation
                targetCamPos.set(0, 1.1, 5.2 * zoomFactor);
                targetLookAt.set(0, 0.1, 0);
            } else {
                targetCamPos.set(mouse.current.x * 0.2, 1.1 + mouse.current.y * 0.15, 5.2 * zoomFactor);
                targetLookAt.set(mouse.current.x * 0.15, 0.1 + mouse.current.y * 0.12, 0);
            }

            camera.position.lerp(targetCamPos, 0.08);
            
            // Rumble during search state
            if (targetState.current === 'searching') {
                camera.position.x += (Math.random() - 0.5) * 0.025;
                camera.position.y += (Math.random() - 0.5) * 0.025;
            }

            currentLookAtRef.current.lerp(targetLookAt, 0.08);
            camera.lookAt(currentLookAtRef.current);

            // Lid and Flag rotations
            let targetLid = 0;
            let targetFlag = 0;

            if (targetState.current === 'found') {
                targetLid = -1.8;
                targetFlag = -Math.PI / 2; 
            } else if (targetState.current === 'empty') {
                targetLid = 0;
                targetFlag = 0; 
            } else if (targetState.current === 'success') {
                targetLid = 0;
                targetFlag = -Math.PI / 2; 
            } else if (targetState.current === 'wake') {
                targetLid = -1.8;
                // Spin flag continuously during wake state!
                animState.current.flagRotation -= 12 * delta;
            } else {
                targetLid = 0;
                targetFlag = 0;
            }

            animState.current.lidRotation += (targetLid - animState.current.lidRotation) * 0.12;
            if (targetState.current !== 'wake') {
                animState.current.flagRotation += (targetFlag - animState.current.flagRotation) * 0.12;
            }

            if (doorPivotRef.current) doorPivotRef.current.rotation.x = animState.current.lidRotation;
            if (flagPivotRef.current) flagPivotRef.current.rotation.z = animState.current.flagRotation;

            // Eye Tracking / Closed Sleeping eyes
            if (targetState.current === 'welcome') {
                // Closed eyes
                if (eyeLRef.current) eyeLRef.current.scale.y = 0.04;
                if (eyeRRef.current) eyeRRef.current.scale.y = 0.04;
                if (pupilLRef.current) pupilLRef.current.scale.set(0, 0, 0);
                if (pupilRRef.current) pupilRRef.current.scale.set(0, 0, 0);
                if (browLRef.current) {
                    browLRef.current.rotation.z = 0.05;
                    browLRef.current.position.y = 0.11;
                }
                if (browRRef.current) {
                    browRRef.current.rotation.z = -0.05;
                    browRRef.current.position.y = 0.11;
                }
                if (mouthRef.current) {
                    // Small sleeping snore mouth
                    mouthRef.current.rotation.z = Math.PI;
                    mouthRef.current.scale.set(0.65, 0.4, 1.0);
                }
            } else if (targetState.current === 'wake') {
                // Surprised eyes (wide open)
                if (eyeLRef.current) eyeLRef.current.scale.y = 1.3;
                if (eyeRRef.current) eyeRRef.current.scale.y = 1.3;
                if (pupilLRef.current) pupilLRef.current.scale.set(1.2, 1.2, 0.2);
                if (pupilRRef.current) pupilRRef.current.scale.set(1.2, 1.2, 0.2);
                if (browLRef.current) {
                    browLRef.current.rotation.z = -0.2;
                    browLRef.current.position.y = 0.18;
                }
                if (browRRef.current) {
                    browRRef.current.rotation.z = 0.2;
                    browRRef.current.position.y = 0.18;
                }
                if (mouthRef.current) {
                    // Open surprised mouth (O shape)
                    mouthRef.current.rotation.z = 0;
                    mouthRef.current.scale.set(0.8, 0.8, 1);
                }
            } else if (targetReadingIndex.current === null) {
                // Normal Eye Tracking awake state
                if (pupilLRef.current) pupilLRef.current.scale.set(1, 1, 0.2);
                if (pupilRRef.current) pupilRRef.current.scale.set(1, 1, 0.2);
                if (mouthRef.current) mouthRef.current.scale.set(1, 1, 1);

                const lookTargetX = mouse.current.x * 0.08;
                const lookTargetY = mouse.current.y * 0.08;
                if (pupilLRef.current) {
                    pupilLRef.current.position.x = -0.22 + lookTargetX;
                    pupilLRef.current.position.y = lookTargetY;
                }
                if (pupilRRef.current) {
                    pupilRRef.current.position.x = 0.22 + lookTargetX;
                    pupilRRef.current.position.y = lookTargetY;
                }
            } else {
                // Look straight at reading letter
                if (pupilLRef.current) pupilLRef.current.scale.set(1, 1, 0.2);
                if (pupilRRef.current) pupilRRef.current.scale.set(1, 1, 0.2);
                if (mouthRef.current) mouthRef.current.scale.set(1, 1, 1);

                if (pupilLRef.current) {
                    pupilLRef.current.position.x += ( -0.22 - pupilLRef.current.position.x ) * 0.1;
                    pupilLRef.current.position.y += ( 0 - pupilLRef.current.position.y ) * 0.1;
                }
                if (pupilRRef.current) {
                    pupilRRef.current.position.x += ( 0.22 - pupilRRef.current.position.x ) * 0.1;
                    pupilRRef.current.position.y += ( 0 - pupilRRef.current.position.y ) * 0.1;
                }
            }

            // Blinking Eyes (Only when not sleeping or waking)
            if (targetState.current !== 'welcome' && targetState.current !== 'wake') {
                animState.current.blinkTimer += delta;
                let eyeScaleY = 1.0;
                if (animState.current.blinkTimer > 3.0) {
                    if (animState.current.blinkTimer < 3.12) {
                        eyeScaleY = 0.05;
                    } else {
                        animState.current.blinkTimer = Math.random() * 0.8;
                    }
                }
                if (eyeLRef.current) eyeLRef.current.scale.y = eyeScaleY;
                if (eyeRRef.current) eyeRRef.current.scale.y = eyeScaleY;
            }

            // Eyebrows and Mouth Expressions
            if (targetState.current !== 'welcome' && targetState.current !== 'wake' && browLRef.current && browRRef.current && mouthRef.current) {
                if (targetState.current === 'empty') {
                    browLRef.current.rotation.z = 0.3;
                    browLRef.current.position.y = 0.15;
                    browRRef.current.rotation.z = -0.3;
                    browRRef.current.position.y = 0.15;
                    mouthRef.current.rotation.z += (0 - mouthRef.current.rotation.z) * 0.15; 
                } else if (targetState.current === 'found' || targetState.current === 'success') {
                    browLRef.current.rotation.z = -0.15;
                    browLRef.current.position.y = 0.16;
                    browRRef.current.rotation.z = 0.15;
                    browRRef.current.position.y = 0.16;
                    mouthRef.current.rotation.z += (Math.PI - mouthRef.current.rotation.z) * 0.15; 
                } else {
                    browLRef.current.rotation.z = 0;
                    browLRef.current.position.y = 0.13;
                    browRRef.current.rotation.z = 0;
                    browRRef.current.position.y = 0.13;
                    mouthRef.current.rotation.z += (Math.PI - mouthRef.current.rotation.z) * 0.15;
                }
            }

            // Sleeping Breathing + Snoring Head Wobble (Welcome State)
            if (mailboxBodyRef.current) {
                if (targetState.current === 'welcome') {
                    // Breathing kembang-kempis sinusoidal scale
                    const breath = 1.0 + Math.sin(elapsedTime * 1.8) * 0.024;
                    mailboxBodyRef.current.scale.set(1.0 / Math.sqrt(breath), breath, 1.0 / Math.sqrt(breath));
                    
                    // Slow head tilt snoring wiggle
                    mailboxBodyRef.current.rotation.z = Math.sin(elapsedTime * 0.9) * 0.015;
                    mailboxBodyRef.current.rotation.y = Math.cos(elapsedTime * 0.9) * 0.01;
                } else if (targetState.current === 'empty') {
                    // Shaking Mailbox (Empty state)
                    animState.current.shakeTime += delta;
                    mailboxBodyRef.current.rotation.y = Math.sin(animState.current.shakeTime * 24) * 0.08;
                    mailboxBodyRef.current.rotation.z = Math.cos(animState.current.shakeTime * 20) * 0.03;
                } else {
                    mailboxBodyRef.current.rotation.y += (0 - mailboxBodyRef.current.rotation.y) * 0.12;
                    mailboxBodyRef.current.rotation.z += (0 - mailboxBodyRef.current.rotation.z) * 0.12;
                }
            }

            // Bounce & COMPLETE 3D BACKFLIP Spin (Success / Wake state)
            if (mailboxBodyRef.current && targetState.current !== 'welcome') {
                if (targetState.current === 'success' || targetState.current === 'wake') {
                    if (animState.current.bounceTime === 0) {
                        animState.current.bounceTime = elapsedTime;
                    }
                    const diff = elapsedTime - animState.current.bounceTime;
                    if (diff < 1.8) {
                        mailboxBodyRef.current.position.y = Math.abs(Math.sin(diff * Math.PI * 1.5)) * 0.55;
                        mailboxBodyRef.current.rotation.x = -diff * Math.PI * 1.1; 
                        mailboxBodyRef.current.rotation.y = diff * Math.PI * 1.1;
                        
                        const scaleScale = 1.0 + Math.sin(diff * Math.PI * 3.0) * 0.14;
                        mailboxBodyRef.current.scale.set(1.0 / Math.sqrt(scaleScale), scaleScale, 1.0 / Math.sqrt(scaleScale));
                    } else {
                        mailboxBodyRef.current.position.y = 0;
                        mailboxBodyRef.current.rotation.x = 0;
                        mailboxBodyRef.current.rotation.y = 0;
                        mailboxBodyRef.current.scale.set(1, 1, 1);
                    }
                } else {
                    animState.current.bounceTime = 0;
                    mailboxBodyRef.current.position.y += (0 - mailboxBodyRef.current.position.y) * 0.15;
                    mailboxBodyRef.current.rotation.x += (0 - mailboxBodyRef.current.rotation.x) * 0.15;
                    mailboxBodyRef.current.scale.x += (1 - mailboxBodyRef.current.scale.x) * 0.15;
                    mailboxBodyRef.current.scale.y += (1 - mailboxBodyRef.current.scale.y) * 0.15;
                    mailboxBodyRef.current.scale.z += (1 - mailboxBodyRef.current.scale.z) * 0.15;
                }
            }

            // Swaying Tree Animation
            if (treeGroupRef.current) {
                treeGroupRef.current.rotation.z = Math.sin(elapsedTime * 1.2) * 0.038;
                treeGroupRef.current.rotation.x = Math.cos(elapsedTime * 0.8) * 0.015;
            }

            // Swaying Windmill Blades
            if (windmillBladesRef.current) {
                windmillBladesRef.current.rotation.z += 0.8 * delta;
            }

            // Flapping Butterfly & Flight Trajectory
            if (butterflyGroupRef.current && butterflyWingLRef.current && butterflyWingRRef.current) {
                const flyRadius = 1.1;
                const flySpeed = 1.2;
                const theta = elapsedTime * flySpeed;
                
                butterflyGroupRef.current.position.set(
                    Math.cos(theta) * flyRadius - 0.25,
                    0.25 + Math.sin(elapsedTime * 4.5) * 0.16,
                    Math.sin(theta) * flyRadius - 0.2
                );
                butterflyGroupRef.current.rotation.y = -theta + Math.PI / 2;

                const flap = Math.sin(elapsedTime * 32) * 0.8;
                butterflyWingLRef.current.rotation.y = flap + 0.2;
                butterflyWingRRef.current.rotation.y = -flap - 0.2;
            }

            // Animate background clouds
            cloudsRef.current.forEach(cloud => {
                cloud.group.position.x += cloud.speed * delta;
                cloud.group.position.y = cloud.group.position.y + Math.sin(elapsedTime * 1.5 + cloud.speed) * 0.08 * delta;
                if (cloud.group.position.x > 3.8) {
                    cloud.group.position.x = -3.8;
                }
            });

            // Animate background stars
            particleMeshesRef.current.forEach(p => {
                p.mesh.position.y += p.speed * delta;
                p.mesh.rotation.x += p.rotSpeed * delta;
                p.mesh.rotation.y += p.rotSpeed * delta;
                p.mesh.position.x = p.baseX + Math.sin(elapsedTime * 1.5 + p.speed) * 0.08;
                
                if (p.mesh.position.y > 2.0) {
                    p.mesh.position.y = -1.2;
                }
            });

            // Spin flower petals
            if (flowerPetalR1) flowerPetalR1.rotation.y += 0.4 * delta;
            if (flowerPetalR2) flowerPetalR2.rotation.y -= 0.5 * delta;
            if (flowerPetalR3) flowerPetalR3.rotation.y += 0.3 * delta;

            // Letters pile dynamic scaling
            if (lettersPileRef.current) {
                const targetPileScale = hasMore ? 1.0 : 0.0;
                const currentScale = lettersPileRef.current.scale.x;
                const nextScale = currentScale + (targetPileScale - currentScale) * 0.1;
                lettersPileRef.current.scale.set(nextScale, nextScale, nextScale);
                if (pileShadowRef.current) {
                    pileShadowRef.current.scale.set(nextScale, nextScale, nextScale);
                }
            }

            // Raycast check & dynamic positions
            raycaster.setFromCamera(pointer, camera);
            const intersects = raycaster.intersectObjects(envelopeMeshesRef.current, true);

            envelopeMeshesRef.current.forEach((env) => {
                const ud = env.userData;

                if (targetReadingIndex.current === ud.index) {
                    // Zoom In Focus
                    const readingPos = new THREE.Vector3(0, 0.36, 1.95);
                    env.position.lerp(readingPos, 0.12);
                    
                    env.rotation.x += (0.05 - env.rotation.x) * 0.12;
                    env.rotation.y += (0 - env.rotation.y) * 0.12;
                    env.rotation.z += (0 - env.rotation.z) * 0.12;
                    
                    env.scale.lerp(new THREE.Vector3(1.3, 1.3, 1.3), 0.12);

                    // Slide out letter sheet
                    if (ud.letterSheet) {
                        ud.letterSheet.position.y += (0.28 - ud.letterSheet.position.y) * 0.12;
                        ud.letterSheet.scale.y += (1.0 - ud.letterSheet.scale.y) * 0.12;
                    }
                    if (ud.wingL) ud.wingL.scale.lerp(new THREE.Vector3(0, 0, 0), 0.12);
                    if (ud.wingR) ud.wingR.scale.lerp(new THREE.Vector3(0, 0, 0), 0.12);

                } else if (targetReadingIndex.current !== null) {
                    // Hide other envelopes
                    env.scale.lerp(new THREE.Vector3(0, 0, 0), 0.18);
                    
                    if (ud.letterSheet) {
                        ud.letterSheet.position.y += (0 - ud.letterSheet.position.y) * 0.15;
                        ud.letterSheet.scale.y += (0.01 - ud.letterSheet.scale.y) * 0.15;
                    }
                } else {
                    // Normal Floating Mode
                    let isHovered = false;
                    if (intersects.length > 0) {
                        let current = intersects[0].object;
                        while (current && current.parent !== envelopesGroup) {
                            current = current.parent;
                        }
                        if (current === env) {
                            isHovered = true;
                        }
                    }

                    ud.isHovered = isHovered;
                    const targetScale = isHovered ? 1.3 : 1.0;
                    ud.scaleVal += (targetScale - ud.scaleVal) * 0.15;
                    env.scale.set(ud.scaleVal, ud.scaleVal, ud.scaleVal);

                    // Float
                    const targetPos = new THREE.Vector3(
                        ud.baseX,
                        ud.baseY + Math.sin(elapsedTime * ud.floatSpeed + ud.randomOffset) * 0.12,
                        ud.baseZ
                    );
                    env.position.lerp(targetPos, 0.08);

                    // Spin
                    env.rotation.y = elapsedTime * ud.rotSpeed + ud.randomOffset;
                    env.rotation.z = Math.sin(elapsedTime * 0.4) * 0.08;
                    env.rotation.x = Math.sin(elapsedTime * 0.2) * 0.05;

                    // Interactive Wiggle on Hover
                    if (isHovered) {
                        env.rotation.z += Math.sin(elapsedTime * 15) * 0.04;
                    }

                    // Wings scale & flap
                    if (ud.wingL) ud.wingL.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
                    if (ud.wingR) ud.wingR.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);

                    if (ud.wingL && ud.wingR) {
                        const flap = Math.sin(elapsedTime * 13 + ud.randomOffset) * 0.45;
                        ud.wingL.rotation.z = flap - 0.2;
                        ud.wingR.rotation.z = -flap + 0.2;
                    }

                    if (ud.letterSheet) {
                        ud.letterSheet.position.y += (0 - ud.letterSheet.position.y) * 0.12;
                        ud.letterSheet.scale.y += (0.01 - ud.letterSheet.scale.y) * 0.12;
                    }
                }
            });

            // Snoring "Zzz" 3D Particles melayang (Welcome State)
            if (targetState.current === 'welcome') {
                animState.current.zzzTimer += delta;
                if (animState.current.zzzTimer > 1.1) {
                    animState.current.zzzTimer = 0;

                    // Assemble a 3D letter "Z" mesh using 3 boxes
                    const createZMesh = () => {
                        const zGroup = new THREE.Group();
                        const zMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.8 });
                        
                        const barGeom = new THREE.BoxGeometry(0.08, 0.016, 0.008);
                        const top = new THREE.Mesh(barGeom, zMat);
                        top.position.y = 0.04;
                        
                        const bot = new THREE.Mesh(barGeom, zMat);
                        bot.position.y = -0.04;
                        
                        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.1, 0.008), zMat);
                        diag.rotation.z = -Math.PI / 4;
                        
                        zGroup.add(top, bot, diag);
                        return zGroup;
                    };

                    const zMesh = createZMesh();
                    // Spawn from the top of the mailbox
                    zMesh.position.set(0.05 + (Math.random() - 0.5) * 0.1, 0.95, 0.65);
                    scene.add(zMesh);

                    zzzParticlesRef.current.push({
                        mesh: zMesh,
                        vy: 0.6 + Math.random() * 0.3,
                        vx: 0.15 + (Math.random() - 0.5) * 0.1,
                        life: 1.0,
                        randomOffset: Math.random() * 100
                    });
                }
            } else {
                animState.current.zzzTimer = 0;
            }

            // Wake-up Star & Smoke Burst (Surprised particles explosion)
            if (targetState.current === 'wake') {
                if (!animState.current.wakeBurstDone) {
                    animState.current.wakeBurstDone = true;
                    
                    const particleColors = [0xFBBF24, 0xFDFFB6, 0x38bdf8, 0xffffff, 0xE879F9];
                    for (let i = 0; i < 25; i++) {
                        const isStar = Math.random() > 0.45;
                        const geom = isStar 
                            ? new THREE.OctahedronGeometry(0.035 + Math.random() * 0.035, 0)
                            : new THREE.SphereGeometry(0.03 + Math.random() * 0.025, 8, 8);
                            
                        const mat = new THREE.MeshBasicMaterial({
                            color: particleColors[Math.floor(Math.random() * particleColors.length)],
                            transparent: true,
                            opacity: 0.95
                        });
                        
                        const mesh = new THREE.Mesh(geom, mat);
                        // Spawn from the top of the mailbox
                        mesh.position.set(
                            (Math.random() - 0.5) * 0.2,
                            0.75 + (Math.random() - 0.5) * 0.25,
                            0.65
                        );
                        
                        scene.add(mesh);
                        
                        confettiRef.current.push({
                            mesh: mesh,
                            vx: (Math.random() - 0.5) * 2.2,
                            vy: 1.5 + Math.random() * 2.5,
                            vz: (Math.random() - 0.5) * 1.5,
                            rotX: Math.random() * 10,
                            rotY: Math.random() * 10,
                            rotZ: Math.random() * 10,
                            life: 1.0
                        });
                    }
                }
            } else {
                animState.current.wakeBurstDone = false;
            }

            // Update Zzz particles
            zzzParticlesRef.current.forEach((z, idx) => {
                z.mesh.position.y += z.vy * delta;
                z.mesh.position.x += Math.sin(elapsedTime * 3.0 + z.randomOffset) * 0.25 * delta;
                z.mesh.position.z -= 0.12 * delta;

                z.mesh.rotation.y += 0.8 * delta;
                z.mesh.rotation.z += 0.4 * delta;

                z.life -= 0.24 * delta; // last 4 seconds
                z.mesh.scale.set(z.life, z.life, z.life);

                z.mesh.children.forEach(child => {
                    if (child.material) child.material.opacity = z.life * 0.75;
                });

                if (z.life <= 0) {
                    scene.remove(z.mesh);
                    z.mesh.traverse(child => {
                        if (child.isMesh) {
                            child.geometry.dispose();
                            child.material.dispose();
                        }
                    });
                    zzzParticlesRef.current.splice(idx, 1);
                }
            });

            // Crying tears falling down (Empty state)
            if (targetState.current === 'empty') {
                animState.current.tearTimer += delta;
                if (animState.current.tearTimer > 0.35) {
                    animState.current.tearTimer = 0;
                    
                    const createTear = (x) => {
                        const tear = new THREE.Mesh(
                            new THREE.SphereGeometry(0.024, 8, 8),
                            new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.85 })
                        );
                        tear.position.set(x + (Math.random() - 0.5) * 0.04, 0.8, 0.81);
                        scene.add(tear);
                        tearsRef.current.push({
                            mesh: tear,
                            vy: 1.3 + Math.random() * 0.4,
                            vx: (x < 0 ? -0.12 : 0.12) + (Math.random() - 0.5) * 0.08,
                            life: 1.0
                        });
                    };

                    createTear(-0.22);
                    createTear(0.22);
                }
            }

            // Update tears positions
            tearsRef.current.forEach((tear, idx) => {
                tear.mesh.position.y -= tear.vy * delta;
                tear.mesh.position.x += tear.vx * delta;
                tear.mesh.position.z += 0.22 * delta;
                
                tear.life -= 1.85 * delta;
                tear.mesh.scale.set(tear.life, tear.life, tear.life);
                
                if (tear.life <= 0) {
                    scene.remove(tear.mesh);
                    tear.mesh.geometry.dispose();
                    tear.mesh.material.dispose();
                    tearsRef.current.splice(idx, 1);
                }
            });

            // Confetti explosion (Success state)
            if (targetState.current === 'success') {
                animState.current.confettiTimer += delta;
                if (animState.current.confettiTimer < 1.4 && Math.random() < 0.25 && confettiRef.current.length < 55) {
                    const confettiColors = [0xF97316, 0xD946EF, 0xE879F9, 0xFBBF24, 0x38bdf8, 0x34d399];
                    const randomColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
                    
                    const cMesh = new THREE.Mesh(
                        new THREE.BoxGeometry(0.045, 0.045, 0.005),
                        new THREE.MeshStandardMaterial({
                            color: randomColor,
                            roughness: 0.2,
                            metalness: 0.1,
                            side: THREE.DoubleSide
                        })
                    );
                    cMesh.position.set(
                        (Math.random() - 0.5) * 0.6,
                        0.4 + (Math.random() - 0.5) * 0.2,
                        0.76
                    );
                    
                    scene.add(cMesh);
                    confettiRef.current.push({
                        mesh: cMesh,
                        vx: (Math.random() - 0.5) * 2.3,
                        vy: 2.4 + Math.random() * 2.6,
                        vz: (Math.random() - 0.35) * 1.5,
                        rotX: Math.random() * 8,
                        rotY: Math.random() * 8,
                        rotZ: Math.random() * 8,
                        life: 1.0
                    });
                }
            } else {
                animState.current.confettiTimer = 0;
            }

            // Update confetti particles
            confettiRef.current.forEach((cf, idx) => {
                cf.mesh.position.x += cf.vx * delta;
                cf.mesh.position.y += cf.vy * delta;
                cf.mesh.position.z += cf.vz * delta;

                cf.vy -= 4.4 * delta; 
                cf.mesh.rotation.x += cf.rotX * delta;
                cf.mesh.rotation.y += cf.rotY * delta;
                cf.mesh.rotation.z += cf.rotZ * delta;

                cf.life -= 0.65 * delta;
                if (cf.mesh.material) cf.mesh.material.opacity = Math.max(0, cf.life);

                if (cf.life <= 0) {
                    scene.remove(cf.mesh);
                    cf.mesh.geometry.dispose();
                    cf.mesh.material.dispose();
                    confettiRef.current.splice(idx, 1);
                }
            });

            renderer.render(scene, camera);
        };

        animate();

        // 18. Resize Observer for dynamic container changes (smooth transitions)
        const resizeObserver = new ResizeObserver(() => {
            if (!mountRef.current) return;
            const w = mountRef.current.clientWidth;
            const h = mountRef.current.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
        
        if (mountRef.current) {
            resizeObserver.observe(mountRef.current);
        }

        // 19. Cleanup
        return () => {
            resizeObserver.disconnect();
            if (renderer.domElement && renderer.domElement.parentNode) {
                renderer.domElement.parentNode.removeChild(renderer.domElement);
            }
            renderer.dispose();

            tearsRef.current.forEach(t => {
                scene.remove(t.mesh);
                t.mesh.geometry.dispose();
                t.mesh.material.dispose();
            });
            confettiRef.current.forEach(c => {
                scene.remove(c.mesh);
                c.mesh.geometry.dispose();
                c.mesh.material.dispose();
            });
            cloudsRef.current.forEach(c => {
                scene.remove(c.group);
                c.group.traverse(node => {
                    if (node.isMesh) {
                        node.geometry.dispose();
                        node.material.dispose();
                    }
                });
            });
            particleMeshesRef.current.forEach(p => {
                scene.remove(p.mesh);
                p.mesh.geometry.dispose();
                p.mesh.material.dispose();
            });
            zzzParticlesRef.current.forEach(z => {
                scene.remove(z.mesh);
                z.mesh.traverse(child => {
                    if (child.isMesh) {
                        child.geometry.dispose();
                        child.material.dispose();
                    }
                });
            });

            scene.remove(flowerPetalR1.parent);
            flowerPetalR1.parent.traverse(node => {
                if (node.isMesh) {
                    node.geometry.dispose();
                    node.material.dispose();
                }
            });
            scene.remove(flowerPetalR2.parent);
            flowerPetalR2.parent.traverse(node => {
                if (node.isMesh) {
                    node.geometry.dispose();
                    node.material.dispose();
                }
            });
            scene.remove(flowerPetalR3.parent);
            flowerPetalR3.parent.traverse(node => {
                if (node.isMesh) {
                    node.geometry.dispose();
                    node.material.dispose();
                }
            });

            scene.traverse(node => {
                if (node.isGroup && node !== scene) {
                    node.traverse(subNode => {
                        if (subNode.isMesh) {
                            subNode.geometry.dispose();
                            subNode.material.dispose();
                        }
                    });
                }
            });

            mailboxGroup.traverse(node => {
                if (node.isMesh) {
                    node.geometry.dispose();
                    if (Array.isArray(node.material)) {
                        node.material.forEach(m => m.dispose());
                    } else {
                        node.material.dispose();
                    }
                }
            });

            while (envelopesGroup.children.length > 0) {
                const child = envelopesGroup.children[0];
                envelopesGroup.remove(child);
                child.traverse(node => {
                    if (node.isMesh) {
                        node.geometry.dispose();
                        node.material.dispose();
                    }
                });
            }
        };
    }, []); // RUN ONCE ON MOUNT

    return (
        <div 
            ref={mountRef} 
            className="w-full h-full cursor-grab active:cursor-grabbing relative overflow-hidden"
            style={{ minHeight: '100%', height: '100%' }}
        />
    );
}

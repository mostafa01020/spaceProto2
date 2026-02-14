const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0015);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 30, 90);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0x555555);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 1.5, 300);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const starGeo = new THREE.BufferGeometry();
const starCount = 8000;
const starPos = new Float32Array(starCount * 3);
for(let i=0; i<starCount*3; i++) {
    starPos[i] = (Math.random() - 0.5) * 600;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ size: 0.2, color: 0xffffff, transparent: true, opacity: 0.8 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

const planets = [];
const planetGroup = new THREE.Group();
scene.add(planetGroup);

function createPlanet(size, color, orbitRadius, speed, startAngle, name, desc) {
    const geometry = new THREE.SphereGeometry(size, 64, 64);
    const material = new THREE.MeshStandardMaterial({ 
        color: color, 
        roughness: 0.6,
        metalness: 0.4,
        emissive: color,
        emissiveIntensity: 0.2
    });
    const planet = new THREE.Mesh(geometry, material);
    
    const glowGeo = new THREE.SphereGeometry(size + 1, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.1, side: THREE.BackSide });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    planet.add(glow);

    planet.userData = { 
        name: name, 
        desc: desc,
        orbitRadius: orbitRadius,
        speed: speed,
        angle: startAngle,
        yOffset: (Math.random() - 0.5) * 10,
        isStatic: false 
    };

    planet.position.x = Math.cos(startAngle) * orbitRadius;
    planet.position.z = Math.sin(startAngle) * orbitRadius;
    planet.position.y = planet.userData.yOffset;

    planetGroup.add(planet);
    planets.push(planet);
}

createPlanet(8, 0xff0055, 35, 0.005, 0, "About Me", "أنا مصمم ومطور ويب. أحول الأكواد المعقدة إلى واجهات بسيطة وجميلة.");
createPlanet(10, 0x00d2ff, 60, 0.003, 2, "Projects", "تصفح مشاريعي: متاجر إلكترونية، وتطبيقات تفاعلية.");
createPlanet(7, 0x00ff00, 85, 0.002, 4, "Contact", "هل لديك فكرة مشروع؟ تواصل معي لنتحدث في التفاصيل.");


function createProgrammerStar() {
    const progGeo = new THREE.SphereGeometry(15, 64, 64);
    const progMat = new THREE.MeshStandardMaterial({
        color: 0xffd700, 
        emissive: 0xff6600, 
        emissiveIntensity: 1.5,
        roughness: 0.2
    });
    const programmerStar = new THREE.Mesh(progGeo, progMat);

    const glowGeo = new THREE.SphereGeometry(20, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ 
        color: 0xffaa00, 
        transparent: true, 
        opacity: 0.3, 
        side: THREE.BackSide 
    });
    programmerStar.add(new THREE.Mesh(glowGeo, glowMat));

    const starLight = new THREE.PointLight(0xffaa00, 2, 150);
    programmerStar.add(starLight);

    programmerStar.position.set(130, 50, -120);

    programmerStar.userData = {
        name: "المبرمج",
        desc: "نجم متوهج وسط كواكب المهندسين",
        isStatic: true 
    };

    scene.add(programmerStar);
    planets.push(programmerStar); 
}

createProgrammerStar();


const meteors = [];
function createMeteor() {
    const geometry = new THREE.CylinderGeometry(0, 0.1, 25, 8); 
    geometry.rotateZ(Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ color: 0xaaddff, transparent: true, opacity: 0.6 });
    const meteor = new THREE.Mesh(geometry, material);
    resetMeteor(meteor);
    scene.add(meteor);
    meteors.push(meteor);
}
function resetMeteor(meteor) {
    meteor.position.x = -150 - Math.random() * 100; 
    meteor.position.y = (Math.random() - 0.5) * 80;
    meteor.position.z = (Math.random() - 0.5) * 60; 
    meteor.userData = { speed: 0.5 + Math.random() * 1.5, angle: (Math.random() - 0.5) * 0.1 };
    meteor.rotation.z = meteor.userData.angle;
}
for(let i=0; i<15; i++) createMeteor();


const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let currentTarget = null;
let isAnimating = false;

const uiOverlay = document.getElementById('content-overlay');
const uiTitle = document.getElementById('title');
const uiDesc = document.getElementById('description');
const backBtn = document.getElementById('back-btn');

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('click', () => {
    if (currentTarget || isAnimating) return;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planets);

    if (intersects.length > 0) {
        focusOnPlanet(intersects[0].object);
    }
});

function focusOnPlanet(planet) {
    currentTarget = planet;
    isAnimating = true;

    uiTitle.innerText = planet.userData.name;
    uiDesc.innerText = planet.userData.desc;

    const distMult = planet.userData.isStatic ? 4.0 : 3.5;
    const offsetZ = planet.geometry.parameters.radius * distMult; 
    const offsetX = planet.geometry.parameters.radius * 1.5;

    gsap.to(camera.position, {
        x: planet.position.x + offsetX, 
        y: planet.position.y + 5,
        z: planet.position.z + offsetZ,
        duration: 2,
        ease: "power2.inOut",
        onUpdate: () => camera.lookAt(planet.position),
        onComplete: () => {
            isAnimating = false;
            uiOverlay.style.display = 'block';
            gsap.to(uiOverlay, { opacity: 1, duration: 0.5 });
        }
    });
}

backBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isAnimating) return;
    isAnimating = true;

    gsap.to(uiOverlay, { 
        opacity: 0, 
        duration: 0.3, 
        onComplete: () => {
            uiOverlay.style.display = 'none';
            gsap.to(camera.position, {
                x: 0, y: 30, z: 90,
                duration: 1.5,
                ease: "power2.inOut",
                onUpdate: () => camera.lookAt(0, 0, 0),
                onComplete: () => {
                    currentTarget = null;
                    isAnimating = false;
                }
            });
        }
    });
});

function animate() {
    requestAnimationFrame(animate);

    stars.rotation.y += 0.0001;

    meteors.forEach(m => {
        m.position.x += m.userData.speed; 
        m.position.y -= m.userData.angle; 
        if(m.position.x > 150) resetMeteor(m);
    });

    if (!currentTarget) {
        
        planets.forEach(p => {
            p.rotation.y += 0.005;

            if (p.userData.isStatic === false) {
                p.userData.angle += p.userData.speed;

                p.position.x = Math.cos(p.userData.angle) * p.userData.orbitRadius;
                p.position.z = Math.sin(p.userData.angle) * p.userData.orbitRadius;
            }
        });

        if(!isAnimating) {
            camera.position.x += (mouse.x * 5 - camera.position.x) * 0.05;
            camera.position.y += (30 + mouse.y * 5 - camera.position.y) * 0.05;
            camera.lookAt(0, 0, 0);
        }

    } else {
        currentTarget.rotation.y += 0.002;
    }

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
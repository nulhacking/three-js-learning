import * as THREE from "three";
import * as CANNON from "cannon-es";

export class World {
  constructor(scene, physicsWorld) {
    this.scene = scene;
    this.physicsWorld = physicsWorld;
    this.dynamicObjects = [];

    this.createLighting();
    this.createGround();
    this.createWalls();
    this.createRamps();
    this.createObstacles();
    this.createBoxPiles();
    this.createPillars();
    this.createTextSigns();
    this.createTrees();
    this.createRing();
  }

  createLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    const directional = new THREE.DirectionalLight(0xffffff, 1.0);
    directional.position.set(30, 50, 30);
    directional.castShadow = true;
    directional.shadow.mapSize.set(2048, 2048);
    directional.shadow.camera.left = -60;
    directional.shadow.camera.right = 60;
    directional.shadow.camera.top = 60;
    directional.shadow.camera.bottom = -60;
    directional.shadow.camera.near = 0.5;
    directional.shadow.camera.far = 150;
    this.scene.add(directional);

    const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x556633, 0.4);
    this.scene.add(hemisphereLight);
  }

  createGround() {
    const groundGeom = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x7ec850,
      roughness: 0.9,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x555555,
      roughness: 0.8,
    });

    const roads = [
      { w: 8, h: 100, x: 0, z: 0, rot: 0 },
      { w: 8, h: 80, x: 0, z: 0, rot: Math.PI / 2 },
      { w: 8, h: 60, x: 25, z: -15, rot: Math.PI / 4 },
    ];

    roads.forEach((r) => {
      const geom = new THREE.PlaneGeometry(r.w, r.h);
      const road = new THREE.Mesh(geom, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.rotation.z = r.rot;
      road.position.set(r.x, 0.01, r.z);
      road.receiveShadow = true;
      this.scene.add(road);

      const lineGeom = new THREE.PlaneGeometry(0.2, r.h - 2);
      const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const centerLine = new THREE.Mesh(lineGeom, lineMat);
      centerLine.rotation.x = -Math.PI / 2;
      centerLine.rotation.z = r.rot;
      centerLine.position.set(r.x, 0.02, r.z);
      this.scene.add(centerLine);
    });

    const groundShape = new CANNON.Plane();
    const groundBody = new CANNON.Body({
      mass: 0,
      shape: groundShape,
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.physicsWorld.addBody(groundBody);
  }

  createWalls() {
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      roughness: 0.7,
    });

    const walls = [
      { x: 0, z: -50, w: 100, h: 3, d: 1, ry: 0 },
      { x: 0, z: 50, w: 100, h: 3, d: 1, ry: 0 },
      { x: -50, z: 0, w: 1, h: 3, d: 100, ry: 0 },
      { x: 50, z: 0, w: 1, h: 3, d: 100, ry: 0 },
    ];

    walls.forEach((w) => {
      const geom = new THREE.BoxGeometry(w.w, w.h, w.d);
      const mesh = new THREE.Mesh(geom, wallMat);
      mesh.position.set(w.x, w.h / 2, w.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const shape = new CANNON.Box(
        new CANNON.Vec3(w.w / 2, w.h / 2, w.d / 2)
      );
      const body = new CANNON.Body({ mass: 0, shape });
      body.position.set(w.x, w.h / 2, w.z);
      this.physicsWorld.addBody(body);
    });
  }

  createRamps() {
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xff9900,
      roughness: 0.5,
    });

    const ramps = [
      { x: 15, z: 0, ry: 0 },
      { x: -20, z: 15, ry: Math.PI / 2 },
      { x: 30, z: -25, ry: Math.PI / 4 },
    ];

    ramps.forEach((r) => {
      const geom = new THREE.BoxGeometry(4, 0.3, 8);
      const mesh = new THREE.Mesh(geom, rampMat);
      mesh.position.set(r.x, 0.8, r.z);
      mesh.rotation.x = -0.15;
      mesh.rotation.y = r.ry;
      mesh.castShadow = true;
      this.scene.add(mesh);

      const shape = new CANNON.Box(new CANNON.Vec3(2, 0.15, 4));
      const body = new CANNON.Body({ mass: 0, shape });
      body.position.set(r.x, 0.8, r.z);
      body.quaternion.setFromEuler(-0.15, r.ry, 0);
      this.physicsWorld.addBody(body);
    });
  }

  createObstacles() {
    const colors = [0xff4444, 0x44ff44, 0x4444ff, 0xffff44, 0xff44ff, 0x44ffff];
    const sphereGeom = new THREE.SphereGeometry(0.6, 16, 16);

    for (let i = 0; i < 15; i++) {
      const color = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.3,
        roughness: 0.4,
      });
      const mesh = new THREE.Mesh(sphereGeom, mat);
      const x = (Math.random() - 0.5) * 60;
      const z = (Math.random() - 0.5) * 60;
      mesh.position.set(x, 0.6, z);
      mesh.castShadow = true;
      this.scene.add(mesh);

      const shape = new CANNON.Sphere(0.6);
      const body = new CANNON.Body({ mass: 5, shape });
      body.position.set(x, 0.6, z);
      body.linearDamping = 0.3;
      this.physicsWorld.addBody(body);

      this.dynamicObjects.push({ mesh, body });
    }
  }

  createBoxPiles() {
    const boxColors = [0xe07020, 0xd4a574, 0xb8860b];
    const positions = [
      { x: -10, z: -10 },
      { x: 20, z: 20 },
      { x: -25, z: 25 },
      { x: 35, z: -10 },
    ];

    positions.forEach((pos) => {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3 - row; col++) {
          const size = 1.0;
          const geom = new THREE.BoxGeometry(size, size, size);
          const mat = new THREE.MeshStandardMaterial({
            color: boxColors[row % boxColors.length],
            roughness: 0.7,
          });
          const mesh = new THREE.Mesh(geom, mat);
          const x = pos.x + col * 1.1 - (3 - row) * 0.55 + 0.55;
          const y = row * 1.05 + 0.5;
          const z = pos.z;
          mesh.position.set(x, y, z);
          mesh.castShadow = true;
          this.scene.add(mesh);

          const shape = new CANNON.Box(
            new CANNON.Vec3(size / 2, size / 2, size / 2)
          );
          const body = new CANNON.Body({ mass: 3, shape });
          body.position.set(x, y, z);
          body.linearDamping = 0.4;
          body.angularDamping = 0.4;
          this.physicsWorld.addBody(body);

          this.dynamicObjects.push({ mesh, body });
        }
      }
    });
  }

  createPillars() {
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x8888cc,
      metalness: 0.5,
      roughness: 0.3,
    });

    const pillarPositions = [
      { x: -30, z: -30 },
      { x: -30, z: 30 },
      { x: 30, z: -30 },
      { x: 30, z: 30 },
      { x: 0, z: -35 },
      { x: 0, z: 35 },
    ];

    pillarPositions.forEach((p) => {
      const geom = new THREE.CylinderGeometry(0.8, 0.8, 5, 12);
      const mesh = new THREE.Mesh(geom, pillarMat);
      mesh.position.set(p.x, 2.5, p.z);
      mesh.castShadow = true;
      this.scene.add(mesh);

      const shape = new CANNON.Cylinder(0.8, 0.8, 5, 12);
      const body = new CANNON.Body({ mass: 0, shape });
      body.position.set(p.x, 2.5, p.z);
      this.physicsWorld.addBody(body);
    });
  }

  createTextSigns() {
    const signs = [
      { text: "START", x: 0, z: 5, color: 0x6c63ff },
      { text: "BOOST!", x: 15, z: -15, color: 0xff6b6b },
      { text: "JUMP!", x: -20, z: 15, color: 0x00cc88 },
      { text: "EXPLORE", x: -35, z: -20, color: 0xffaa00 },
    ];

    signs.forEach((sign) => {
      const group = new THREE.Group();

      const poleGeom = new THREE.CylinderGeometry(0.1, 0.1, 3, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
      const pole = new THREE.Mesh(poleGeom, poleMat);
      pole.position.y = 1.5;
      group.add(pole);

      const boardGeom = new THREE.BoxGeometry(
        sign.text.length * 0.6,
        1.0,
        0.15
      );
      const boardMat = new THREE.MeshStandardMaterial({
        color: sign.color,
        roughness: 0.5,
      });
      const board = new THREE.Mesh(boardGeom, boardMat);
      board.position.y = 3.2;
      board.castShadow = true;
      group.add(board);

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = 512;
      canvas.height = 128;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sign.text, 256, 64);

      const texture = new THREE.CanvasTexture(canvas);
      const textGeom = new THREE.PlaneGeometry(
        sign.text.length * 0.55,
        0.85
      );
      const textMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
      });
      const textMesh = new THREE.Mesh(textGeom, textMat);
      textMesh.position.y = 3.2;
      textMesh.position.z = 0.08;
      group.add(textMesh);

      const textMeshBack = textMesh.clone();
      textMeshBack.rotation.y = Math.PI;
      textMeshBack.position.z = -0.08;
      group.add(textMeshBack);

      group.position.set(sign.x, 0, sign.z);
      this.scene.add(group);
    });
  }

  createTrees() {
    const treePositions = [];
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 35 + Math.random() * 12;
      treePositions.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
      });
    }

    treePositions.forEach((pos) => {
      const trunkGeom = new THREE.CylinderGeometry(0.2, 0.3, 2, 8);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x8b4513,
        roughness: 0.9,
      });
      const trunk = new THREE.Mesh(trunkGeom, trunkMat);
      trunk.position.set(pos.x, 1, pos.z);
      trunk.castShadow = true;
      this.scene.add(trunk);

      const leavesGeom = new THREE.SphereGeometry(
        1.2 + Math.random() * 0.5,
        8,
        8
      );
      const leavesMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.3 + Math.random() * 0.1, 0.7, 0.35),
        roughness: 0.8,
      });
      const leaves = new THREE.Mesh(leavesGeom, leavesMat);
      leaves.position.set(pos.x, 2.8 + Math.random() * 0.5, pos.z);
      leaves.castShadow = true;
      this.scene.add(leaves);

      const shape = new CANNON.Cylinder(0.3, 0.3, 2, 8);
      const body = new CANNON.Body({ mass: 0, shape });
      body.position.set(pos.x, 1, pos.z);
      this.physicsWorld.addBody(body);
    });
  }

  createRing() {
    const ringGeom = new THREE.TorusGeometry(3, 0.3, 8, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffd700,
      emissiveIntensity: 0.3,
      metalness: 0.9,
      roughness: 0.1,
    });

    const ringPositions = [
      { x: 10, z: -30 },
      { x: -15, z: -25 },
      { x: 25, z: 15 },
    ];

    this.rings = [];
    ringPositions.forEach((pos) => {
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.set(pos.x, 4, pos.z);
      ring.rotation.x = Math.PI / 2;
      ring.castShadow = true;
      this.scene.add(ring);
      this.rings.push(ring);
    });
  }

  update(delta) {
    this.dynamicObjects.forEach(({ mesh, body }) => {
      mesh.position.copy(body.position);
      mesh.quaternion.copy(body.quaternion);
    });

    if (this.rings) {
      this.rings.forEach((ring) => {
        ring.rotation.z += delta * 1.5;
      });
    }
  }
}

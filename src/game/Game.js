import * as THREE from "three";
import * as CANNON from "cannon-es";
import { Car } from "./Car.js";
import { World } from "./World.js";
import { CameraController } from "./CameraController.js";
import { InputManager } from "./InputManager.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.started = false;
    this.clock = new THREE.Clock();

    this.initRenderer();
    this.initScene();
    this.initPhysics();
    this.initComponents();
    this.initResize();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 50, 150);
  }

  initPhysics() {
    this.physicsWorld = new CANNON.World({
      gravity: new CANNON.Vec3(0, -20, 0),
    });
    this.physicsWorld.broadphase = new CANNON.SAPBroadphase(this.physicsWorld);
    this.physicsWorld.allowSleep = true;
    this.physicsWorld.defaultContactMaterial.friction = 0.3;
    this.physicsWorld.defaultContactMaterial.restitution = 0.3;
  }

  initComponents() {
    this.input = new InputManager();
    this.car = new Car(this.scene, this.physicsWorld);
    this.world = new World(this.scene, this.physicsWorld);
    this.cameraController = new CameraController(this.canvas);
  }

  initResize() {
    window.addEventListener("resize", () => {
      this.cameraController.resize();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.clock.getDelta();
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 1 / 30);

    if (this.started) {
      this.physicsWorld.step(1 / 60, delta, 3);
      this.car.update(delta, this.input);
      this.world.update(delta);
      this.cameraController.update(this.car.getPosition(), delta);
      this.updateUI();
    }

    this.renderer.render(this.scene, this.cameraController.camera);
  }

  updateUI() {
    const speed = this.car.getSpeed();
    const speedEl = document.getElementById("speed-value");
    const boostFill = document.getElementById("boost-fill");

    if (speedEl) speedEl.textContent = Math.abs(Math.round(speed));
    if (boostFill) boostFill.style.width = (this.car.boost * 100) + "%";
  }
}

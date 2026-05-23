import * as THREE from "three";
import * as CANNON from "cannon-es";

export class Car {
  constructor(scene, physicsWorld) {
    this.scene = scene;
    this.physicsWorld = physicsWorld;
    this.boost = 1.0;
    this.boostRechargeRate = 0.15;
    this.boostDrainRate = 0.4;
    this.maxSpeed = 30;
    this.boostMaxSpeed = 50;
    this.acceleration = 25;
    this.boostAcceleration = 45;
    this.deceleration = 15;
    this.brakeForce = 40;
    this.steerAngle = 0;
    this.maxSteerAngle = Math.PI / 5;
    this.steerSpeed = 4.0;
    this.steerReturnSpeed = 6.0;
    this.currentSpeed = 0;

    this.createVisual();
    this.createPhysics();
  }

  createVisual() {
    this.group = new THREE.Group();

    const bodyGeom = new THREE.BoxGeometry(1.8, 0.5, 3.2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xff4444,
      metalness: 0.6,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 0.3;
    body.castShadow = true;
    this.group.add(body);

    const cabinGeom = new THREE.BoxGeometry(1.4, 0.5, 1.6);
    const cabinMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      metalness: 0.8,
      roughness: 0.2,
    });
    const cabin = new THREE.Mesh(cabinGeom, cabinMat);
    cabin.position.set(0, 0.75, -0.2);
    cabin.castShadow = true;
    this.group.add(cabin);

    const wheelGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      metalness: 0.2,
      roughness: 0.8,
    });

    this.wheels = [];
    const wheelPositions = [
      [-0.85, 0.0, 1.0],
      [0.85, 0.0, 1.0],
      [-0.85, 0.0, -1.0],
      [0.85, 0.0, -1.0],
    ];

    wheelPositions.forEach((pos) => {
      const wheel = new THREE.Mesh(wheelGeom, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(...pos);
      wheel.castShadow = true;
      this.wheels.push(wheel);
      this.group.add(wheel);
    });

    const headlightGeom = new THREE.BoxGeometry(0.3, 0.2, 0.05);
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffcc,
      emissive: 0xffffcc,
      emissiveIntensity: 0.5,
    });
    const hlLeft = new THREE.Mesh(headlightGeom, headlightMat);
    hlLeft.position.set(-0.55, 0.35, 1.6);
    this.group.add(hlLeft);
    const hlRight = new THREE.Mesh(headlightGeom, headlightMat);
    hlRight.position.set(0.55, 0.35, 1.6);
    this.group.add(hlRight);

    const tailGeom = new THREE.BoxGeometry(0.25, 0.15, 0.05);
    const tailMat = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.3,
    });
    const tlLeft = new THREE.Mesh(tailGeom, tailMat);
    tlLeft.position.set(-0.6, 0.35, -1.6);
    this.group.add(tlLeft);
    const tlRight = new THREE.Mesh(tailGeom, tailMat);
    tlRight.position.set(0.6, 0.35, -1.6);
    this.group.add(tlRight);

    this.scene.add(this.group);
  }

  createPhysics() {
    const chassisShape = new CANNON.Box(new CANNON.Vec3(0.9, 0.4, 1.6));
    this.chassisBody = new CANNON.Body({
      mass: 80,
      shape: chassisShape,
      position: new CANNON.Vec3(0, 1, 0),
      angularDamping: 0.95,
      linearDamping: 0.4,
      allowSleep: false,
    });
    this.physicsWorld.addBody(this.chassisBody);
  }

  update(delta, input) {
    this.chassisBody.wakeUp();

    const isBoosting = input.boost && this.boost > 0;

    if (isBoosting) {
      this.boost = Math.max(0, this.boost - this.boostDrainRate * delta);
    } else {
      this.boost = Math.min(1, this.boost + this.boostRechargeRate * delta);
    }

    const maxSpd = isBoosting ? this.boostMaxSpeed : this.maxSpeed;
    const accel = isBoosting ? this.boostAcceleration : this.acceleration;

    if (input.forward) {
      this.currentSpeed = Math.min(this.currentSpeed + accel * delta, maxSpd);
    } else if (input.backward) {
      this.currentSpeed = Math.max(
        this.currentSpeed - accel * delta,
        -maxSpd * 0.4
      );
    } else {
      if (Math.abs(this.currentSpeed) < 0.5) {
        this.currentSpeed = 0;
      } else {
        this.currentSpeed -= Math.sign(this.currentSpeed) * this.deceleration * delta;
      }
    }

    if (input.brake) {
      if (Math.abs(this.currentSpeed) < 1) {
        this.currentSpeed = 0;
      } else {
        this.currentSpeed -= Math.sign(this.currentSpeed) * this.brakeForce * delta;
      }
    }

    if (input.left) {
      this.steerAngle = Math.min(
        this.steerAngle + this.steerSpeed * delta,
        this.maxSteerAngle
      );
    } else if (input.right) {
      this.steerAngle = Math.max(
        this.steerAngle - this.steerSpeed * delta,
        -this.maxSteerAngle
      );
    } else {
      if (Math.abs(this.steerAngle) < 0.02) {
        this.steerAngle = 0;
      } else {
        this.steerAngle *= 1 - this.steerReturnSpeed * delta;
      }
    }

    if (Math.abs(this.currentSpeed) > 0.5) {
      const turnRate = this.steerAngle * (this.currentSpeed / maxSpd) * 3.0;
      this.chassisBody.angularVelocity.set(0, turnRate, 0);
    } else {
      this.chassisBody.angularVelocity.set(0, 0, 0);
    }

    const forward = new CANNON.Vec3(0, 0, -this.currentSpeed);
    const worldVelocity = this.chassisBody.quaternion.vmult(forward);
    this.chassisBody.velocity.x = worldVelocity.x;
    this.chassisBody.velocity.z = worldVelocity.z;

    this.group.position.copy(this.chassisBody.position);
    this.group.quaternion.copy(this.chassisBody.quaternion);

    const wheelRotationSpeed = this.currentSpeed * delta * 3;
    this.wheels.forEach((wheel, i) => {
      wheel.rotation.x += wheelRotationSpeed;
      if (i < 2) {
        wheel.rotation.y = Math.PI / 2 + this.steerAngle * 0.5;
      }
    });
  }

  getPosition() {
    return this.group.position;
  }

  getSpeed() {
    return this.currentSpeed * 3.6;
  }
}

import * as THREE from "three";

export class CameraController {
  // eslint-disable-next-line no-unused-vars
  constructor(_canvas) {
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );

    this.offset = new THREE.Vector3(0, 18, 14);
    this.lookAtOffset = new THREE.Vector3(0, 0, 2);
    this.smoothness = 3.0;

    this.camera.position.set(0, 20, 16);
    this.camera.lookAt(0, 0, 0);

    this.target = new THREE.Vector3();
    this.currentPos = new THREE.Vector3(0, 20, 16);
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  update(carPosition, delta) {
    this.target.copy(carPosition).add(this.offset);

    this.currentPos.lerp(this.target, this.smoothness * delta);
    this.camera.position.copy(this.currentPos);

    const lookTarget = carPosition.clone().add(this.lookAtOffset);
    this.camera.lookAt(lookTarget);
  }
}

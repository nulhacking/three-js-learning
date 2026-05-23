export class InputManager {
  constructor() {
    this.keys = {};
    this.touchState = {};
    this.setupKeyboard();
    this.setupTouchButtons();
  }

  setupKeyboard() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
    });
    document.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });
  }

  setupTouchButtons() {
    const bindings = [
      { id: "btn-up", action: "forward" },
      { id: "btn-down", action: "backward" },
      { id: "btn-left", action: "left" },
      { id: "btn-right", action: "right" },
      { id: "btn-boost", action: "boost" },
      { id: "btn-brake", action: "brake" },
    ];

    bindings.forEach(({ id, action }) => {
      const btn = document.getElementById(id);
      if (!btn) return;

      const activate = (e) => {
        e.preventDefault();
        this.touchState[action] = true;
        btn.classList.add("pressed");
      };
      const deactivate = (e) => {
        e.preventDefault();
        this.touchState[action] = false;
        btn.classList.remove("pressed");
      };

      btn.addEventListener("mousedown", activate);
      btn.addEventListener("touchstart", activate);
      btn.addEventListener("mouseup", deactivate);
      btn.addEventListener("mouseleave", deactivate);
      btn.addEventListener("touchend", deactivate);
      btn.addEventListener("touchcancel", deactivate);
    });
  }

  get forward() {
    return this.keys["KeyW"] || this.keys["ArrowUp"] || this.touchState.forward;
  }

  get backward() {
    return this.keys["KeyS"] || this.keys["ArrowDown"] || this.touchState.backward;
  }

  get left() {
    return this.keys["KeyA"] || this.keys["ArrowLeft"] || this.touchState.left;
  }

  get right() {
    return this.keys["KeyD"] || this.keys["ArrowRight"] || this.touchState.right;
  }

  get boost() {
    return this.keys["ShiftLeft"] || this.keys["ShiftRight"] || this.touchState.boost;
  }

  get brake() {
    return this.keys["Space"] || this.touchState.brake;
  }
}

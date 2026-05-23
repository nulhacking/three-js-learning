precision highp float;

uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform float uClick;

varying vec2 vUv;

#define PI 3.14159265359

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 palette(float t) {
  vec3 a = vec3(0.5, 0.5, 0.5);
  vec3 b = vec3(0.5, 0.5, 0.5);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.263, 0.416, 0.557);
  return a + b * cos(6.28318 * (c * t + d + uTime * 0.08));
}

float sdfTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float map(vec3 p) {
  vec3 q = p;
  q.xy *= mat2(cos(uTime * 0.15), -sin(uTime * 0.15), sin(uTime * 0.15), cos(uTime * 0.15));
  float d1 = sdfTorus(q, vec2(1.2 + 0.15 * sin(uTime * 0.7), 0.35));
  float d2 = length(q) - 0.55 - 0.08 * sin(uTime * 1.3 + q.y * 3.0);
  return min(d1, d2);
}

vec3 calcNormal(vec3 p) {
  const float e = 0.001;
  return normalize(vec3(
    map(p + vec3(e, 0.0, 0.0)) - map(p - vec3(e, 0.0, 0.0)),
    map(p + vec3(0.0, e, 0.0)) - map(p - vec3(0.0, e, 0.0)),
    map(p + vec3(0.0, 0.0, e)) - map(p - vec3(0.0, 0.0, e))
  ));
}

float raymarch(vec3 ro, vec3 rd) {
  float t = 0.0;
  for (int i = 0; i < 80; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.001) return t;
    t += d;
    if (t > 20.0) break;
  }
  return -1.0;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 mouse = uMouse * vec2(1.0, -1.0);

  vec2 warp = mouse * 0.35 + vec2(sin(uTime * 0.4), cos(uTime * 0.33)) * 0.1;
  vec2 p = uv + warp * (0.15 + 0.1 * uClick);

  float n = fbm(p * 3.0 + uTime * 0.2);
  float n2 = fbm(p * 5.0 - uTime * 0.15 + mouse * 2.0);

  vec3 ro = vec3(0.0, 0.0, -4.0 + sin(uTime * 0.25) * 0.3);
  vec3 ta = vec3(mouse.x * 1.5, mouse.y * 1.2, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(p.x * uu + p.y * vv + 1.6 * ww);

  float glow = 0.0;
  vec3 col = vec3(0.02, 0.01, 0.06);

  float t = raymarch(ro, rd);
  if (t > 0.0) {
    vec3 pos = ro + rd * t;
    vec3 nor = calcNormal(pos);
    float fres = pow(1.0 - max(dot(nor, -rd), 0.0), 3.0);
    float spec = pow(max(dot(reflect(rd, nor), vec3(0.0, 1.0, 0.0)), 0.0), 32.0);
    float hue = atan(pos.y, pos.x) / (2.0 * PI) + length(pos) * 0.2 + uTime * 0.1;
    vec3 surf = palette(hue + n * 0.5) * (0.6 + 0.4 * fres) + spec * vec3(1.0, 0.9, 0.7);
    col = surf;
    glow = 0.15 / (0.01 + abs(map(pos + nor * 0.02)));
  }

  vec3 bg = palette(n + n2 * 0.5 + length(uv - mouse * 0.5) * 0.3) * 0.25;
  bg += vec3(0.08, 0.02, 0.18) * (1.0 - length(uv));
  col = mix(bg, col, smoothstep(0.0, 1.0, step(0.0, t)));
  col += palette(n2 + uTime * 0.05) * glow * 0.35;

  float vign = 1.0 - 0.35 * dot(uv, uv);
  col *= vign;
  col = pow(col, vec3(0.92));

  gl_FragColor = vec4(col, 1.0);
}

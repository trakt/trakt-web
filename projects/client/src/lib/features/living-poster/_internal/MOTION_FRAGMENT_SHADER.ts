export const MOTION_FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;
uniform sampler2D map;
uniform sampler2D halo;
uniform float t;
uniform float amt;
uniform float mode;
uniform vec2 glow;
uniform vec3 tint;
varying vec2 uv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 u = uv;
  float w = texture2D(map, uv).r;

  if (mode > 4.5 && mode < 5.5) {
    float y = u.y + t * 0.05;
    float bend = fbm(vec2(u.x * 3.0, y * 4.0)) * 2.2 + sin(y * 14.0 + u.x * 4.0) * 0.25;
    float ribbon = pow(0.5 + 0.5 * sin(u.x * 22.0 + bend * 6.0), 2.5);
    float puffs = smoothstep(0.3, 0.6, fbm(vec2(u.x * 4.0, y * 6.0)));
    float a = clamp(ribbon * puffs * sqrt(w) * amt * 1.1, 0.0, 0.75);
    gl_FragColor = vec4(tint * a, a);
    return;
  }

  if (mode > 0.5 && mode < 1.5) {
    float ph = u.x * 22.0 - t * 3.0 + sin(u.y * 14.0 + t * 0.9) * 1.2;
    float gust = 0.65 + 0.35 * sin(t * 0.45) + 0.15 * sin(t * 1.7);
    u -= vec2(0.35 * sin(ph * 0.6 + t * 1.3), sin(ph)) * w * gust * amt * 0.012;
  }

  float slope = 0.0;
  if (mode > 1.5 && mode < 2.5) {
    vec2 g = vec2(0.0);
    g += vec2(0.9, 0.4) * cos(dot(u, vec2(0.9, 0.4) * 38.0) - t * 1.6);
    g += vec2(-0.5, 0.85) * cos(dot(u, vec2(-0.5, 0.85) * 52.0) - t * 2.1);
    g += vec2(0.2, -1.0) * 0.6 * cos(dot(u, vec2(0.2, -1.0) * 71.0) - t * 2.7);
    g += vec2(-0.95, -0.3) * 0.4 * cos(dot(u, vec2(-0.95, -0.3) * 97.0) - t * 3.3);
    u += g * w * amt * 0.0016;
    slope = g.y * 0.6 + g.x * 0.3;
  }

  vec4 premultiplied = texture2D(tex, u);
  float alpha = premultiplied.a;
  vec3 c = alpha > 0.0 ? premultiplied.rgb / alpha : vec3(0.0);
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  vec3 spill = vec3(0.0);

  if (mode > 1.5 && mode < 2.5) {
    c *= 1.0 + w * amt * slope * 0.035;
  }

  if (mode > 3.5 && mode < 4.5) {
    vec4 m = texture2D(map, uv);
    float signId = m.g;
    float slot = floor(t / 2.6 + signId * 7.0);
    float fire = step(0.62, hash(vec2(slot, signId * 91.0))) * step(0.02, signId);
    float local = fract(t / 2.6 + signId * 7.0) * 2.6;
    float stutter = step(0.5, hash(vec2(floor(local * 11.0), slot + signId * 13.0)));
    float off = fire * step(local, 0.55) * stutter;
    float hum = 0.97 + 0.03 * noise(vec2(t * 7.0, signId * 40.0));
    vec3 lit = c * hum * 1.08;
    vec3 dead = mix(c * 0.42, vec3(l * 0.42), 0.35);
    c *= 1.0 - off * 0.45 * m.b * amt;
    c = mix(c, mix(lit, dead, off), clamp(m.r * amt, 0.0, 1.0));
    float swell = 0.78 + 0.22 * sin(t * 1.3 + signId * 6.0);
    spill = texture2D(halo, uv).rgb * smoothstep(0.0, 0.3, m.b) * swell * hum * (1.0 - off) * amt;
  }

  if (mode > 5.5 && mode < 6.5) {
    float pulse = 0.5 + 0.5 * sin(t * 2.2);
    float crack = pow(noise(u * 40.0 + vec2(t * 3.0, -t * 2.0)), 6.0) * 4.0;
    c += w * amt * (0.22 * pulse + crack * 0.45) * vec3(1.0, 0.86, 0.62);
  }

  if (mode > 6.5) {
    float s = dot(u, vec2(0.6, 0.8));
    float b1 = exp(-pow((s - (fract(t * 0.06) * 2.0 - 0.4)) / 0.10, 2.0));
    float b2 = 0.55 * exp(-pow((s - (fract(t * 0.06 + 0.5) * 2.0 - 0.4)) / 0.18, 2.0));
    float breath = 0.5 + 0.5 * sin(t * 1.4);
    float g = exp(-length((u - glow) * vec2(1.0, 1.5)) * 6.0) * (0.1 + 0.9 * breath + 0.08 * sin(t * 5.3));
    float bright = smoothstep(0.2, 0.7, l);
    c *= 1.0 - amt * 0.26 * bright * (1.0 - breath) * (1.0 - clamp(b1 + b2, 0.0, 1.0));
    c += amt * ((b1 + b2) * bright * 0.7 + g * 0.75) * tint * (0.4 + l);
  }

  vec3 surface = clamp(c, 0.0, 1.0) * alpha;
  gl_FragColor = vec4(surface + spill * (1.0 - surface), alpha);
}`;

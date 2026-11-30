export const MOTION_VERTEX_SHADER = `
attribute vec2 p;
uniform vec2 fit;
varying vec2 uv;
void main() {
  vec2 corner = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  uv = (corner - 0.5) * fit + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

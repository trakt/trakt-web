import type { MotionEffect } from '../models/MotionEffect.ts';
import type { MotionRenderer } from '../models/MotionRenderer.ts';
import type { PosterPoint } from '../models/LivingPosterEffect.ts';
import type { Rgb } from '../models/Rgb.ts';
import { MOTION_FRAGMENT_SHADER } from './MOTION_FRAGMENT_SHADER.ts';
import { MOTION_MODE } from './MOTION_MODE.ts';
import { MOTION_VERTEX_SHADER } from './MOTION_VERTEX_SHADER.ts';
import { createNeonHalo } from './createNeonHalo.ts';
import { toCoverFit } from './toCoverFit.ts';

type CreateMotionRendererParams = {
  canvas: HTMLCanvasElement;
  kind: MotionEffect['kind'];
  layer: HTMLImageElement | null;
  map: HTMLImageElement | null;
  tint: Rgb;
  at: PosterPoint | null;
};

const FULL_QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const PERCENT = 100;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function link(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, MOTION_VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, MOTION_FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

type UploadParams = {
  gl: WebGLRenderingContext;
  image: HTMLImageElement | ImageData;
  isData: boolean;
};

function upload({ gl, image, isData }: UploadParams) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !isData);
  gl.pixelStorei(
    gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,
    isData ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return texture;
}

export function createMotionRenderer({
  canvas,
  kind,
  layer,
  map,
  tint,
  at,
}: CreateMotionRendererParams): MotionRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  const source = layer ?? map;
  if (!gl || !source) return null;

  const program = link(gl);
  if (!program) return null;

  try {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, FULL_QUAD, gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const color = layer ? upload({ gl, image: layer, isData: false }) : null;
    const data = map ? upload({ gl, image: map, isData: true }) : null;
    const glow =
      kind === 'neon' && layer && map ? createNeonHalo({ layer, map }) : null;
    const halo = glow ? upload({ gl, image: glow, isData: true }) : null;
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const fitUniform = uniform('fit');
    const timeUniform = uniform('t');
    const amountUniform = uniform('amt');

    gl.uniform1i(uniform('tex'), 0);
    gl.uniform1i(uniform('map'), 1);
    gl.uniform1i(uniform('halo'), 2);
    gl.uniform1f(uniform('mode'), MOTION_MODE[kind]);
    gl.uniform3f(uniform('tint'), ...tint);
    gl.uniform2f(
      uniform('glow'),
      (at?.[0] ?? 0) / PERCENT,
      (at?.[1] ?? 0) / PERCENT,
    );
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, color ?? data);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, data ?? color);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, halo);
    gl.clearColor(0, 0, 0, 0);

    const resize = ({ width, height }: { width: number; height: number }) => {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      const [fitX, fitY] = toCoverFit({
        image: { width: source.naturalWidth, height: source.naturalHeight },
        box: { width, height },
      });
      gl.uniform2f(fitUniform, fitX, fitY);
    };

    const draw = ({ seconds, amount }: { seconds: number; amount: number }) => {
      gl.uniform1f(timeUniform, seconds);
      gl.uniform1f(amountUniform, amount);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const dispose = () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };

    return { resize, draw, dispose };
  } catch {
    return null;
  }
}

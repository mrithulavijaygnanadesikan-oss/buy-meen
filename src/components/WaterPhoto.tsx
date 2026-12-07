import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * A real photograph drawn with WebGL so its water actually moves:
 * gentle ripples + glints below the horizon, still sky and sand above.
 * Cover-fits like `object-fit: cover`. Falls back to a plain <img> without WebGL.
 *
 * Camera moves (pan/zoom) are driven from GSAP through the `set()` handle.
 */
export type WaterPhotoHandle = { set: (v: Partial<{ focusX: number; focusY: number; zoom: number; ripple: number }>) => void }

type Variant = {
  src: string
  /** image-space y (0 top → 1 bottom) of the horizon */
  horizon: number
  /** optional shoreline: water only where y < a + b * x (image space) */
  shore?: [number, number]
  focusY?: number
}

type Props = {
  wide: Variant
  /** used when the viewport is portrait */
  tall?: Variant
  alt: string
  className?: string
  ripple?: number
}

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uImgAspect, uTime, uHorizon, uZoom, uRipple;
uniform vec2 uFocus;
uniform vec3 uShore;

vec2 cover(vec2 uv){
  float ca = uRes.x/uRes.y;
  vec2 s = ca > uImgAspect ? vec2(1., uImgAspect/ca) : vec2(ca/uImgAspect, 1.);
  s /= uZoom;
  return uv*s + (1.-s)*uFocus;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*45758.5); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
}
void main(){
  vec2 uv = cover(vUv);
  float water = smoothstep(uHorizon, uHorizon+.025, uv.y);
  if (uShore.z > .5) water *= 1. - smoothstep(-.02, .02, uv.y - (uShore.x + uShore.y*uv.x));
  // depth: ripples are smaller near the horizon, larger close to camera
  float depth = clamp((uv.y-uHorizon)/(1.-uHorizon), 0., 1.);
  float k = mix(.25, 1., depth) * water * uRipple;
  float n = noise(vec2(uv.x*8., uv.y*60.*(1.2-depth) - uTime*.35));
  vec2 off = vec2(
    sin(uv.y*220.*(1.3-depth) + uTime*1.6 + n*4.)*.0022,
    sin(uv.x*30. + uTime*.9 + n*6.)*.0028
  ) * k;
  vec4 c = texture2D(uTex, clamp(uv+off, 0., 1.));
  // glints where the photo is already bright
  float lum = dot(c.rgb, vec3(.299,.587,.114));
  float g = pow(noise(vec2(uv.x*140., uv.y*400. + uTime*2.)), 14.) * smoothstep(.45,.85,lum) * k;
  c.rgb += g*1.6;
  gl_FragColor = c;
}`

export const WaterPhoto = forwardRef<WaterPhotoHandle, Props>(function WaterPhoto({ wide, tall, alt, className = '', ripple = 1 }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fallbackRef = useRef<HTMLImageElement>(null)
  const state = useRef({ focusX: 0.5, focusY: -1, zoom: 1, ripple })

  useImperativeHandle(ref, () => ({ set: (v) => Object.assign(state.current, v) }), [])

  useEffect(() => {
    const canvas = canvasRef.current!
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false })
    if (!gl) {
      canvas.style.display = 'none'
      if (fallbackRef.current) fallbackRef.current.style.display = 'block'
      return
    }
    const reduced = prefersReducedMotion()
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = {
      res: u('uRes'), aspect: u('uImgAspect'), time: u('uTime'), horizon: u('uHorizon'),
      zoom: u('uZoom'), ripple: u('uRipple'), focus: u('uFocus'), shore: u('uShore'),
    }

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let variant: Variant | null = null
    let imgAspect = 1
    let ready = false
    let raf = 0
    let visible = true
    const start = performance.now()

    const pickVariant = () => {
      const v = tall && canvas.clientWidth < canvas.clientHeight ? tall : wide
      if (v === variant) return
      variant = v
      ready = false
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (variant !== v) return
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
        imgAspect = img.naturalWidth / img.naturalHeight
        ready = true
        canvas.dataset.ready = '1'
        draw()
      }
      img.src = v.src
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      pickVariant()
      draw()
    }

    const draw = () => {
      if (!ready || !variant) return
      const s = state.current
      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.aspect, imgAspect)
      gl.uniform1f(U.time, reduced ? 0 : (performance.now() - start) / 1000)
      gl.uniform1f(U.horizon, variant.horizon)
      gl.uniform1f(U.zoom, s.zoom)
      gl.uniform1f(U.ripple, reduced ? 0 : s.ripple)
      gl.uniform2f(U.focus, s.focusX, s.focusY >= 0 ? s.focusY : variant.focusY ?? 0.5)
      const sh = variant.shore
      gl.uniform3f(U.shore, sh?.[0] ?? 0, sh?.[1] ?? 0, sh ? 1 : 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    const loop = () => {
      if (visible) draw()
      raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    resize()
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [wide, tall])

  return (
    <>
      <canvas ref={canvasRef} role="img" aria-label={alt} className={`block h-full w-full ${className}`} />
      <img ref={fallbackRef} src={wide.src} alt={alt} className={`hidden h-full w-full object-cover ${className}`} />
    </>
  )
})

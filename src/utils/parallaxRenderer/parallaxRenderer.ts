// WebGL renderer for the depth parallax effect. Shifts every pixel of an image depending on its
// depth map (bright = near, dark = far). Several layers are drawn on top of each other, so a
// cut-out subject can move in front of a separately completed background.

export type LayerSource = HTMLImageElement | HTMLCanvasElement | ImageBitmap;

export interface ParallaxLayer {
    depth: LayerSource;
    image: LayerSource;
}

export interface ParallaxFrame {
    // Plane that stays still: 0 = background, 1 = foreground
    focus: number;
    // Amount of movement relative to the displayed image height (both axes)
    strength: number;
    // Zoom that hides the image edges during the shift: 0 = none, 1 = full
    zoom: number;
    // Viewing direction, each between -1 and 1
    x: number;
    y: number;
}

export interface ParallaxRenderer {
    dispose: () => void;
    render: (frame: ParallaxFrame) => void;
    resize: (width: number, height: number) => void;
    setLayers: (layers: ParallaxLayer[]) => void;
}

// Steps of the search for the shifted pixel. More steps are more accurate but cost more.
const DEPTH_SEARCH_STEPS = 12;
// Share of each step that is actually taken: 1 = full step (undamped), smaller values settle
// more calmly at hard depth edges, where full steps can jump back and forth and flicker.
const DEPTH_SEARCH_DAMPING = 0.25;

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 uv;

void main() {
    uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Searches iteratively for the pixel that lands at this position after shifting. Needs full
// float precision where available: phones take mediump literally (16 bit), which rounds the
// texture coordinates to steps of several pixels and makes the image grainy.
// The image is then read at four points spread across the canvas pixel (rotated grid) and
// averaged. When the image is displayed smaller than its size, this filters fine structures
// that would otherwise flicker as moiré during the movement. When zoomed in, the four points
// lie close together and the image stays as crisp as with a single read.
const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D image;
uniform sampler2D depth;
uniform vec2 offset;
uniform vec2 cover;
uniform float focus;
uniform float scale;
// Size of one canvas pixel in texture coordinates
uniform vec2 pixel;
varying vec2 uv;

vec4 sampleImage(vec2 position, vec2 shift) {
    return texture2D(image, clamp(position + shift * pixel, 0.0, 1.0));
}

void main() {
    vec2 center = (uv - 0.5) * cover / scale + 0.5;
    vec2 position = center;

    for (int i = 0; i < ${DEPTH_SEARCH_STEPS}; i++) {
        vec2 next = center + offset * (texture2D(depth, position).r - focus);
        position = mix(position, next, ${DEPTH_SEARCH_DAMPING.toFixed(2)});
    }

    gl_FragColor = 0.25 * (
        sampleImage(position, vec2(-0.125, -0.375)) +
        sampleImage(position, vec2(0.375, -0.125)) +
        sampleImage(position, vec2(0.125, 0.375)) +
        sampleImage(position, vec2(-0.375, 0.125))
    );
}
`;

const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

interface Program {
    cover: WebGLUniformLocation | null;
    focus: WebGLUniformLocation | null;
    offset: WebGLUniformLocation | null;
    pixel: WebGLUniformLocation | null;
    scale: WebGLUniformLocation | null;
}

interface LayerTextures {
    depth: WebGLTexture;
    image: WebGLTexture;
}

const getSize = (source: LayerSource) =>
    source instanceof HTMLImageElement
        ? { width: source.naturalWidth, height: source.naturalHeight }
        : { width: source.width, height: source.height };

// Scales sources down that exceed the maximum texture size of the device (common on phones)
const fitToTextureSize = (
    source: LayerSource,
    maxSize: number,
): LayerSource => {
    const { width, height } = getSize(source);
    const ratio = maxSize / Math.max(width, height);

    if (ratio >= 1) return source;

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas
        .getContext("2d")
        ?.drawImage(source, 0, 0, canvas.width, canvas.height);

    return canvas;
};

const compileShader = (
    gl: WebGLRenderingContext,
    type: number,
    source: string,
) => {
    const shader = gl.createShader(type);
    if (!shader) return null;

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    return shader;
};

const createProgram = (gl: WebGLRenderingContext): Program | null => {
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(
        gl,
        gl.FRAGMENT_SHADER,
        FRAGMENT_SHADER,
    );
    const program = gl.createProgram();
    if (!vertexShader || !fragmentShader || !program) return null;

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);

    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    // Texture unit 0 holds the image, unit 1 its depth map
    gl.uniform1i(gl.getUniformLocation(program, "image"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "depth"), 1);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    return {
        cover: gl.getUniformLocation(program, "cover"),
        focus: gl.getUniformLocation(program, "focus"),
        offset: gl.getUniformLocation(program, "offset"),
        pixel: gl.getUniformLocation(program, "pixel"),
        scale: gl.getUniformLocation(program, "scale"),
    };
};

const createTexture = (gl: WebGLRenderingContext, source: LayerSource) => {
    const texture = gl.createTexture();
    if (!texture) return null;

    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        fitToTextureSize(source, maxSize),
    );

    return texture;
};

// Returns null if the browser does not support WebGL
export const createParallaxRenderer = (
    canvas: HTMLCanvasElement,
): ParallaxRenderer | null => {
    const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
    });
    if (!gl) return null;

    let program = createProgram(gl);
    let layers: ParallaxLayer[] = [];
    let textures: LayerTextures[] = [];
    let isContextLost = false;
    // Width to height of the canvas, so both axes shift by the same number of pixels
    let aspect = 1;
    // Width to height of the image, to crop it like object-fit: cover
    let imageAspect = 1;

    const deleteTextures = () => {
        textures.forEach(({ depth, image }) => {
            gl.deleteTexture(image);
            gl.deleteTexture(depth);
        });
        textures = [];
    };

    const uploadLayers = () => {
        deleteTextures();
        textures = layers.flatMap(({ depth, image }) => {
            const imageTexture = createTexture(gl, image);
            const depthTexture = createTexture(gl, depth);

            return imageTexture && depthTexture
                ? [{ depth: depthTexture, image: imageTexture }]
                : [];
        });
    };

    // Mobile browsers discard WebGL contexts in the background, e.g. on iOS
    const handleContextLost = (event: Event) => {
        event.preventDefault();
        isContextLost = true;
    };

    const handleContextRestored = () => {
        isContextLost = false;
        textures = [];
        program = createProgram(gl);
        gl.viewport(0, 0, canvas.width, canvas.height);
        uploadLayers();
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    return {
        setLayers: (nextLayers) => {
            layers = nextLayers;
            if (layers[0]) {
                const { width, height } = getSize(layers[0].image);
                imageAspect = width / Math.max(height, 1);
            }
            if (!isContextLost) uploadLayers();
        },

        resize: (width, height) => {
            canvas.width = Math.max(1, Math.round(width));
            canvas.height = Math.max(1, Math.round(height));
            aspect = canvas.width / canvas.height;
            if (!isContextLost) gl.viewport(0, 0, canvas.width, canvas.height);
        },

        render: ({ focus, strength, x, y, zoom }) => {
            if (isContextLost || !program || textures.length === 0) return;

            // Horizontal shift in texture coordinates, converted from the image height
            const shiftX = strength / aspect;
            // Constant zoom, so the movement stays a pure shift without changing the size.
            // Covers the larger of both shifts, so no edge becomes visible.
            const scale =
                1 +
                2.2 *
                    Math.max(strength, shiftX) *
                    Math.max(focus, 1 - focus) *
                    zoom;

            // Share of the image that is visible per axis. Like object-fit: cover, the
            // image is cropped instead of distorted when the canvas has a different format.
            const coverX = aspect < imageAspect ? aspect / imageAspect : 1;
            const coverY = aspect > imageAspect ? imageAspect / aspect : 1;

            gl.uniform2f(program.cover, coverX, coverY);
            // One canvas pixel in texture coordinates, spaces the samples of the filtering
            gl.uniform2f(
                program.pixel,
                coverX / scale / canvas.width,
                coverY / scale / canvas.height,
            );
            // The shift refers to the visible area, so it stays the same in pixels
            gl.uniform2f(
                program.offset,
                -x * shiftX * coverX,
                y * strength * coverY,
            );
            gl.uniform1f(program.focus, focus);
            gl.uniform1f(program.scale, scale);

            textures.forEach(({ depth, image }, index) => {
                // The first layer is opaque, every further one is blended over it
                if (index === 0) gl.disable(gl.BLEND);
                else gl.enable(gl.BLEND);

                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, image);
                gl.activeTexture(gl.TEXTURE1);
                gl.bindTexture(gl.TEXTURE_2D, depth);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            });
        },

        dispose: () => {
            canvas.removeEventListener("webglcontextlost", handleContextLost);
            canvas.removeEventListener(
                "webglcontextrestored",
                handleContextRestored,
            );
            if (!isContextLost) deleteTextures();
            layers = [];
        },
    };
};

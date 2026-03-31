attribute vec3 vertPosition;
attribute vec4 vertColor;

uniform mat4 uModelMatrix;
uniform mat4 uProjectionViewMatrix;

varying vec4 fragColor;

void main() {
    fragColor = vertColor;
    gl_Position = uProjectionViewMatrix * uModelMatrix * vec4(vertPosition, 1.0);
}

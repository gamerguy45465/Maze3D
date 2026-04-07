import { drawLineLoop } from "./shapes.js";
import { Maze } from "./maze.js";

class Rat {
    constructor(x, y, degrees, maze) {
        this.x = x;
        this.y = y;
        this.degrees = degrees;
        this.maze = maze;
        this.SPIN_SPEED = 120; // degrees per second
        this.MOVE_SPEED = 1.0; // cells per second
        this.RADIUS = .3; // bounding box
        this.DT = 0;
    }
    draw(gl, shaderProgram) {

        const modelMatrix = mat4.create();
        mat4.translate(modelMatrix, modelMatrix, [this.x, this.y, 0]);
        mat4.rotate(modelMatrix, modelMatrix, (this.degrees * Math.PI / 180), [0, 0, 1]);

        gl.uniformMatrix4fv(gl.getUniformLocation(shaderProgram, "uModelViewMatrix"), false, modelMatrix);

        const vertices = [.3, 0, -.2, .1, -.2, -.1];
        drawLineLoop(gl, shaderProgram, vertices);
    }
    scurryForward(DT) {
        this.DT = DT;
        const dx = Math.cos(this.degrees * Math.PI / 180);
        const dy = Math.sin(this.degrees * Math.PI / 180);
        const newX = this.x + dx * this.MOVE_SPEED * DT;
        const newY = this.y + dy * this.MOVE_SPEED * DT;
        if (this.maze.IsSafe(newX, newY, this.RADIUS)) {
            this.x = newX;
            this.y = newY;
        }
        else if (this.maze.IsSafe(this.x, newY, this.RADIUS)) { // only move in y directions
            this.y = newY;
        }
        else if (this.maze.IsSafe(newX, this.y, this.RADIUS)) { // only move in x directions
            this.x = newX;
        }
        //console.log("X: ", this.x);
        //console.log("Y: ", this.y);
    }
    spinLeft(DT) {
        this.DT = DT;
        this.degrees += this.SPIN_SPEED * DT;
    }
    spinRight(DT) {
        this.DT = DT;
        this.degrees -= this.SPIN_SPEED * DT;
    }
    calculateLookAt() {
        const radians = this.degrees * Math.PI / 180;
        const dx = Math.cos(radians);
        const dy = Math.sin(radians);

        const distanceAhead = 1.0; // how far in front of the rat to look
        const newX = this.x + dx * distanceAhead;
        const newY = this.y + dy * distanceAhead;

        return [newX, newY];
    }
}
export { Rat };
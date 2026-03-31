import { createBuffer, bindPositionBuffer, bindColorBuffer } from "./shapes.js";
import { randomIntExclusive } from "./random.js";

class Cell {
    constructor() {
        this.left = true;
        this.bottom = true;
        this.right = true;
        this.top = true;
        this.visited = false;
    }
}

class Maze {
    constructor(width, height) {
        this.WIDTH = width;
        this.HEIGHT = height;
        this.cells = [];

        for (let r = 0; r < height; r++) {
            this.cells.push([]);
            for (let c = 0; c < width; c++) {
                this.cells[r].push(new Cell());
            }
        }

        this.removeWallsR(0, 0);

        this.lineVertices = [];
        this.wallVertices = [];
        this.wallColors = [];

        this.lineBuffer = null;
        this.wallVertexBuffer = null;
        this.wallColorBuffer = null;

        this.lineVertexCount = 0;
        this.wallVertexCount = 0;

        this.buildGeometry();
    }

    removeWallsR(r, c) {
        this.cells[r][c].visited = true;

        const LEFT = 0;
        const BOTTOM = 1;
        const RIGHT = 2;
        const TOP = 3;

        while (true) {
            const neighbors = [];

            if (c < this.WIDTH - 1 && !this.cells[r][c + 1].visited) neighbors.push(RIGHT);
            if (c > 0 && !this.cells[r][c - 1].visited) neighbors.push(LEFT);
            if (r < this.HEIGHT - 1 && !this.cells[r + 1][c].visited) neighbors.push(TOP);
            if (r > 0 && !this.cells[r - 1][c].visited) neighbors.push(BOTTOM);

            if (neighbors.length == 0) return;

            const neighborIndex = randomIntExclusive(0, neighbors.length);
            const neighborDirection = neighbors[neighborIndex];

            if (neighborDirection == LEFT) {
                this.cells[r][c].left = false;
                this.cells[r][c - 1].right = false;
                this.removeWallsR(r, c - 1);
            } else if (neighborDirection == RIGHT) {
                this.cells[r][c].right = false;
                this.cells[r][c + 1].left = false;
                this.removeWallsR(r, c + 1);
            } else if (neighborDirection == BOTTOM) {
                this.cells[r][c].bottom = false;
                this.cells[r - 1][c].top = false;
                this.removeWallsR(r - 1, c);
            } else {
                this.cells[r][c].top = false;
                this.cells[r + 1][c].bottom = false;
                this.removeWallsR(r + 1, c);
            }
        }
    }

    addLine(x1, y1, x2, y2) {
        this.lineVertices.push(x1, y1, 0, x2, y2, 0);
    }

    addQuad(x1, y1, z1, x2, y2, z2, x3, y3, z3, x4, y4, z4, color) {
        // two triangles
        const verts = [
            x1, y1, z1,
            x2, y2, z2,
            x3, y3, z3,

            x1, y1, z1,
            x3, y3, z3,
            x4, y4, z4
        ];

        this.wallVertices.push(...verts);

        for (let i = 0; i < 6; i++) {
            this.wallColors.push(...color);
        }
    }

    buildGeometry() {
        for (let r = 0; r < this.HEIGHT; r++) {
            for (let c = 0; c < this.WIDTH; c++) {
                if (r === this.HEIGHT - 1 && c === this.WIDTH - 1) continue;

                const cell = this.cells[r][c];
                const x = c;
                const y = r;

                if (cell.left) {
                    this.addLine(x, y, x, y + 1);
                    this.addQuad(x, y, 0, x, y + 1, 0, x, y + 1, 1, x, y, 1, [0, 1, 0, 1]);
                }
                if (cell.bottom) {
                    this.addLine(x, y, x + 1, y);
                    this.addQuad(x, y, 0, x + 1, y, 0, x + 1, y, 1, x, y, 1, [1, 1, 0, 1]);
                }
                if (cell.right) {
                    this.addLine(x + 1, y, x + 1, y + 1);
                    this.addQuad(x + 1, y, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x + 1, y, 1, [1, 0, 0, 1]);
                }
                if (cell.top) {
                    this.addLine(x, y + 1, x + 1, y + 1);
                    this.addQuad(x, y + 1, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x, y + 1, 1, [0, 0, 1, 1]);
                }
            }
        }

        this.lineVertexCount = this.lineVertices.length / 3;
        this.wallVertexCount = this.wallVertices.length / 3;
    }

    initBuffers(gl) {
        if (this.lineBuffer) return;

        this.lineBuffer = createBuffer(gl, this.lineVertices);
        this.wallVertexBuffer = createBuffer(gl, this.wallVertices);
        this.wallColorBuffer = createBuffer(gl, this.wallColors);
    }

    draw(gl, shaderProgram, currentView) {
        this.initBuffers(gl);

        const modelMatrix = mat4.create();
        gl.uniformMatrix4fv(gl.getUniformLocation(shaderProgram, "uModelMatrix"), false, modelMatrix);

        const TOP_VIEW = 0;

        if (currentView === TOP_VIEW) {
            bindPositionBuffer(gl, shaderProgram, this.lineBuffer, 3);

            const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertColor');
            if (colorAttribLocation !== -1) {
                gl.disableVertexAttribArray(colorAttribLocation);
                gl.vertexAttrib4f(colorAttribLocation, 0, 0, 1, 1);
            }

            gl.drawArrays(gl.LINES, 0, this.lineVertexCount);
        } else {
            bindPositionBuffer(gl, shaderProgram, this.wallVertexBuffer, 3);
            bindColorBuffer(gl, shaderProgram, this.wallColorBuffer);
            gl.drawArrays(gl.TRIANGLES, 0, this.wallVertexCount);
        }
    }

    IsSafe(x, y, radius) {
        const cellX = Math.floor(x);
        const cellY = Math.floor(y);

        if (cellX < 0 || cellX >= this.WIDTH || cellY < 0 || cellY >= this.HEIGHT)
            return false;

        const offsetX = x - cellX;
        const offsetY = y - cellY;

        if (this.cells[cellY][cellX].bottom && offsetY - radius < 0) return false;
        if (this.cells[cellY][cellX].top && offsetY + radius > 1) return false;
        if (this.cells[cellY][cellX].left && offsetX - radius < 0) return false;
        if (this.cells[cellY][cellX].right && offsetX + radius > 1) return false;

        if (offsetX - radius < 0 && offsetY - radius < 0) return false;
        if (offsetX - radius < 0 && offsetY + radius > 1) return false;
        if (offsetX + radius > 1 && offsetY - radius < 0) return false;
        if (offsetX + radius > 1 && offsetY + radius > 1) return false;

        return true;
    }
}

export { Maze };

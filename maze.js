import { createBuffer, bindPositionBuffer, bindColorBuffer, storeQuad, drawUVVertices } from "./shapes.js";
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
        this.i = 0;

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
        let H = 1;
        let u1 = 0; let v1 = H;
        let u2 = H; let v2 = H;
        let u3 = H; let v3 = 0;
        let u4 = 0; let v4 = 0;
        //storeQuad(this.wallVertices, x1, y1, z1, u1, v1, this.i, x2, y2, z2, u2, v2, this.i, x3, y3, z3, u3, v3, this.i, x4, y4, z4, u4, v4, this.i);
        //storeQuad(this.wallColors, x1, y1, z1, u1, v1, this.i, x2, y2, z2, u2, v2, this.i, x3, y3, z3, u3, v3, this.i, x4, y4, z4, u4, v4, this.i)
        storeQuad(this.wallVertices, x1, y1, z1, u1, v1, color, x2, y2, z2, u2, v2, color, x3, y3, z3, u3, v3, color, x4, y4, z4, u4, v4, color);

        /*for (let i = 0; i < 3; i++) {
            //this.wallColors.push(...color);
            storeQuad(this.wallVertices, x1, y1, z1, u1, v1, i, x2, y2, z2, u2, v2, i, x3, y3, z3, u3, v3, i, x4, y4, z4, u4, v4, i);
            //this.wallColors.push(i);
        } */


        //this.i++;


        this.i %= 4;
        /*const verts = [
            x1, y1, z1,
            x2, y2, z2,
            x3, y3, z3,

            x1, y1, z1,
            x3, y3, z3,
            x4, y4, z4
        ];

        this.wallVertices.push(...verts);

       */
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
                    //this.addQuad(x, y, 0, x, y + 1, 0, x, y + 1, 1, x, y, 1, [0, 1, 0, 1]);
                    this.addQuad(x, y, 0, x, y + 1, 0, x, y + 1, 1, x, y, 1, 0);
                }
                if (cell.bottom) {
                    this.addLine(x, y, x + 1, y);
                    //this.addQuad(x, y, 0, x + 1, y, 0, x + 1, y, 1, x, y, 1, [1, 1, 0, 1]);
                    this.addQuad(x, y, 0, x + 1, y, 0, x + 1, y, 1, x, y, 1, 1);
                }
                if (cell.right) {
                    this.addLine(x + 1, y, x + 1, y + 1);
                    //this.addQuad(x + 1, y, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x + 1, y, 1, [1, 0, 0, 1]);
                    this.addQuad(x + 1, y, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x + 1, y, 1, 2);
                }
                if (cell.top) {
                    this.addLine(x, y + 1, x + 1, y + 1);
                    //this.addQuad(x, y + 1, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x, y + 1, 1, [0, 0, 1, 1]);
                    this.addQuad(x, y + 1, 0, x + 1, y + 1, 0, x + 1, y + 1, 1, x, y + 1, 1, -1);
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
        gl.uniformMatrix4fv(gl.getUniformLocation(shaderProgram, "uModelViewMatrix"), false, modelMatrix);

        const TOP_VIEW = 0;

        if (currentView === TOP_VIEW) {
            //drawUVVertices(gl, shaderProgram, this.wallVertices, gl.TRIANGLES);
            //drawUVVertices(gl, shaderProgram, this.lineVertices, gl.LINES);
            //drawUVVertices(gl, shaderProgram, this.wallVertices, gl.TRIANGLES);



            bindPositionBuffer(gl, shaderProgram, this.lineBuffer, 3);

            const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
            if (colorAttribLocation !== -1) {
                gl.disableVertexAttribArray(colorAttribLocation);
                gl.vertexAttrib4f(colorAttribLocation, 0, 0, 1, 1);
            }

            gl.drawArrays(gl.LINES, 0, this.lineVertexCount);
        } else {
            drawUVVertices(gl, shaderProgram, this.wallVertices, gl.TRIANGLES);
            //bindPositionBuffer(gl, shaderProgram, this.wallVertexBuffer, 3);
            /*gl.bindBuffer(gl.ARRAY_BUFFER, this.wallVertexBuffer);
            const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
            gl.vertexAttribPointer(positionAttribLocation,
                3,
                gl.FLOAT,
                false,
                6 * Float32Array.BYTES_PER_ELEMENT,
                0);
            gl.enableVertexAttribArray(positionAttribLocation);
            //bindColorBuffer(gl, shaderProgram, this.wallColorBuffer);

            const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
            if (colorAttribLocation === -1) return;
            gl.bindBuffer(gl.ARRAY_BUFFER, this.wallColorBuffer);
            gl.vertexAttribPointer(
                colorAttribLocation,
                4,
                gl.FLOAT,
                false,
                6 * Float32Array.BYTES_PER_ELEMENT,
                3 * Float32Array.BYTES_PER_ELEMENT);
            gl.enableVertexAttribArray(colorAttribLocation);



            const indexAttribLocation = gl.getAttribLocation(shaderProgram, 'vertIndex');
            gl.vertexAttribPointer(
                indexAttribLocation, // Attribute location
                1, // Number of elements per attribute
                gl.FLOAT, // Type of elements
                false,
                6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
                5 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
            );
            gl.enableVertexAttribArray(indexAttribLocation);


            gl.drawArrays(gl.TRIANGLES, 0, this.wallVertexCount / (3 + 2 + 1)); */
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

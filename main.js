import { initShaderProgram } from "./shader.js";
import { Maze } from "./maze.js";
import { Rat } from "./rat.js";

main();
async function main() {
	console.log('This is working');

	//
	// start gl
	// 
	const canvas = document.getElementById('glcanvas');
	const gl = canvas.getContext('webgl');
	if (!gl) {
		alert('Your browser does not support WebGL');
	}
	gl.clearColor(0.5, 0.5, 0.5, 1.0);
	gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

	gl.enable(gl.DEPTH_TEST);
	gl.depthFunc(gl.LESS);

	//
	// Create shaders
	// 
	const shaderProgram3d = initShaderProgram(gl, await (await fetch("vertex3d.glsl")).text(), await (await fetch("fragment3d.glsl")).text());

	//
	// Create content to display
	//
	const COLUMNS = 20; // number of columns (x direction) in the 2D maze
	const ROWS = 20; // number of rows (y direction)
	const MARGIN = .5;
	const xlow = -MARGIN;
	const xhigh = COLUMNS + MARGIN;
	const ylow = -MARGIN;
	const yhigh = ROWS + MARGIN;
	const m = new Maze(COLUMNS, ROWS);
	const r = new Rat(.5, .5, 90, m);


	//
	// Setup keyboard events:
	//
	const TOP_VIEW = 0;
	const OBSERVATION_VIEW = 1;
	const RAT_VIEW = 2;

	//let currentView = TOP_VIEW;

	let currentView = TOP_VIEW;

	let spinLeft = false;
	let spinRight = false;
	let scurryForward = false;


	window.addEventListener("keydown", keyDown);
	function keyDown(event) {
		if (event.code == 'KeyW') {
			scurryForward = true;
		}
		if (event.code == 'KeyA') {
			spinLeft = true;
		}
		if (event.code == 'KeyD') {
			spinRight = true;
		}
		if (event.code == 'KeyT') {
			currentView = TOP_VIEW;
		}
		if (event.code == 'KeyO') {
			currentView = OBSERVATION_VIEW;
		}
		if (event.code == 'KeyR') {
			currentView = RAT_VIEW;
		}
	}
	window.addEventListener("keyup", keyUp);
	function keyUp(event) {
		if (event.code == 'KeyW') {
			scurryForward = false;
		}
		if (event.code == 'KeyA') {
			spinLeft = false;
		}
		if (event.code == 'KeyD') {
			spinRight = false;
		}
	}

	//
	// Main render loop
	//
	let previousTime = 0;
	function redraw(currentTime) {
		currentTime *= .001; // milliseconds to seconds
		let DT = currentTime - previousTime;
		if (DT > .1)
			DT = .1;
		previousTime = currentTime;

		// setup the ProjectionViewMatrix, which combines the PtojectionMatrix and the ViewMatrix
		let physicalToCSSPixelsRatio = 1;
		physicalToCSSPixelsRatio = window.devicePixelRatio; // Do this for no pixelation. Comment out for better speed.
		canvas.width = canvas.clientWidth * physicalToCSSPixelsRatio;
		canvas.height = canvas.clientHeight * physicalToCSSPixelsRatio;
		gl.viewport(0, 0, canvas.width, canvas.height); // (left, bottom, width, height)


		// Update the rat
		if (scurryForward) {
			r.scurryForward(DT);
		}
		if (spinLeft) {
			r.spinLeft(DT);
		}
		if (spinRight) {
			r.spinRight(DT);
		}

		if (currentView == TOP_VIEW)
			setTopView(gl, shaderProgram3d, xlow, xhigh, ylow, yhigh, canvas.width / canvas.height);
		if (currentView == OBSERVATION_VIEW)
			setObservationView(gl, shaderProgram3d, COLUMNS, ROWS, canvas.width / canvas.height);
		if (currentView == RAT_VIEW)
			setRatsView(gl, shaderProgram3d, COLUMNS, ROWS, canvas.width / canvas.height, r);

		// draw everything
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		m.draw(gl, shaderProgram3d, currentView);
		r.draw(gl, shaderProgram3d);

		requestAnimationFrame(redraw);
	}
	requestAnimationFrame(redraw);
};

function setTopView(gl, shaderProgram, xlow, xhigh, ylow, yhigh, canvasAspect) {
	const projectionViewMatrix = mat4.create();

	const width = xhigh - xlow; // includes margins
	const height = yhigh - ylow;
	if (canvasAspect >= width / height) {
		const newWidth = canvasAspect * height;
		const xmid = (xlow + xhigh) / 2;
		const xlowNew = xmid - newWidth / 2;
		const xhighNew = xmid + newWidth / 2;
		mat4.ortho(projectionViewMatrix, xlowNew, xhighNew, ylow, yhigh, -1, 1);
	}
	else {
		const newHeight = width / canvasAspect;
		const ymid = (ylow + yhigh) / 2;
		const ylowNew = ymid - newHeight / 2;
		const yhighNew = ymid + newHeight / 2;
		mat4.ortho(projectionViewMatrix, xlow, xhigh, ylowNew, yhighNew, -1, 1);
	}
	gl.uniformMatrix4fv(gl.getUniformLocation(shaderProgram, "uProjectionViewMatrix"), false, projectionViewMatrix);
}

function setObservationView(gl, shaderProgram, COLUMNS, ROWS, canvasAspect) {
	const projectionViewMatrix = mat4.create();
	const fov = 90 * Math.PI / 180;
	const near = 1;
	const far = (COLUMNS + ROWS) * 2;
	mat4.perspective(projectionViewMatrix, fov, canvasAspect, near, far);

	const lookAtMatrix = mat4.create();
	const eye = [COLUMNS * .91 / 2, -ROWS / 10, 3 * ROWS / 4];
	const at = [COLUMNS * .91 / 2, ROWS / 2, 0];
	const up = [0, 0, 1]
	mat4.lookAt(lookAtMatrix, eye, at, up);
	mat4.multiply(projectionViewMatrix, projectionViewMatrix, lookAtMatrix);

	gl.uniformMatrix4fv(gl.getUniformLocation(shaderProgram, "uProjectionViewMatrix"), false, projectionViewMatrix);

}

function setRatsView(gl, shaderProgram, COLUMNS, ROWS, canvasAspect, rat) {
	const projectionViewMatrix = mat4.create();

	const fov = 90 * Math.PI / 180;   // use fixed FOV
	const near = 0.1;
	const far = (COLUMNS + ROWS) * 2;

	mat4.perspective(projectionViewMatrix, fov, canvasAspect, near, far);

	const lookAtMatrix = mat4.create();

	const eye = [rat.x, rat.y, 0.5];

	const [lookX, lookY] = rat.calculateLookAt();
	const at = [lookX, lookY, 0.5];

	const up = [0, 0, 1];

	mat4.lookAt(lookAtMatrix, eye, at, up);
	mat4.multiply(projectionViewMatrix, projectionViewMatrix, lookAtMatrix);

	gl.uniformMatrix4fv(
		gl.getUniformLocation(shaderProgram, "uProjectionViewMatrix"),
		false,
		projectionViewMatrix
	);
}


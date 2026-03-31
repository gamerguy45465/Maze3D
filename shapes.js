function drawLineLoop(gl, shaderProgram, vertices, color = [0, 0, 0, 1]) {
	const vertexBufferObject = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBufferObject);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

	const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
	gl.vertexAttribPointer(
		positionAttribLocation,
		2,
		gl.FLOAT,
		false,
		0,
		0
	);
	gl.enableVertexAttribArray(positionAttribLocation);

	// disable color attribute for rat drawing
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertColor');
	if (colorAttribLocation !== -1) {
		gl.disableVertexAttribArray(colorAttribLocation);
		gl.vertexAttrib4fv(colorAttribLocation, color);
	}

	const colorUniformLocation = gl.getUniformLocation(shaderProgram, "uColor");
	if (colorUniformLocation)
		gl.uniform4fv(colorUniformLocation, color);

	gl.drawArrays(gl.LINE_LOOP, 0, vertices.length / 2);
}

function drawLines(gl, shaderProgram, vertices, color = [0, 0, 0, 1]) {
	const vertexBufferObject = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBufferObject);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

	const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
	gl.vertexAttribPointer(
		positionAttribLocation,
		2,
		gl.FLOAT,
		false,
		0,
		0
	);
	gl.enableVertexAttribArray(positionAttribLocation);

	// disable color attribute for rat drawing
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertColor');
	if (colorAttribLocation !== -1) {
		gl.disableVertexAttribArray(colorAttribLocation);
		gl.vertexAttrib4fv(colorAttribLocation, color);
	}

	const colorUniformLocation = gl.getUniformLocation(shaderProgram, "uColor");
	if (colorUniformLocation)
		gl.uniform4fv(colorUniformLocation, color);

	gl.drawArrays(gl.LINES, 0, vertices.length / 2);
}


function drawQuad(gl, shaderProgram, x1, y1, z1, x2, y2, z2, x3, y3, z3, x4, y4, z4, color = [0, 0, 0, 1]) {
	const vertices = [x1, y1, z1, x2, y2, z2, x3, y3, z3, x4, y4, z4];
	const vertexBufferObject = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBufferObject);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

	const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
	gl.vertexAttribPointer(
		positionAttribLocation,
		2,
		gl.FLOAT,
		false,
		0,
		0
	);
	gl.enableVertexAttribArray(positionAttribLocation);

	// disable color attribute for rat drawing
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertColor');
	if (colorAttribLocation !== -1) {
		gl.disableVertexAttribArray(colorAttribLocation);
		gl.vertexAttrib4fv(colorAttribLocation, color);
	}

	const colorUniformLocation = gl.getUniformLocation(shaderProgram, "uColor");
	if (colorUniformLocation)
		gl.uniform4fv(colorUniformLocation, color);

	gl.drawArrays(gl.TRIANGLE_FAN, 0, vertices.length / 2);
}




function createBuffer(gl, data) {
	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
	return buffer;
}

function bindPositionBuffer(gl, shaderProgram, buffer, dims) {
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
	gl.vertexAttribPointer(positionAttribLocation, dims, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(positionAttribLocation);
}

function bindColorBuffer(gl, shaderProgram, buffer) {
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertColor');
	if (colorAttribLocation === -1) return;
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.vertexAttribPointer(colorAttribLocation, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(colorAttribLocation);
}

export {drawLines, drawLineLoop, createBuffer, bindPositionBuffer, bindColorBuffer, drawQuad };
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
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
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
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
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
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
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
	const colorAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
	if (colorAttribLocation === -1) return;
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.vertexAttribPointer(colorAttribLocation, 2, gl.FLOAT, false, 6 * Float32Array.BYTES_PER_ELEMENT, 3 * Float32Array.BYTES_PER_ELEMENT);
	gl.enableVertexAttribArray(colorAttribLocation);
}


function drawUVVertices(gl, shaderProgram, vertices, style) {

	const vertexBufferObject = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBufferObject);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

	const positionAttribLocation = gl.getAttribLocation(shaderProgram, 'vertPosition');
	gl.vertexAttribPointer(
		positionAttribLocation, // Attribute location
		3, // Number of elements per attribute
		gl.FLOAT, // Type of elements
		gl.FALSE,
		6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
		0 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
	);
	gl.enableVertexAttribArray(positionAttribLocation);

	const uvAttribLocation = gl.getAttribLocation(shaderProgram, 'vertUV');
	gl.vertexAttribPointer(
		uvAttribLocation, // Attribute location
		2, // Number of elements per attribute
		gl.FLOAT, // Type of elements
		gl.FALSE,
		6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
		3 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
	);
	gl.enableVertexAttribArray(uvAttribLocation);

	const indexAttribLocation = gl.getAttribLocation(shaderProgram, 'vertIndex');
	gl.vertexAttribPointer(
		indexAttribLocation, // Attribute location
		1, // Number of elements per attribute
		gl.FLOAT, // Type of elements
		gl.FALSE,
		6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
		5 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
	);
	gl.enableVertexAttribArray(indexAttribLocation);

	gl.drawArrays(style, 0, vertices.length / (3 + 2 + 1));
}



function storeQuad(vertices, x1, y1, z1, u1,v1, i1, x2, y2, z2, u2,v2,i2, x3, y3, z3, u3,v3,i3, x4, y4, z4, u4,v4, i4) {
	vertices.push(x1, y1, z1, u1,v1,i1, x2, y2, z2, u2,v2,i2, x3, y3, z3, u3,v3,i3);
	vertices.push(x1, y1, z1, u1,v1,i1, x3, y3, z3, u3,v3,i3, x4, y4, z4, u4,v4,i4);
}




export {drawLines, drawLineLoop, createBuffer, bindPositionBuffer, bindColorBuffer, drawQuad, storeQuad, drawUVVertices };
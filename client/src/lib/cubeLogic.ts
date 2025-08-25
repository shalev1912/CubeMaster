import { CubeState, Position3D, CubePieceColors, CUBE_COLORS } from "./cubeTypes";

// Create a solved cube state
export function createSolvedCube(): CubeState {
  const cube: CubeState = {};
  
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        // Skip center piece
        if (x === 0 && y === 0 && z === 0) continue;
        
        const key = `${x},${y},${z}`;
        const colors: CubePieceColors = {
          front: z === 1 ? CUBE_COLORS.green : null,
          back: z === -1 ? CUBE_COLORS.blue : null,
          right: x === 1 ? CUBE_COLORS.red : null,
          left: x === -1 ? CUBE_COLORS.orange : null,
          up: y === 1 ? CUBE_COLORS.white : null,
          down: y === -1 ? CUBE_COLORS.yellow : null
        };
        
        cube[key] = colors;
      }
    }
  }
  
  return cube;
}

// Scramble the cube with random moves
export function scrambleCubeState(cubeState: CubeState): CubeState {
  const moves = ["R", "L", "U", "D", "F", "B"];
  const scrambleMoves = 20;
  let newState = { ...cubeState };
  
  for (let i = 0; i < scrambleMoves; i++) {
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    newState = rotateFace(newState, randomMove);
  }
  
  return newState;
}

// Rotate a face of the cube
export function rotateFace(cubeState: CubeState, face: string): CubeState {
  const newState = { ...cubeState };
  
  // Create deep copies of all pieces
  Object.keys(newState).forEach(key => {
    newState[key] = { ...newState[key] };
  });
  
  switch (face) {
    case "R": // Right face clockwise
      return rotateRightFace(newState);
    case "L": // Left face clockwise
      return rotateLeftFace(newState);
    case "U": // Up face clockwise
      return rotateUpFace(newState);
    case "D": // Down face clockwise
      return rotateDownFace(newState);
    case "F": // Front face clockwise
      return rotateFrontFace(newState);
    case "B": // Back face clockwise
      return rotateBackFace(newState);
    default:
      return newState;
  }
}

// Check if the cube is solved
export function checkSolved(cubeState: CubeState): boolean {
  const solvedState = createSolvedCube();
  
  for (const key in solvedState) {
    const current = cubeState[key];
    const solved = solvedState[key];
    
    if (!current || !solved) return false;
    
    // Check if all colors match
    if (
      current.front !== solved.front ||
      current.back !== solved.back ||
      current.right !== solved.right ||
      current.left !== solved.left ||
      current.up !== solved.up ||
      current.down !== solved.down
    ) {
      return false;
    }
  }
  
  return true;
}

// Undo a move by performing its inverse
export function undoMove(cubeState: CubeState, move: string): CubeState {
  // For simplicity, perform the move 3 times (equivalent to counter-clockwise)
  let newState = cubeState;
  for (let i = 0; i < 3; i++) {
    newState = rotateFace(newState, move);
  }
  return newState;
}

// Helper functions for rotating each face
function rotateRightFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (x = 1)
  const tempPieces = [
    newState["1,1,1"],   // top-front
    newState["1,1,-1"],  // top-back
    newState["1,-1,-1"], // bottom-back
    newState["1,-1,1"]   // bottom-front
  ];
  
  newState["1,1,1"] = tempPieces[3];
  newState["1,1,-1"] = tempPieces[0];
  newState["1,-1,-1"] = tempPieces[1];
  newState["1,-1,1"] = tempPieces[2];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["1,1,0"],   // top-middle
    newState["1,0,-1"],  // middle-back
    newState["1,-1,0"],  // bottom-middle
    newState["1,0,1"]    // middle-front
  ];
  
  newState["1,1,0"] = tempEdges[3];
  newState["1,0,-1"] = tempEdges[0];
  newState["1,-1,0"] = tempEdges[1];
  newState["1,0,1"] = tempEdges[2];
  
  return newState;
}

function rotateLeftFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (x = -1)
  const tempPieces = [
    newState["-1,1,1"],   // top-front
    newState["-1,1,-1"],  // top-back
    newState["-1,-1,-1"], // bottom-back
    newState["-1,-1,1"]   // bottom-front
  ];
  
  newState["-1,1,1"] = tempPieces[1];
  newState["-1,1,-1"] = tempPieces[2];
  newState["-1,-1,-1"] = tempPieces[3];
  newState["-1,-1,1"] = tempPieces[0];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["-1,1,0"],   // top-middle
    newState["-1,0,-1"],  // middle-back
    newState["-1,-1,0"],  // bottom-middle
    newState["-1,0,1"]    // middle-front
  ];
  
  newState["-1,1,0"] = tempEdges[1];
  newState["-1,0,-1"] = tempEdges[2];
  newState["-1,-1,0"] = tempEdges[3];
  newState["-1,0,1"] = tempEdges[0];
  
  return newState;
}

function rotateUpFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (y = 1)
  const tempPieces = [
    newState["-1,1,1"],  // left-front
    newState["1,1,1"],   // right-front
    newState["1,1,-1"],  // right-back
    newState["-1,1,-1"]  // left-back
  ];
  
  newState["-1,1,1"] = tempPieces[3];
  newState["1,1,1"] = tempPieces[0];
  newState["1,1,-1"] = tempPieces[1];
  newState["-1,1,-1"] = tempPieces[2];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["0,1,1"],   // middle-front
    newState["1,1,0"],   // right-middle
    newState["0,1,-1"],  // middle-back
    newState["-1,1,0"]   // left-middle
  ];
  
  newState["0,1,1"] = tempEdges[3];
  newState["1,1,0"] = tempEdges[0];
  newState["0,1,-1"] = tempEdges[1];
  newState["-1,1,0"] = tempEdges[2];
  
  return newState;
}

function rotateDownFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (y = -1)
  const tempPieces = [
    newState["-1,-1,1"],  // left-front
    newState["1,-1,1"],   // right-front
    newState["1,-1,-1"],  // right-back
    newState["-1,-1,-1"]  // left-back
  ];
  
  newState["-1,-1,1"] = tempPieces[1];
  newState["1,-1,1"] = tempPieces[2];
  newState["1,-1,-1"] = tempPieces[3];
  newState["-1,-1,-1"] = tempPieces[0];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["0,-1,1"],   // middle-front
    newState["1,-1,0"],   // right-middle
    newState["0,-1,-1"],  // middle-back
    newState["-1,-1,0"]   // left-middle
  ];
  
  newState["0,-1,1"] = tempEdges[1];
  newState["1,-1,0"] = tempEdges[2];
  newState["0,-1,-1"] = tempEdges[3];
  newState["-1,-1,0"] = tempEdges[0];
  
  return newState;
}

function rotateFrontFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (z = 1)
  const tempPieces = [
    newState["-1,1,1"],  // left-top
    newState["1,1,1"],   // right-top
    newState["1,-1,1"],  // right-bottom
    newState["-1,-1,1"]  // left-bottom
  ];
  
  newState["-1,1,1"] = tempPieces[3];
  newState["1,1,1"] = tempPieces[0];
  newState["1,-1,1"] = tempPieces[1];
  newState["-1,-1,1"] = tempPieces[2];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["0,1,1"],   // top-middle
    newState["1,0,1"],   // right-middle
    newState["0,-1,1"],  // bottom-middle
    newState["-1,0,1"]   // left-middle
  ];
  
  newState["0,1,1"] = tempEdges[3];
  newState["1,0,1"] = tempEdges[0];
  newState["0,-1,1"] = tempEdges[1];
  newState["-1,0,1"] = tempEdges[2];
  
  return newState;
}

function rotateBackFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the face itself (z = -1)
  const tempPieces = [
    newState["-1,1,-1"],  // left-top
    newState["1,1,-1"],   // right-top
    newState["1,-1,-1"],  // right-bottom
    newState["-1,-1,-1"]  // left-bottom
  ];
  
  newState["-1,1,-1"] = tempPieces[1];
  newState["1,1,-1"] = tempPieces[2];
  newState["1,-1,-1"] = tempPieces[3];
  newState["-1,-1,-1"] = tempPieces[0];
  
  // Rotate edge pieces
  const tempEdges = [
    newState["0,1,-1"],   // top-middle
    newState["1,0,-1"],   // right-middle
    newState["0,-1,-1"],  // bottom-middle
    newState["-1,0,-1"]   // left-middle
  ];
  
  newState["0,1,-1"] = tempEdges[1];
  newState["1,0,-1"] = tempEdges[2];
  newState["0,-1,-1"] = tempEdges[3];
  newState["-1,0,-1"] = tempEdges[0];
  
  return newState;
}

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
  // Check if each face has uniform colors
  const faces = {
    front: [] as number[],
    back: [] as number[],
    right: [] as number[],
    left: [] as number[],
    up: [] as number[],
    down: [] as number[]
  };

  // Collect all colors for each face
  for (const key in cubeState) {
    const piece = cubeState[key];
    if (!piece) continue;

    if (piece.front !== null) faces.front.push(piece.front);
    if (piece.back !== null) faces.back.push(piece.back);
    if (piece.right !== null) faces.right.push(piece.right);
    if (piece.left !== null) faces.left.push(piece.left);
    if (piece.up !== null) faces.up.push(piece.up);
    if (piece.down !== null) faces.down.push(piece.down);
  }

  // Check if each face has uniform color (all pieces same color)
  for (const [faceName, colors] of Object.entries(faces)) {
    if (colors.length === 0) continue;
    const firstColor = colors[0];
    if (!colors.every(color => color === firstColor)) {
      return false;
    }
  }

  // Additional check: make sure we have the right number of pieces per face (9 each)
  const expectedPiecesPerFace = 9;
  for (const [faceName, colors] of Object.entries(faces)) {
    if (colors.length !== 0 && colors.length !== expectedPiecesPerFace) {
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
  
  // Rotate the pieces on the right face (x = 1) clockwise when viewed from the right
  // Corner pieces
  const temp1 = { ...newState["1,1,1"] };   // top-front
  const temp2 = { ...newState["1,1,-1"] };  // top-back  
  const temp3 = { ...newState["1,-1,-1"] }; // bottom-back
  const temp4 = { ...newState["1,-1,1"] };  // bottom-front
  
  newState["1,1,1"] = temp4;   // bottom-front -> top-front
  newState["1,1,-1"] = temp1;  // top-front -> top-back
  newState["1,-1,-1"] = temp2; // top-back -> bottom-back
  newState["1,-1,1"] = temp3;  // bottom-back -> bottom-front
  
  // Edge pieces
  const tempEdge1 = { ...newState["1,1,0"] };   // top-middle
  const tempEdge2 = { ...newState["1,0,-1"] };  // middle-back
  const tempEdge3 = { ...newState["1,-1,0"] };  // bottom-middle
  const tempEdge4 = { ...newState["1,0,1"] };   // middle-front
  
  newState["1,1,0"] = tempEdge4;   // middle-front -> top-middle
  newState["1,0,-1"] = tempEdge1;  // top-middle -> middle-back
  newState["1,-1,0"] = tempEdge2;  // middle-back -> bottom-middle
  newState["1,0,1"] = tempEdge3;   // bottom-middle -> middle-front
  
  // Also need to update the colors of affected adjacent pieces
  rotateColorsClockwise(newState, "1,1,1", "right");
  rotateColorsClockwise(newState, "1,1,-1", "right");
  rotateColorsClockwise(newState, "1,-1,-1", "right");
  rotateColorsClockwise(newState, "1,-1,1", "right");
  rotateColorsClockwise(newState, "1,1,0", "right");
  rotateColorsClockwise(newState, "1,0,-1", "right");
  rotateColorsClockwise(newState, "1,-1,0", "right");
  rotateColorsClockwise(newState, "1,0,1", "right");
  
  return newState;
}

// Helper function to rotate colors on a piece for the face that's rotating
function rotateColorsClockwise(cubeState: CubeState, pieceKey: string, face: string) {
  const piece = cubeState[pieceKey];
  if (!piece) return;
  
  switch (face) {
    case "right": // Right face rotation affects front<->up<->back<->down colors
      const temp = piece.front;
      piece.front = piece.down;
      piece.down = piece.back;
      piece.back = piece.up;
      piece.up = temp;
      break;
      
    case "left": // Left face rotation  
      const tempL = piece.front;
      piece.front = piece.up;
      piece.up = piece.back;
      piece.back = piece.down;
      piece.down = tempL;
      break;
      
    case "up": // Up face rotation affects front<->left<->back<->right colors
      const tempU = piece.front;
      piece.front = piece.right;
      piece.right = piece.back;
      piece.back = piece.left;
      piece.left = tempU;
      break;
      
    case "down": // Down face rotation
      const tempD = piece.front;
      piece.front = piece.left;
      piece.left = piece.back;
      piece.back = piece.right;
      piece.right = tempD;
      break;
      
    case "front": // Front face rotation affects up<->left<->down<->right colors
      const tempF = piece.up;
      piece.up = piece.right;
      piece.right = piece.down;
      piece.down = piece.left;
      piece.left = tempF;
      break;
      
    case "back": // Back face rotation
      const tempB = piece.up;
      piece.up = piece.left;
      piece.left = piece.down;
      piece.down = piece.right;
      piece.right = tempB;
      break;
  }
}

function rotateLeftFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the pieces on the left face (x = -1) clockwise when viewed from the left
  // Corner pieces
  const temp1 = { ...newState["-1,1,1"] };   // top-front
  const temp2 = { ...newState["-1,1,-1"] };  // top-back  
  const temp3 = { ...newState["-1,-1,-1"] }; // bottom-back
  const temp4 = { ...newState["-1,-1,1"] };  // bottom-front
  
  newState["-1,1,1"] = temp2;   // top-back -> top-front
  newState["-1,1,-1"] = temp3;  // bottom-back -> top-back
  newState["-1,-1,-1"] = temp4; // bottom-front -> bottom-back
  newState["-1,-1,1"] = temp1;  // top-front -> bottom-front
  
  // Edge pieces
  const tempEdge1 = { ...newState["-1,1,0"] };   // top-middle
  const tempEdge2 = { ...newState["-1,0,-1"] };  // middle-back
  const tempEdge3 = { ...newState["-1,-1,0"] };  // bottom-middle
  const tempEdge4 = { ...newState["-1,0,1"] };   // middle-front
  
  newState["-1,1,0"] = tempEdge2;   // middle-back -> top-middle
  newState["-1,0,-1"] = tempEdge3;  // bottom-middle -> middle-back
  newState["-1,-1,0"] = tempEdge4;  // middle-front -> bottom-middle
  newState["-1,0,1"] = tempEdge1;   // top-middle -> middle-front
  
  // Update colors for affected pieces
  rotateColorsClockwise(newState, "-1,1,1", "left");
  rotateColorsClockwise(newState, "-1,1,-1", "left");
  rotateColorsClockwise(newState, "-1,-1,-1", "left");
  rotateColorsClockwise(newState, "-1,-1,1", "left");
  rotateColorsClockwise(newState, "-1,1,0", "left");
  rotateColorsClockwise(newState, "-1,0,-1", "left");
  rotateColorsClockwise(newState, "-1,-1,0", "left");
  rotateColorsClockwise(newState, "-1,0,1", "left");
  
  return newState;
}

function rotateUpFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the pieces on the up face (y = 1) clockwise when viewed from above
  // Corner pieces  
  const temp1 = { ...newState["-1,1,1"] };  // left-front
  const temp2 = { ...newState["1,1,1"] };   // right-front
  const temp3 = { ...newState["1,1,-1"] };  // right-back
  const temp4 = { ...newState["-1,1,-1"] }; // left-back
  
  newState["-1,1,1"] = temp4;  // left-back -> left-front
  newState["1,1,1"] = temp1;   // left-front -> right-front
  newState["1,1,-1"] = temp2;  // right-front -> right-back
  newState["-1,1,-1"] = temp3; // right-back -> left-back
  
  // Edge pieces
  const tempEdge1 = { ...newState["0,1,1"] };   // middle-front
  const tempEdge2 = { ...newState["1,1,0"] };   // right-middle
  const tempEdge3 = { ...newState["0,1,-1"] };  // middle-back
  const tempEdge4 = { ...newState["-1,1,0"] };  // left-middle
  
  newState["0,1,1"] = tempEdge4;   // left-middle -> middle-front
  newState["1,1,0"] = tempEdge1;   // middle-front -> right-middle
  newState["0,1,-1"] = tempEdge2;  // right-middle -> middle-back
  newState["-1,1,0"] = tempEdge3;  // middle-back -> left-middle
  
  // Update colors for affected pieces
  rotateColorsClockwise(newState, "-1,1,1", "up");
  rotateColorsClockwise(newState, "1,1,1", "up");
  rotateColorsClockwise(newState, "1,1,-1", "up");
  rotateColorsClockwise(newState, "-1,1,-1", "up");
  rotateColorsClockwise(newState, "0,1,1", "up");
  rotateColorsClockwise(newState, "1,1,0", "up");
  rotateColorsClockwise(newState, "0,1,-1", "up");
  rotateColorsClockwise(newState, "-1,1,0", "up");
  
  return newState;
}

function rotateDownFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the pieces on the down face (y = -1) clockwise when viewed from below
  // Corner pieces  
  const temp1 = { ...newState["-1,-1,1"] };  // left-front
  const temp2 = { ...newState["1,-1,1"] };   // right-front
  const temp3 = { ...newState["1,-1,-1"] };  // right-back
  const temp4 = { ...newState["-1,-1,-1"] }; // left-back
  
  newState["-1,-1,1"] = temp2;  // right-front -> left-front
  newState["1,-1,1"] = temp3;   // right-back -> right-front
  newState["1,-1,-1"] = temp4;  // left-back -> right-back
  newState["-1,-1,-1"] = temp1; // left-front -> left-back
  
  // Edge pieces
  const tempEdge1 = { ...newState["0,-1,1"] };   // middle-front
  const tempEdge2 = { ...newState["1,-1,0"] };   // right-middle
  const tempEdge3 = { ...newState["0,-1,-1"] };  // middle-back
  const tempEdge4 = { ...newState["-1,-1,0"] };  // left-middle
  
  newState["0,-1,1"] = tempEdge2;   // right-middle -> middle-front
  newState["1,-1,0"] = tempEdge3;   // middle-back -> right-middle
  newState["0,-1,-1"] = tempEdge4;  // left-middle -> middle-back
  newState["-1,-1,0"] = tempEdge1;  // middle-front -> left-middle
  
  // Update colors for affected pieces
  rotateColorsClockwise(newState, "-1,-1,1", "down");
  rotateColorsClockwise(newState, "1,-1,1", "down");
  rotateColorsClockwise(newState, "1,-1,-1", "down");
  rotateColorsClockwise(newState, "-1,-1,-1", "down");
  rotateColorsClockwise(newState, "0,-1,1", "down");
  rotateColorsClockwise(newState, "1,-1,0", "down");
  rotateColorsClockwise(newState, "0,-1,-1", "down");
  rotateColorsClockwise(newState, "-1,-1,0", "down");
  
  return newState;
}

function rotateFrontFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the pieces on the front face (z = 1) clockwise when viewed from front
  // Corner pieces
  const temp1 = { ...newState["-1,1,1"] };  // left-top
  const temp2 = { ...newState["1,1,1"] };   // right-top
  const temp3 = { ...newState["1,-1,1"] };  // right-bottom
  const temp4 = { ...newState["-1,-1,1"] }; // left-bottom
  
  newState["-1,1,1"] = temp4;  // left-bottom -> left-top
  newState["1,1,1"] = temp1;   // left-top -> right-top
  newState["1,-1,1"] = temp2;  // right-top -> right-bottom
  newState["-1,-1,1"] = temp3; // right-bottom -> left-bottom
  
  // Edge pieces
  const tempEdge1 = { ...newState["0,1,1"] };   // top-middle
  const tempEdge2 = { ...newState["1,0,1"] };   // right-middle
  const tempEdge3 = { ...newState["0,-1,1"] };  // bottom-middle
  const tempEdge4 = { ...newState["-1,0,1"] };  // left-middle
  
  newState["0,1,1"] = tempEdge4;   // left-middle -> top-middle
  newState["1,0,1"] = tempEdge1;   // top-middle -> right-middle
  newState["0,-1,1"] = tempEdge2;  // right-middle -> bottom-middle
  newState["-1,0,1"] = tempEdge3;  // bottom-middle -> left-middle
  
  // Update colors for affected pieces
  rotateColorsClockwise(newState, "-1,1,1", "front");
  rotateColorsClockwise(newState, "1,1,1", "front");
  rotateColorsClockwise(newState, "1,-1,1", "front");
  rotateColorsClockwise(newState, "-1,-1,1", "front");
  rotateColorsClockwise(newState, "0,1,1", "front");
  rotateColorsClockwise(newState, "1,0,1", "front");
  rotateColorsClockwise(newState, "0,-1,1", "front");
  rotateColorsClockwise(newState, "-1,0,1", "front");
  
  return newState;
}

function rotateBackFace(cubeState: CubeState): CubeState {
  const newState = { ...cubeState };
  
  // Rotate the pieces on the back face (z = -1) clockwise when viewed from back
  // Corner pieces
  const temp1 = { ...newState["-1,1,-1"] };  // left-top
  const temp2 = { ...newState["1,1,-1"] };   // right-top
  const temp3 = { ...newState["1,-1,-1"] };  // right-bottom
  const temp4 = { ...newState["-1,-1,-1"] }; // left-bottom
  
  newState["-1,1,-1"] = temp2;  // right-top -> left-top
  newState["1,1,-1"] = temp3;   // right-bottom -> right-top
  newState["1,-1,-1"] = temp4;  // left-bottom -> right-bottom
  newState["-1,-1,-1"] = temp1; // left-top -> left-bottom
  
  // Edge pieces
  const tempEdge1 = { ...newState["0,1,-1"] };   // top-middle
  const tempEdge2 = { ...newState["1,0,-1"] };   // right-middle
  const tempEdge3 = { ...newState["0,-1,-1"] };  // bottom-middle
  const tempEdge4 = { ...newState["-1,0,-1"] };  // left-middle
  
  newState["0,1,-1"] = tempEdge2;   // right-middle -> top-middle
  newState["1,0,-1"] = tempEdge3;   // bottom-middle -> right-middle
  newState["0,-1,-1"] = tempEdge4;  // left-middle -> bottom-middle
  newState["-1,0,-1"] = tempEdge1;  // top-middle -> left-middle
  
  // Update colors for affected pieces
  rotateColorsClockwise(newState, "-1,1,-1", "back");
  rotateColorsClockwise(newState, "1,1,-1", "back");
  rotateColorsClockwise(newState, "1,-1,-1", "back");
  rotateColorsClockwise(newState, "-1,-1,-1", "back");
  rotateColorsClockwise(newState, "0,1,-1", "back");
  rotateColorsClockwise(newState, "1,0,-1", "back");
  rotateColorsClockwise(newState, "0,-1,-1", "back");
  rotateColorsClockwise(newState, "-1,0,-1", "back");
  
  return newState;
}

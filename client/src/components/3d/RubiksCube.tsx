import { useRef, useState, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import * as THREE from "three";
import { CubePiece } from "./CubePiece";
import { useCube, MOVEMENT_TYPES } from "../../lib/stores/useCube";
import { useAudio } from "../../lib/stores/useAudio";
import { CUBE_COLORS, CubeState, Position3D } from "../../lib/cubeTypes";
import { checkSolved, rotateFace } from "../../lib/cubeLogic";

export function RubiksCube() {
  const groupRef = useRef<Group>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const { cubeState, setCubeState, addMove, isScrambling, selectedSkin, autoRotate, movementType } = useCube();
  const { playHit, playSuccess } = useAudio();

  // Auto-rotation when not interacting (can be toggled)
  useFrame((state, delta) => {
    if (groupRef.current && !isAnimating && autoRotate) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });

  const handlePieceClick = useCallback((position: Position3D) => {
    if (isAnimating || isScrambling) return;

    // Determine which face to rotate based on the clicked piece
    let face: string | null = null;
    
    if (position.x === 1) face = "R"; // Right face
    else if (position.x === -1) face = "L"; // Left face
    else if (position.y === 1) face = "U"; // Up face
    else if (position.y === -1) face = "D"; // Down face
    else if (position.z === 1) face = "F"; // Front face
    else if (position.z === -1) face = "B"; // Back face

    if (face) {
      performRotation(face);
    }
  }, [isAnimating, isScrambling]);

  const performRotation = useCallback((face: string) => {
    setIsAnimating(true);
    playHit();

    // Perform the rotation logic
    const newState = rotateFace(cubeState, face);
    setCubeState(newState);
    addMove(face);

    // Use the selected movement type's duration
    const animationDuration = MOVEMENT_TYPES[movementType].animationDuration;

    // Check if solved
    setTimeout(() => {
      if (checkSolved(newState)) {
        playSuccess();
        console.log("Cube solved!");
      }
      setIsAnimating(false);
    }, animationDuration);
  }, [cubeState, setCubeState, addMove, playHit, playSuccess, movementType]);

  const renderCubePieces = () => {
    const pieces = [];
    
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          // Skip the center piece (it's invisible)
          if (x === 0 && y === 0 && z === 0) continue;
          
          const position: Position3D = { x, y, z };
          const pieceState = cubeState[`${x},${y},${z}`];
          
          if (pieceState) {
            pieces.push(
              <CubePiece
                key={`${x}-${y}-${z}`}
                position={position}
                colors={pieceState}
                onClick={() => handlePieceClick(position)}
                skin={selectedSkin}
              />
            );
          }
        }
      }
    }
    
    return pieces;
  };

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-10, 10, -5]} intensity={0.3} />
      
      {renderCubePieces()}
    </group>
  );
}

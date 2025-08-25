import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { CubeState, CubeSkin, CubeType, CUBE_SKINS, CUBE_TYPES } from "../cubeTypes";
import { createSolvedCube, scrambleCubeState, rotateFace, checkSolved, undoMove } from "../cubeLogic";

interface CubeStore {
  // Cube state
  cubeState: CubeState;
  isSolved: boolean;
  isScrambling: boolean;
  moveHistory: string[];
  
  // Customization
  selectedSkin: CubeSkin;
  selectedType: CubeType;
  ownedSkins: string[];
  ownedTypes: string[];
  
  // Actions
  setCubeState: (state: CubeState) => void;
  scrambleCube: () => void;
  resetCube: () => void;
  addMove: (move: string) => void;
  undoLastMove: () => void;
  
  // Customization actions
  setSelectedSkin: (skin: CubeSkin) => void;
  setSelectedType: (type: CubeType) => void;
  purchaseSkin: (skinId: string) => Promise<void>;
  purchaseType: (typeId: string) => Promise<void>;
}

export const useCube = create<CubeStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    cubeState: createSolvedCube(),
    isSolved: true,
    isScrambling: false,
    moveHistory: [],
    
    // Default customization
    selectedSkin: CUBE_SKINS.classic,
    selectedType: CUBE_TYPES.classic3x3,
    ownedSkins: ["classic"], // Everyone starts with classic skin
    ownedTypes: ["classic3x3"], // Everyone starts with 3x3 cube
    
    setCubeState: (state) => {
      const solved = checkSolved(state);
      set({ cubeState: state, isSolved: solved });
    },
    
    scrambleCube: () => {
      set({ isScrambling: true });
      
      setTimeout(() => {
        const scrambledState = scrambleCubeState(get().cubeState);
        set({ 
          cubeState: scrambledState, 
          isSolved: false, 
          isScrambling: false,
          moveHistory: [] // Reset move history on scramble
        });
      }, 100);
    },
    
    resetCube: () => {
      const solvedState = createSolvedCube();
      set({ 
        cubeState: solvedState, 
        isSolved: true,
        moveHistory: []
      });
    },
    
    addMove: (move) => {
      set((state) => ({
        moveHistory: [...state.moveHistory, move]
      }));
    },
    
    undoLastMove: () => {
      const { moveHistory, cubeState } = get();
      if (moveHistory.length === 0) return;
      
      const lastMove = moveHistory[moveHistory.length - 1];
      const undoState = undoMove(cubeState, lastMove);
      
      set({
        cubeState: undoState,
        moveHistory: moveHistory.slice(0, -1),
        isSolved: checkSolved(undoState)
      });
    },
    
    setSelectedSkin: (skin) => {
      set({ selectedSkin: skin });
    },
    
    setSelectedType: (type) => {
      set({ selectedType: type });
      // Reset cube when changing type
      const solvedState = createSolvedCube();
      set({ 
        cubeState: solvedState, 
        isSolved: true,
        moveHistory: []
      });
    },
    
    purchaseSkin: async (skinId) => {
      const skin = CUBE_SKINS[skinId];
      if (!skin) throw new Error("Skin not found");
      
      // TODO: Implement actual purchase logic with backend
      // For now, just add to owned skins
      set((state) => ({
        ownedSkins: [...state.ownedSkins, skinId]
      }));
    },
    
    purchaseType: async (typeId) => {
      const type = CUBE_TYPES[typeId];
      if (!type) throw new Error("Cube type not found");
      
      // TODO: Implement actual purchase logic with backend
      // For now, just add to owned types
      set((state) => ({
        ownedTypes: [...state.ownedTypes, typeId]
      }));
    }
  }))
);

// Subscribe to cube state changes for solve detection
useCube.subscribe(
  (state) => state.isSolved,
  (isSolved) => {
    if (isSolved) {
      console.log("Cube solved!");
      // TODO: Send solve time to backend for leaderboards
    }
  }
);

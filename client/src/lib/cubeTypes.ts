// Color constants for the cube faces
export const CUBE_COLORS = {
  white: 0xffffff,
  yellow: 0xffff00,
  red: 0xff0000,
  orange: 0xff8000,
  blue: 0x0000ff,
  green: 0x00ff00
} as const;

// Position type for cube pieces
export interface Position3D {
  x: number;
  y: number;
  z: number;
}

// Colors for each face of a cube piece
export interface CubePieceColors {
  front: number | null;  // +Z face
  back: number | null;   // -Z face
  right: number | null;  // +X face
  left: number | null;   // -X face
  up: number | null;     // +Y face
  down: number | null;   // -Y face
}

// State of the entire cube (mapping position keys to piece colors)
export interface CubeState {
  [key: string]: CubePieceColors;
}

// Cube skin interface
export interface CubeSkin {
  id: string;
  name: string;
  description: string;
  price: number;
  premium: boolean;
  opacity: number;
  metallic: boolean;
}

// Cube type interface
export interface CubeType {
  id: string;
  name: string;
  description: string;
  size: number; // 2x2, 3x3, 4x4, etc.
  price: number;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert";
}

// Available cube skins
export const CUBE_SKINS: Record<string, CubeSkin> = {
  classic: {
    id: "classic",
    name: "Classic",
    description: "The original Rubik's cube appearance",
    price: 0,
    premium: false,
    opacity: 1,
    metallic: false
  },
  glossy: {
    id: "glossy",
    name: "Glossy",
    description: "Shiny, reflective surface",
    price: 100,
    premium: false,
    opacity: 1,
    metallic: true
  },
  transparent: {
    id: "transparent",
    name: "Transparent",
    description: "See-through cube pieces",
    price: 150,
    premium: false,
    opacity: 0.7,
    metallic: false
  },
  neon: {
    id: "neon",
    name: "Neon Glow",
    description: "Bright neon colors that glow",
    price: 250,
    premium: true,
    opacity: 1,
    metallic: false
  },
  wood: {
    id: "wood",
    name: "Wooden",
    description: "Natural wood texture",
    price: 200,
    premium: false,
    opacity: 1,
    metallic: false
  },
  gold: {
    id: "gold",
    name: "Golden",
    description: "Luxurious gold finish",
    price: 500,
    premium: true,
    opacity: 1,
    metallic: true
  }
};

// Available cube types
export const CUBE_TYPES: Record<string, CubeType> = {
  classic3x3: {
    id: "classic3x3",
    name: "Classic 3x3",
    description: "The original Rubik's cube",
    size: 3,
    price: 0,
    difficulty: "Medium"
  },
  simple2x2: {
    id: "simple2x2",
    name: "Pocket Cube 2x2",
    description: "Smaller and simpler version",
    size: 2,
    price: 50,
    difficulty: "Easy"
  },
  advanced4x4: {
    id: "advanced4x4",
    name: "Revenge 4x4",
    description: "More complex with center pieces",
    size: 4,
    price: 300,
    difficulty: "Hard"
  },
  master5x5: {
    id: "master5x5",
    name: "Professor 5x5",
    description: "The ultimate challenge",
    size: 5,
    price: 500,
    difficulty: "Expert"
  },
  pyramid: {
    id: "pyramid",
    name: "Pyraminx",
    description: "Triangular puzzle cube",
    size: 3,
    price: 200,
    difficulty: "Medium"
  },
  megaminx: {
    id: "megaminx",
    name: "Megaminx",
    description: "12-sided dodecahedron puzzle",
    size: 3,
    price: 400,
    difficulty: "Expert"
  }
};

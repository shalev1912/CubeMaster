import { useRef, useState } from "react";
import { Mesh } from "three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Position3D, CubePieceColors, CubeSkin } from "../../lib/cubeTypes";

interface CubePieceProps {
  position: Position3D;
  colors: CubePieceColors;
  onClick: () => void;
  skin: CubeSkin;
}

export function CubePiece({ position, colors, onClick, skin }: CubePieceProps) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Scale animation on hover
  useFrame(() => {
    if (meshRef.current) {
      const targetScale = hovered ? 1.05 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  // Create materials for each face
  const createMaterials = () => {
    const materials: THREE.Material[] = [];
    
    // Order: +X, -X, +Y, -Y, +Z, -Z (right, left, up, down, front, back)
    const faceColors = [
      colors.right,   // +X (right)
      colors.left,    // -X (left) 
      colors.up,      // +Y (up)
      colors.down,    // -Y (down)
      colors.front,   // +Z (front)
      colors.back     // -Z (back)
    ];

    faceColors.forEach(color => {
      if (color !== null) {
        const material = new THREE.MeshLambertMaterial({ 
          color: color,
          transparent: skin.opacity < 1,
          opacity: skin.opacity
        });
        
        if (skin.metallic) {
          material.transparent = false;
          material.opacity = 1;
          const metalMaterial = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.8,
            roughness: 0.2
          });
          materials.push(metalMaterial);
        } else {
          materials.push(material);
        }
      } else {
        // Dark gray material for internal faces (instead of pure black)
        materials.push(new THREE.MeshLambertMaterial({ 
          color: 0x202020,
          transparent: true,
          opacity: 0.1
        }));
      }
    });

    return materials;
  };

  const materials = createMaterials();

  return (
    <mesh
      ref={meshRef}
      position={[position.x * 1.1, position.y * 1.1, position.z * 1.1]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      {materials.map((material, index) => (
        <primitive key={index} object={material} attach={`material-${index}`} />
      ))}
    </mesh>
  );
}

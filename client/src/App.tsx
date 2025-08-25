import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/inter";

import { Scene } from "./components/3d/Scene";
import { HomePage } from "./components/ui/HomePage";
import { LoginForm } from "./components/auth/LoginForm";
import { RegisterForm } from "./components/auth/RegisterForm";
import { ShopPage } from "./components/shop/ShopPage";
import { MultiplayerLobby } from "./components/multiplayer/MultiplayerLobby";
import { GameRoom } from "./components/multiplayer/GameRoom";
import { Leaderboard } from "./components/ui/Leaderboard";
import { Tutorial } from "./components/game/Tutorial";
import { GameTimer } from "./components/game/GameTimer";
import { GameControls } from "./components/game/GameControls";

import { useAuth } from "./lib/stores/useAuth";
import { useGame } from "./lib/stores/useGame";
import { useAudio } from "./lib/stores/useAudio";
import { queryClient } from "./lib/queryClient";

// Define control keys for the game
enum Controls {
  rotateLeft = "rotateLeft",
  rotateRight = "rotateRight", 
  rotateUp = "rotateUp",
  rotateDown = "rotateDown",
  scramble = "scramble",
  reset = "reset",
  undo = "undo"
}

const controls = [
  { name: Controls.rotateLeft, keys: ["ArrowLeft", "KeyA"] },
  { name: Controls.rotateRight, keys: ["ArrowRight", "KeyD"] },
  { name: Controls.rotateUp, keys: ["ArrowUp", "KeyW"] },
  { name: Controls.rotateDown, keys: ["ArrowDown", "KeyS"] },
  { name: Controls.scramble, keys: ["KeyR"] },
  { name: Controls.reset, keys: ["KeyT"] },
  { name: Controls.undo, keys: ["KeyZ"] }
];

type AppPage = "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial";

function App() {
  const { user, isAuthenticated } = useAuth();
  const { phase } = useGame();
  const [currentPage, setCurrentPage] = useState<AppPage>("home");
  const [showCanvas, setShowCanvas] = useState(false);

  // Initialize audio
  useEffect(() => {
    const backgroundMusic = new Audio("/sounds/background.mp3");
    const hitSound = new Audio("/sounds/hit.mp3");
    const successSound = new Audio("/sounds/success.mp3");
    
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.1;
    
    useAudio.getState().setBackgroundMusic(backgroundMusic);
    useAudio.getState().setHitSound(hitSound);
    useAudio.getState().setSuccessSound(successSound);
  }, []);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "login":
        return <LoginForm onNavigate={handleNavigate} />;
      case "register":
        return <RegisterForm onNavigate={handleNavigate} />;
      case "shop":
        return <ShopPage onNavigate={handleNavigate} />;
      case "multiplayer":
        return <MultiplayerLobby onNavigate={handleNavigate} />;
      case "room":
        return <GameRoom onNavigate={handleNavigate} />;
      case "leaderboard":
        return <Leaderboard onNavigate={handleNavigate} />;
      case "tutorial":
        return (
          <div className="relative w-full h-full">
            {showCanvas && (
              <KeyboardControls map={controls}>
                <Canvas
                  className="touch-none"
                  shadows
                  camera={{
                    position: [5, 5, 5],
                    fov: 45,
                    near: 0.1,
                    far: 1000
                  }}
                  gl={{
                    antialias: true,
                    powerPreference: "default"
                  }}
                >
                  <color attach="background" args={["#1a1a1a"]} />
                  <Suspense fallback={null}>
                    <Scene />
                  </Suspense>
                </Canvas>
                <Tutorial onNavigate={handleNavigate} />
              </KeyboardControls>
            )}
          </div>
        );
      case "game":
        return (
          <div className="relative w-full h-full">
            {showCanvas && (
              <KeyboardControls map={controls}>
                <Canvas
                  className="touch-none"
                  shadows
                  camera={{
                    position: [5, 5, 5],
                    fov: 45,
                    near: 0.1,
                    far: 1000
                  }}
                  gl={{
                    antialias: true,
                    powerPreference: "default"
                  }}
                >
                  <color attach="background" args={["#1a1a1a"]} />
                  <Suspense fallback={null}>
                    <Scene />
                  </Suspense>
                </Canvas>
                <GameTimer />
                <GameControls onNavigate={handleNavigate} />
              </KeyboardControls>
            )}
          </div>
        );
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
        {renderPage()}
      </div>
    </QueryClientProvider>
  );
}

export default App;

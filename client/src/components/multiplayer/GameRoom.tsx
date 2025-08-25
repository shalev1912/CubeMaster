import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { KeyboardControls } from "@react-three/drei";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { ArrowLeft, Users, Trophy, Timer } from "lucide-react";
import { Scene } from "../3d/Scene";
import { useMultiplayer } from "../../lib/stores/useMultiplayer";
import { useAuth } from "../../lib/stores/useAuth";

interface GameRoomProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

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

export function GameRoom({ onNavigate }: GameRoomProps) {
  const { user } = useAuth();
  const { 
    currentRoom, 
    roomPlayers, 
    gameState, 
    leaveRoom, 
    startGame, 
    sendMove 
  } = useMultiplayer();
  
  const [gameTime, setGameTime] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!currentRoom) {
      onNavigate("multiplayer");
      return;
    }
  }, [currentRoom, onNavigate]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (gameState?.status === "playing") {
      interval = setInterval(() => {
        setGameTime(prev => prev + 10);
      }, 10);
    }
    
    return () => clearInterval(interval);
  }, [gameState?.status]);

  const handleLeaveRoom = async () => {
    await leaveRoom();
    onNavigate("multiplayer");
  };

  const handleStartGame = async () => {
    if (currentRoom && roomPlayers.length >= 2) {
      await startGame();
    }
  };

  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  if (!currentRoom) {
    return null;
  }

  const isHost = currentRoom.hostId === user?.id;
  const canStartGame = isHost && roomPlayers.length >= 2 && gameState?.status === "waiting";

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Game Canvas */}
      {gameState?.status === "playing" && (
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
        </KeyboardControls>
      )}
      
      {/* Room Info */}
      <Card className="absolute top-4 left-4 bg-black/80 border-white/20">
        <CardContent className="p-4">
          <div className="text-white">
            <h2 className="text-lg font-bold mb-2">{currentRoom.name}</h2>
            <div className="text-sm space-y-1">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>{roomPlayers.length}/2 players</span>
              </div>
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4" />
                <span>{formatTime(gameTime)}</span>
              </div>
              <div className="text-xs text-gray-400">
                Status: {gameState?.status || "waiting"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Players List */}
      <Card className="absolute top-4 right-4 bg-black/80 border-white/20">
        <CardContent className="p-4">
          <div className="text-white">
            <h3 className="text-lg font-semibold mb-3">Players</h3>
            <div className="space-y-2">
              {roomPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-2 bg-white/10 rounded"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{player.username}</span>
                    {player.id === currentRoom.hostId && (
                      <span className="text-xs bg-yellow-600 px-2 py-1 rounded">Host</span>
                    )}
                  </div>
                  
                  {gameState?.status === "playing" && (
                    <div className="text-xs">
                      <div>Moves: {player.moves || 0}</div>
                      {player.solved && (
                        <div className="text-green-400 flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          Solved!
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Game Controls */}
      <Card className="absolute bottom-4 left-4 bg-black/80 border-white/20">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Button
              onClick={handleLeaveRoom}
              variant="outline"
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white border-red-500"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Leave Room
            </Button>
            
            {canStartGame && (
              <Button
                onClick={handleStartGame}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Start Game
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Waiting Screen */}
      {gameState?.status === "waiting" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4 bg-black/80 border-white/20">
            <CardContent className="p-6 text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Waiting for Players</h2>
              <p className="text-gray-300 mb-6">
                {roomPlayers.length < 2 
                  ? "Waiting for another player to join..."
                  : isHost 
                    ? "Ready to start! Click the start button when everyone is ready."
                    : "Waiting for host to start the game..."
                }
              </p>
              
              <div className="space-y-2">
                {roomPlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-center gap-2 text-white"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>{player.username}</span>
                    {player.id === currentRoom.hostId && (
                      <span className="text-xs bg-yellow-600 px-2 py-1 rounded">Host</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Game Over Screen */}
      {gameState?.status === "finished" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4 bg-black/80 border-white/20">
            <CardContent className="p-6 text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Game Over!</h2>
              
              {gameState.winner && (
                <div className="mb-6">
                  <div className="flex items-center justify-center gap-2 text-yellow-400 mb-2">
                    <Trophy className="w-6 h-6" />
                    <span className="text-xl font-semibold">Winner</span>
                  </div>
                  <p className="text-white text-lg">
                    {gameState.winner.username}
                  </p>
                  <p className="text-gray-300 text-sm">
                    Time: {formatTime(gameState.winner.time || 0)}
                  </p>
                </div>
              )}
              
              <div className="space-y-2 mb-6">
                <h3 className="text-white font-medium">Final Results:</h3>
                {roomPlayers
                  .sort((a, b) => (a.solveTime || Infinity) - (b.solveTime || Infinity))
                  .map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-2 bg-white/10 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">
                          #{index + 1} {player.username}
                        </span>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-white">
                          {player.solved ? formatTime(player.solveTime || 0) : "DNF"}
                        </div>
                        <div className="text-gray-400">
                          {player.moves || 0} moves
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
              
              <Button
                onClick={handleLeaveRoom}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Back to Lobby
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { useCube } from "../../lib/stores/useCube";
import { Volume2, VolumeX, Home, RotateCcw, Shuffle } from "lucide-react";
import { useAudio } from "../../lib/stores/useAudio";

interface GameControlsProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

export function GameControls({ onNavigate }: GameControlsProps) {
  const { scrambleCube, resetCube, undoLastMove, moveHistory } = useCube();
  const { isMuted, toggleMute } = useAudio();

  return (
    <Card className="absolute top-4 right-4 bg-black/80 border-white/20">
      <CardContent className="p-4">
        <div className="flex flex-col gap-2">
          <div className="text-white text-sm font-semibold mb-2">Controls</div>
          
          <Button
            onClick={() => scrambleCube()}
            variant="outline"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white border-blue-500"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Scramble (R)
          </Button>
          
          <Button
            onClick={() => resetCube()}
            variant="outline"
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white border-green-500"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset (T)
          </Button>
          
          <Button
            onClick={() => undoLastMove()}
            disabled={moveHistory.length === 0}
            variant="outline"
            size="sm"
            className="bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-500 disabled:opacity-50"
          >
            Undo (Z)
          </Button>
          
          <Button
            onClick={() => toggleMute()}
            variant="outline"
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white border-purple-500"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          
          <Button
            onClick={() => onNavigate("home")}
            variant="outline"
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white border-red-500"
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
          
          <div className="text-xs text-gray-400 mt-2">
            <div>Click faces to rotate</div>
            <div>Use arrow keys</div>
            <div>Moves: {moveHistory.length}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

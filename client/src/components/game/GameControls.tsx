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
    <Card className="absolute top-2 right-2 md:top-4 md:right-4 bg-black/80 border-white/20 w-auto md:w-auto max-w-[90vw] md:max-w-none">
      <CardContent className="p-2 md:p-4">
        <div className="flex flex-col gap-1 md:gap-2">
          <div className="text-white text-xs md:text-sm font-semibold mb-1 md:mb-2">Controls</div>
          
          <Button
            onClick={() => scrambleCube()}
            variant="outline"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white border-blue-500 h-8 md:h-9 text-xs md:text-sm"
          >
            <Shuffle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Scramble (R)</span>
            <span className="sm:hidden">Scramble</span>
          </Button>
          
          <Button
            onClick={() => resetCube()}
            variant="outline"
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white border-green-500 h-8 md:h-9 text-xs md:text-sm"
          >
            <RotateCcw className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Reset (T)</span>
            <span className="sm:hidden">Reset</span>
          </Button>
          
          <Button
            onClick={() => undoLastMove()}
            disabled={moveHistory.length === 0}
            variant="outline"
            size="sm"
            className="bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-500 disabled:opacity-50 h-8 md:h-9 text-xs md:text-sm"
          >
            <span className="hidden sm:inline">Undo (Z)</span>
            <span className="sm:hidden">Undo</span>
          </Button>
          
          <Button
            onClick={() => toggleMute()}
            variant="outline"
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white border-purple-500 h-8 md:h-9 text-xs md:text-sm min-w-[40px]"
          >
            {isMuted ? <VolumeX className="w-3 h-3 md:w-4 md:h-4" /> : <Volume2 className="w-3 h-3 md:w-4 md:h-4" />}
          </Button>
          
          <Button
            onClick={() => onNavigate("home")}
            variant="outline"
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white border-red-500 h-8 md:h-9 text-xs md:text-sm"
          >
            <Home className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
            Home
          </Button>
          
          <div className="text-xs text-gray-400 mt-1 md:mt-2">
            <div className="hidden md:block">Click faces to rotate</div>
            <div className="hidden md:block">Use arrow keys</div>
            <div>Moves: {moveHistory.length}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

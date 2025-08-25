import { useEffect, useState } from "react";
import { useGame } from "../../lib/stores/useGame";
import { useCube } from "../../lib/stores/useCube";
import { Card, CardContent } from "../ui/card";

export function GameTimer() {
  const { phase } = useGame();
  const { isSolved } = useCube();
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (phase === "playing" && !isSolved) {
      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  }, [phase, isSolved]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      interval = setInterval(() => {
        setTime(prev => prev + 10);
      }, 10);
    }
    
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setTime(0);
    setIsRunning(false);
  };

  return (
    <Card className="absolute top-4 left-4 bg-black/80 border-white/20">
      <CardContent className="p-4">
        <div className="text-white">
          <div className="text-2xl font-mono font-bold">
            {formatTime(time)}
          </div>
          <div className="text-sm text-gray-300 mt-1">
            {isSolved ? "Solved!" : isRunning ? "Solving..." : "Ready"}
          </div>
          {isSolved && (
            <button
              onClick={resetTimer}
              className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded mt-2"
            >
              Reset
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Badge } from "./badge";
import { ArrowLeft, Trophy, Medal, Award, Timer, Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface LeaderboardProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

interface LeaderboardEntry {
  id: number;
  username: string;
  bestTime: number;
  averageTime: number;
  totalSolves: number;
  rank: number;
}

type LeaderboardType = "best-times" | "average-times" | "total-solves";

export function Leaderboard({ onNavigate }: LeaderboardProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardType>("best-times");

  const { data: leaderboardData, isLoading, refetch } = useQuery({
    queryKey: [`/api/leaderboard/${activeTab}`],
    refetchInterval: 30000, // Refetch every 30 seconds
    initialData: []
  });

  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-gray-400 font-bold text-sm">#{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-600 to-yellow-700";
      case 2:
        return "bg-gradient-to-r from-gray-500 to-gray-600";
      case 3:
        return "bg-gradient-to-r from-amber-600 to-amber-700";
      default:
        return "bg-white/5";
    }
  };

  const getTabInfo = (type: LeaderboardType) => {
    switch (type) {
      case "best-times":
        return {
          title: "Best Times",
          icon: <Timer className="w-4 h-4" />,
          description: "Fastest single solve times"
        };
      case "average-times":
        return {
          title: "Average Times",
          icon: <Target className="w-4 h-4" />,
          description: "Best average of 5 consecutive solves"
        };
      case "total-solves":
        return {
          title: "Total Solves",
          icon: <Trophy className="w-4 h-4" />,
          description: "Most completed solves"
        };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-900 via-orange-900 to-red-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            onClick={() => onNavigate("home")}
            variant="outline"
            size="sm"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            Global Leaderboard
          </h1>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {(["best-times", "average-times", "total-solves"] as LeaderboardType[]).map((type) => {
            const tabInfo = getTabInfo(type);
            return (
              <Button
                key={type}
                onClick={() => setActiveTab(type)}
                variant={activeTab === type ? "default" : "outline"}
                className={`${
                  activeTab === type 
                    ? "bg-yellow-600 hover:bg-yellow-700 text-white" 
                    : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                }`}
              >
                {tabInfo.icon}
                <span className="ml-2">{tabInfo.title}</span>
              </Button>
            );
          })}
        </div>
        
        {/* Current Tab Description */}
        <Card className="bg-black/60 border-white/20 mb-6">
          <CardContent className="p-4">
            <p className="text-gray-300 text-center">
              {getTabInfo(activeTab).description}
            </p>
          </CardContent>
        </Card>
        
        {/* Leaderboard Content */}
        <Card className="bg-black/60 border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-xl flex items-center gap-2">
              {getTabInfo(activeTab).icon}
              {getTabInfo(activeTab).title}
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-400">
                Loading leaderboard...
              </div>
            ) : !leaderboardData || leaderboardData.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No entries yet. Be the first to set a record!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboardData.map((entry: LeaderboardEntry, index: number) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between p-4 rounded-lg border border-white/10 ${getRankBg(entry.rank)}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8">
                        {getRankIcon(entry.rank)}
                      </div>
                      
                      <div>
                        <h3 className="text-white font-medium text-lg">
                          {entry.username}
                        </h3>
                        <div className="text-sm text-gray-300">
                          Total solves: {entry.totalSolves}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {activeTab === "best-times" && (
                        <div className="text-white font-mono text-lg">
                          {formatTime(entry.bestTime)}
                        </div>
                      )}
                      
                      {activeTab === "average-times" && (
                        <div className="text-white font-mono text-lg">
                          {formatTime(entry.averageTime)}
                        </div>
                      )}
                      
                      {activeTab === "total-solves" && (
                        <div className="text-white font-bold text-lg">
                          {entry.totalSolves.toLocaleString()} solves
                        </div>
                      )}
                      
                      <div className="text-xs text-gray-400">
                        {activeTab !== "total-solves" && `Avg: ${formatTime(entry.averageTime)}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Quick Actions */}
        <div className="mt-6 flex gap-4 justify-center">
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            Refresh Rankings
          </Button>
          
          <Button
            onClick={() => onNavigate("game")}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Practice Now
          </Button>
          
          <Button
            onClick={() => onNavigate("multiplayer")}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Challenge Others
          </Button>
        </div>
      </div>
    </div>
  );
}

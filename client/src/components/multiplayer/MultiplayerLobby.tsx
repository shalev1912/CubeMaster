import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ArrowLeft, Users, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "../../lib/stores/useAuth";
import { useMultiplayer } from "../../lib/stores/useMultiplayer";

interface MultiplayerLobbyProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

export function MultiplayerLobby({ onNavigate }: MultiplayerLobbyProps) {
  const { user } = useAuth();
  const { 
    rooms, 
    isConnected, 
    connect, 
    disconnect, 
    createRoom, 
    joinRoom, 
    refreshRooms 
  } = useMultiplayer();
  
  const [roomName, setRoomName] = useState("");
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && !isConnected) {
      connect();
    }
    
    return () => {
      if (isConnected) {
        disconnect();
      }
    };
  }, [user, isConnected, connect, disconnect]);

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return;
    
    setIsLoading(true);
    try {
      const roomId = await createRoom(roomName);
      if (roomId) {
        onNavigate("room");
      }
    } catch (error) {
      console.error("Failed to create room:", error);
    } finally {
      setIsLoading(false);
      setShowCreateRoom(false);
      setRoomName("");
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    setIsLoading(true);
    try {
      const success = await joinRoom(roomId);
      if (success) {
        onNavigate("room");
      }
    } catch (error) {
      console.error("Failed to join room:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-900 via-purple-900 to-blue-900">
        <Card className="w-full max-w-md mx-4 bg-black/80 border-white/20">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Login Required</h2>
            <p className="text-gray-300 mb-6">You need to login to access multiplayer features.</p>
            <div className="space-y-2">
              <Button
                onClick={() => onNavigate("login")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Login
              </Button>
              <Button
                onClick={() => onNavigate("home")}
                variant="outline"
                className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-purple-900 to-blue-900 p-4">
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
          
          <h1 className="text-3xl font-bold text-white">Multiplayer Lobby</h1>
          
          <div className="flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-white">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Room List */}
          <div className="lg:col-span-2">
            <Card className="bg-black/60 border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Game Rooms
                  </CardTitle>
                  <Button
                    onClick={refreshRooms}
                    variant="outline"
                    size="sm"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  {rooms.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      No active rooms. Create one to get started!
                    </div>
                  ) : (
                    rooms.map((room) => (
                      <div
                        key={room.id}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div>
                          <h3 className="text-white font-medium">{room.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-400">
                            <span>{room.players}/{room.maxPlayers} players</span>
                            <span className={`capitalize ${room.status === 'waiting' ? 'text-green-400' : 'text-yellow-400'}`}>
                              {room.status}
                            </span>
                          </div>
                        </div>
                        
                        <Button
                          onClick={() => handleJoinRoom(room.id)}
                          disabled={room.players >= room.maxPlayers || room.status === 'playing' || isLoading}
                          className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                        >
                          {room.status === 'playing' ? 'In Game' : 
                           room.players >= room.maxPlayers ? 'Full' : 'Join'}
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Create Room */}
          <div>
            <Card className="bg-black/60 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create Room
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                {!showCreateRoom ? (
                  <Button
                    onClick={() => setShowCreateRoom(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Room
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <Input
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Enter room name"
                      className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                    />
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={handleCreateRoom}
                        disabled={!roomName.trim() || isLoading}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                      >
                        {isLoading ? "Creating..." : "Create"}
                      </Button>
                      
                      <Button
                        onClick={() => {
                          setShowCreateRoom(false);
                          setRoomName("");
                        }}
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Quick Actions */}
            <Card className="bg-black/60 border-white/20 mt-4">
              <CardHeader>
                <CardTitle className="text-white text-lg">Quick Actions</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-2">
                <Button
                  onClick={() => onNavigate("leaderboard")}
                  variant="outline"
                  className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  View Leaderboard
                </Button>
                
                <Button
                  onClick={() => onNavigate("game")}
                  variant="outline"
                  className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  Practice Solo
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

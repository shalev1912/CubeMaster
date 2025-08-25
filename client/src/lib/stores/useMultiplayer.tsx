import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

interface GameRoom {
  id: string;
  name: string;
  hostId: number;
  maxPlayers: number;
  isPrivate: boolean;
  players: number;
  status: "waiting" | "playing";
}

interface Player {
  id: number;
  username: string;
  moves: number;
  solved: boolean;
  solveTime?: number;
  time?: number;
}

interface GameState {
  status: "waiting" | "playing" | "finished";
  startTime?: number;
  winner?: Player;
}

interface MultiplayerStore {
  // Connection state
  socket: WebSocket | null;
  isConnected: boolean;
  
  // Room state
  rooms: GameRoom[];
  currentRoom: GameRoom | null;
  roomPlayers: Player[];
  gameState: GameState | null;
  
  // Actions
  connect: () => void;
  disconnect: () => void;
  createRoom: (name: string) => Promise<string | null>;
  joinRoom: (roomId: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
  startGame: () => Promise<void>;
  sendMove: (move: string) => void;
  refreshRooms: () => void;
}

export const useMultiplayer = create<MultiplayerStore>()(
  subscribeWithSelector((set, get) => ({
    socket: null,
    isConnected: false,
    rooms: [],
    currentRoom: null,
    roomPlayers: [],
    gameState: null,
    
    connect: () => {
      const wsUrl = `ws://${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);
      
      socket.onopen = () => {
        console.log("Connected to multiplayer server");
        set({ socket, isConnected: true });
        
        // Request initial room list
        socket.send(JSON.stringify({ type: "get_rooms" }));
      };
      
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleWebSocketMessage(message, set);
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };
      
      socket.onclose = () => {
        console.log("Disconnected from multiplayer server");
        set({ 
          socket: null, 
          isConnected: false,
          currentRoom: null,
          roomPlayers: [],
          gameState: null
        });
      };
      
      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
      };
    },
    
    disconnect: () => {
      const { socket } = get();
      if (socket) {
        socket.close();
      }
      set({ 
        socket: null, 
        isConnected: false,
        currentRoom: null,
        roomPlayers: [],
        gameState: null
      });
    },
    
    createRoom: async (name) => {
      const { socket } = get();
      if (!socket) return null;
      
      return new Promise((resolve) => {
        const handleMessage = (event: MessageEvent) => {
          try {
            const message = JSON.parse(event.data);
            if (message.type === "room_created") {
              socket.removeEventListener("message", handleMessage);
              resolve(message.roomId);
            } else if (message.type === "error") {
              socket.removeEventListener("message", handleMessage);
              resolve(null);
            }
          } catch (error) {
            resolve(null);
          }
        };
        
        socket.addEventListener("message", handleMessage);
        socket.send(JSON.stringify({ 
          type: "create_room", 
          name 
        }));
        
        // Timeout after 5 seconds
        setTimeout(() => {
          socket.removeEventListener("message", handleMessage);
          resolve(null);
        }, 5000);
      });
    },
    
    joinRoom: async (roomId) => {
      const { socket } = get();
      if (!socket) return false;
      
      return new Promise((resolve) => {
        const handleMessage = (event: MessageEvent) => {
          try {
            const message = JSON.parse(event.data);
            if (message.type === "room_joined") {
              socket.removeEventListener("message", handleMessage);
              resolve(true);
            } else if (message.type === "error") {
              socket.removeEventListener("message", handleMessage);
              resolve(false);
            }
          } catch (error) {
            resolve(false);
          }
        };
        
        socket.addEventListener("message", handleMessage);
        socket.send(JSON.stringify({ 
          type: "join_room", 
          roomId 
        }));
        
        // Timeout after 5 seconds
        setTimeout(() => {
          socket.removeEventListener("message", handleMessage);
          resolve(false);
        }, 5000);
      });
    },
    
    leaveRoom: async () => {
      const { socket } = get();
      if (!socket) return;
      
      socket.send(JSON.stringify({ type: "leave_room" }));
      set({ 
        currentRoom: null, 
        roomPlayers: [], 
        gameState: null 
      });
    },
    
    startGame: async () => {
      const { socket } = get();
      if (!socket) return;
      
      socket.send(JSON.stringify({ type: "start_game" }));
    },
    
    sendMove: (move) => {
      const { socket } = get();
      if (!socket) return;
      
      socket.send(JSON.stringify({ 
        type: "game_move", 
        move 
      }));
    },
    
    refreshRooms: () => {
      const { socket } = get();
      if (!socket) return;
      
      socket.send(JSON.stringify({ type: "get_rooms" }));
    }
  }))
);

function handleWebSocketMessage(message: any, set: any) {
  switch (message.type) {
    case "rooms_list":
      set({ rooms: message.rooms });
      break;
      
    case "room_joined":
      set({ 
        currentRoom: message.room,
        roomPlayers: message.players,
        gameState: message.gameState
      });
      break;
      
    case "room_updated":
      set({ 
        roomPlayers: message.players,
        gameState: message.gameState
      });
      break;
      
    case "game_started":
      set({ 
        gameState: { 
          status: "playing", 
          startTime: Date.now() 
        }
      });
      break;
      
    case "game_move":
      // Handle opponent moves
      console.log("Opponent move:", message.move);
      break;
      
    case "game_finished":
      set({ 
        gameState: { 
          status: "finished", 
          winner: message.winner 
        }
      });
      break;
      
    case "player_solved":
      set((state: any) => ({
        roomPlayers: state.roomPlayers.map((player: Player) =>
          player.id === message.playerId
            ? { ...player, solved: true, solveTime: message.time }
            : player
        )
      }));
      break;
      
    case "error":
      console.error("Multiplayer error:", message.error);
      break;
      
    default:
      console.log("Unknown message type:", message.type);
  }
}

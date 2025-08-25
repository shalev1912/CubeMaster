import { Server as HttpServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { parse } from "url";
import { IncomingMessage } from "http";

interface GameRoom {
  id: string;
  name: string;
  hostId: number;
  maxPlayers: number;
  isPrivate: boolean;
  status: "waiting" | "playing" | "finished";
  players: Map<number, PlayerInRoom>;
  gameState?: GameState;
  createdAt: Date;
}

interface PlayerInRoom {
  id: number;
  username: string;
  ws: WebSocket;
  moves: number;
  solved: boolean;
  solveTime?: number;
  lastMove?: Date;
}

interface GameState {
  status: "waiting" | "playing" | "finished";
  startTime?: number;
  endTime?: number;
  winner?: {
    id: number;
    username: string;
    time: number;
  };
  moves: Record<number, string[]>; // playerId -> moves
}

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

class MultiplayerManager {
  private wss: WebSocketServer;
  private rooms: Map<string, GameRoom> = new Map();
  private playerRooms: Map<number, string> = new Map(); // playerId -> roomId
  private roomIdCounter = 1;

  constructor(server: HttpServer) {
    this.wss = new WebSocketServer({ 
      server,
      path: "/ws"
    });

    this.wss.on("connection", this.handleConnection.bind(this));
    
    // Clean up inactive rooms every 5 minutes
    setInterval(this.cleanupRooms.bind(this), 5 * 60 * 1000);
    
    console.log("WebSocket server initialized");
  }

  private handleConnection(ws: WebSocket, req: IncomingMessage) {
    console.log("New WebSocket connection");
    
    let playerId: number | null = null;
    let currentRoom: string | null = null;

    ws.on("message", (data) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        this.handleMessage(ws, message, playerId, currentRoom);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
        this.sendError(ws, "Invalid message format");
      }
    });

    ws.on("close", () => {
      if (playerId && currentRoom) {
        this.handlePlayerLeave(playerId, currentRoom);
      }
      console.log("WebSocket connection closed");
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });

    // Send initial room list
    this.sendRoomsList(ws);
  }

  private handleMessage(ws: WebSocket, message: WebSocketMessage, playerId: number | null, currentRoom: string | null) {
    switch (message.type) {
      case "authenticate":
        // In a real implementation, verify the session/token
        playerId = message.playerId;
        break;

      case "get_rooms":
        this.sendRoomsList(ws);
        break;

      case "create_room":
        if (!playerId) {
          this.sendError(ws, "Authentication required");
          return;
        }
        this.createRoom(ws, playerId, message.name || "New Room");
        break;

      case "join_room":
        if (!playerId) {
          this.sendError(ws, "Authentication required");
          return;
        }
        this.joinRoom(ws, playerId, message.roomId);
        break;

      case "leave_room":
        if (playerId && currentRoom) {
          this.leaveRoom(playerId, currentRoom);
        }
        break;

      case "start_game":
        if (playerId && currentRoom) {
          this.startGame(currentRoom, playerId);
        }
        break;

      case "game_move":
        if (playerId && currentRoom) {
          this.handleGameMove(currentRoom, playerId, message.move);
        }
        break;

      case "player_solved":
        if (playerId && currentRoom) {
          this.handlePlayerSolved(currentRoom, playerId, message.time, message.moves);
        }
        break;

      default:
        console.log("Unknown message type:", message.type);
    }
  }

  private createRoom(ws: WebSocket, hostId: number, roomName: string): void {
    const roomId = `room_${this.roomIdCounter++}`;
    
    const room: GameRoom = {
      id: roomId,
      name: roomName,
      hostId,
      maxPlayers: 2,
      isPrivate: false,
      status: "waiting",
      players: new Map(),
      createdAt: new Date()
    };

    this.rooms.set(roomId, room);
    
    // Add the host to the room
    this.joinRoom(ws, hostId, roomId);
    
    this.sendMessage(ws, {
      type: "room_created",
      roomId
    });

    this.broadcastRoomsList();
  }

  private joinRoom(ws: WebSocket, playerId: number, roomId: string): void {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      this.sendError(ws, "Room not found");
      return;
    }

    if (room.players.size >= room.maxPlayers) {
      this.sendError(ws, "Room is full");
      return;
    }

    if (room.status === "playing") {
      this.sendError(ws, "Game already in progress");
      return;
    }

    // Remove player from any existing room
    const existingRoom = this.playerRooms.get(playerId);
    if (existingRoom) {
      this.leaveRoom(playerId, existingRoom);
    }

    // Add player to the new room
    const player: PlayerInRoom = {
      id: playerId,
      username: `Player${playerId}`, // In real app, get from database
      ws,
      moves: 0,
      solved: false
    };

    room.players.set(playerId, player);
    this.playerRooms.set(playerId, roomId);

    // Send success response
    this.sendMessage(ws, {
      type: "room_joined",
      room: this.serializeRoom(room),
      players: Array.from(room.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        moves: p.moves,
        solved: p.solved
      })),
      gameState: room.gameState
    });

    // Notify other players
    this.broadcastToRoom(roomId, {
      type: "room_updated",
      players: Array.from(room.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        moves: p.moves,
        solved: p.solved
      })),
      gameState: room.gameState
    }, playerId);

    this.broadcastRoomsList();
  }

  private leaveRoom(playerId: number, roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.players.delete(playerId);
    this.playerRooms.delete(playerId);

    if (room.players.size === 0) {
      // Delete empty room
      this.rooms.delete(roomId);
    } else if (room.hostId === playerId) {
      // Transfer host to another player
      const newHost = Array.from(room.players.values())[0];
      room.hostId = newHost.id;
    }

    // Notify remaining players
    this.broadcastToRoom(roomId, {
      type: "room_updated",
      players: Array.from(room.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        moves: p.moves,
        solved: p.solved
      })),
      gameState: room.gameState
    });

    this.broadcastRoomsList();
  }

  private startGame(roomId: string, hostId: number): void {
    const room = this.rooms.get(roomId);
    
    if (!room || room.hostId !== hostId) {
      return;
    }

    if (room.players.size < 2) {
      return;
    }

    room.status = "playing";
    room.gameState = {
      status: "playing",
      startTime: Date.now(),
      moves: {}
    };

    // Reset player states
    room.players.forEach(player => {
      player.moves = 0;
      player.solved = false;
      player.solveTime = undefined;
    });

    this.broadcastToRoom(roomId, {
      type: "game_started",
      gameState: room.gameState
    });

    this.broadcastRoomsList();
  }

  private handleGameMove(roomId: string, playerId: number, move: string): void {
    const room = this.rooms.get(roomId);
    if (!room || room.status !== "playing") return;

    const player = room.players.get(playerId);
    if (!player) return;

    player.moves++;
    player.lastMove = new Date();

    // Broadcast move to other players
    this.broadcastToRoom(roomId, {
      type: "game_move",
      playerId,
      move,
      moves: player.moves
    }, playerId);
  }

  private handlePlayerSolved(roomId: string, playerId: number, time: number, moves: number): void {
    const room = this.rooms.get(roomId);
    if (!room || room.status !== "playing") return;

    const player = room.players.get(playerId);
    if (!player) return;

    player.solved = true;
    player.solveTime = time;
    player.moves = moves;

    // Check if this is the first to solve (winner)
    let isWinner = true;
    room.players.forEach((p, id) => {
      if (id !== playerId && p.solved) {
        isWinner = false;
      }
    });

    if (isWinner && room.gameState) {
      room.gameState.winner = {
        id: playerId,
        username: player.username,
        time
      };
    }

    // Broadcast to all players
    this.broadcastToRoom(roomId, {
      type: "player_solved",
      playerId,
      time,
      moves,
      isWinner
    });

    // Check if game should end
    const allSolved = Array.from(room.players.values()).every(p => p.solved);
    const gameTimeElapsed = Date.now() - (room.gameState?.startTime || 0) > 5 * 60 * 1000; // 5 minutes

    if (allSolved || gameTimeElapsed) {
      this.endGame(roomId);
    }
  }

  private endGame(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.status = "finished";
    
    if (room.gameState) {
      room.gameState.status = "finished";
      room.gameState.endTime = Date.now();
    }

    this.broadcastToRoom(roomId, {
      type: "game_finished",
      gameState: room.gameState,
      finalResults: Array.from(room.players.values()).map(p => ({
        id: p.id,
        username: p.username,
        moves: p.moves,
        solved: p.solved,
        solveTime: p.solveTime
      }))
    });

    // Reset room to waiting state after 30 seconds
    setTimeout(() => {
      if (room.status === "finished") {
        room.status = "waiting";
        room.gameState = undefined;
        room.players.forEach(player => {
          player.moves = 0;
          player.solved = false;
          player.solveTime = undefined;
        });
        this.broadcastRoomsList();
      }
    }, 30000);
  }

  private sendRoomsList(ws: WebSocket): void {
    const roomsList = Array.from(this.rooms.values()).map(room => this.serializeRoom(room));
    this.sendMessage(ws, {
      type: "rooms_list",
      rooms: roomsList
    });
  }

  private broadcastRoomsList(): void {
    const roomsList = Array.from(this.rooms.values()).map(room => this.serializeRoom(room));
    
    this.wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        this.sendMessage(client, {
          type: "rooms_list",
          rooms: roomsList
        });
      }
    });
  }

  private broadcastToRoom(roomId: string, message: any, excludePlayerId?: number): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.players.forEach((player, playerId) => {
      if (excludePlayerId && playerId === excludePlayerId) return;
      
      if (player.ws.readyState === WebSocket.OPEN) {
        this.sendMessage(player.ws, message);
      }
    });
  }

  private sendMessage(ws: WebSocket, message: any): void {
    try {
      ws.send(JSON.stringify(message));
    } catch (error) {
      console.error("Error sending WebSocket message:", error);
    }
  }

  private sendError(ws: WebSocket, error: string): void {
    this.sendMessage(ws, {
      type: "error",
      error
    });
  }

  private serializeRoom(room: GameRoom): any {
    return {
      id: room.id,
      name: room.name,
      players: room.players.size,
      maxPlayers: room.maxPlayers,
      isPrivate: room.isPrivate,
      status: room.status
    };
  }

  private cleanupRooms(): void {
    const now = new Date();
    const maxAge = 2 * 60 * 60 * 1000; // 2 hours

    this.rooms.forEach((room, roomId) => {
      const age = now.getTime() - room.createdAt.getTime();
      
      if (age > maxAge && room.players.size === 0) {
        this.rooms.delete(roomId);
        console.log(`Cleaned up inactive room: ${roomId}`);
      }
    });
  }

  private handlePlayerLeave(playerId: number, roomId: string): void {
    this.leaveRoom(playerId, roomId);
  }
}

export function setupWebSocket(server: HttpServer): void {
  new MultiplayerManager(server);
}

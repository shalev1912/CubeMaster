import { Card, CardContent } from "./card";
import { Button } from "./button";
import { Badge } from "./badge";
import { 
  Play, 
  Users, 
  Trophy, 
  Settings, 
  ShoppingBag, 
  BookOpen,
  LogIn,
  LogOut,
  User
} from "lucide-react";
import { useAuth } from "../../lib/stores/useAuth";

interface HomePageProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-wide">
            Rubik's Cube
          </h1>
          <p className="text-xl text-gray-300 mb-6">
            Master the classic puzzle in stunning 3D
          </p>
          
          {/* User Info */}
          <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2 md:gap-4 flex-wrap justify-center">
                <Badge variant="outline" className="text-white border-white/30 px-2 md:px-3 py-1 text-xs md:text-sm">
                  <User className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                  {user.username}
                </Badge>
                
                <Badge variant="outline" className="text-yellow-400 border-yellow-400 px-2 md:px-3 py-1 text-xs md:text-sm">
                  {user.coins || 0} Coins
                </Badge>
                
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 h-8 md:h-9 text-xs md:text-sm"
                >
                  <LogOut className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 flex-wrap justify-center">
                <Button
                  onClick={() => onNavigate("login")}
                  variant="outline"
                  size="sm"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 h-8 md:h-9 text-xs md:text-sm"
                >
                  <LogIn className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                  Login
                </Button>
                
                <Button
                  onClick={() => onNavigate("register")}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white h-8 md:h-9 text-xs md:text-sm"
                >
                  Register
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Main Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Free Play */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Free Play</h2>
              <p className="text-gray-300 mb-4">
                Practice your skills with unlimited time
              </p>
              <Button
                onClick={() => onNavigate("game")}
                className="w-full bg-green-600 hover:bg-green-700 text-white h-10 md:h-11 text-sm md:text-base"
              >
                Start Playing
              </Button>
            </CardContent>
          </Card>
          
          {/* Tutorial */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Tutorial</h2>
              <p className="text-gray-300 mb-4">
                Learn the basics and solving techniques
              </p>
              <Button
                onClick={() => onNavigate("tutorial")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 md:h-11 text-sm md:text-base"
              >
                Learn to Solve
              </Button>
            </CardContent>
          </Card>
          
          {/* Multiplayer */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Multiplayer</h2>
              <p className="text-gray-300 mb-4">
                Race against other players online
              </p>
              <Button
                onClick={() => onNavigate("multiplayer")}
                className="w-full bg-red-600 hover:bg-red-700 text-white h-10 md:h-11 text-sm md:text-base"
              >
                Find Opponents
              </Button>
            </CardContent>
          </Card>
          
          {/* Leaderboard */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Leaderboard</h2>
              <p className="text-gray-300 mb-4">
                See the fastest solvers worldwide
              </p>
              <Button
                onClick={() => onNavigate("leaderboard")}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white h-10 md:h-11 text-sm md:text-base"
              >
                View Rankings
              </Button>
            </CardContent>
          </Card>
          
          {/* Shop */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Shop</h2>
              <p className="text-gray-300 mb-4">
                Customize your cube with skins and types
              </p>
              <Button
                onClick={() => onNavigate("shop")}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white h-10 md:h-11 text-sm md:text-base"
              >
                Browse Items
              </Button>
            </CardContent>
          </Card>
          
          {/* Settings */}
          <Card className="bg-black/60 border-white/20 hover:bg-black/70 transition-colors cursor-pointer group">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <Settings className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Settings</h2>
              <p className="text-gray-300 mb-4">
                Adjust controls, graphics, and audio
              </p>
              <Button
                onClick={() => {/* TODO: Implement settings */}}
                disabled
                className="w-full bg-gray-600 hover:bg-gray-700 text-white disabled:opacity-50"
              >
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* Footer */}
        <div className="text-center mt-8 text-gray-400">
          <p className="text-sm">
            Use mouse to rotate camera • Click faces to turn • WASD/Arrow keys for cube rotation
          </p>
        </div>
      </div>
    </div>
  );
}

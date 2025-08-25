import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { useCube } from "../../lib/stores/useCube";
import { useAuth } from "../../lib/stores/useAuth";
import { CubeSkin, CUBE_SKINS, CubeType, CUBE_TYPES } from "../../lib/cubeTypes";

interface ShopPageProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

export function ShopPage({ onNavigate }: ShopPageProps) {
  const [activeTab, setActiveTab] = useState<"skins" | "types">("skins");
  const { selectedSkin, setSelectedSkin, selectedType, setSelectedType, ownedSkins, ownedTypes, purchaseSkin, purchaseType } = useCube();
  const { user } = useAuth();

  const handlePurchaseSkin = async (skinId: string) => {
    if (!user) return;
    
    try {
      await purchaseSkin(skinId);
    } catch (error) {
      console.error("Purchase failed:", error);
    }
  };

  const handlePurchaseType = async (typeId: string) => {
    if (!user) return;
    
    try {
      await purchaseType(typeId);
    } catch (error) {
      console.error("Purchase failed:", error);
    }
  };

  const renderSkins = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(CUBE_SKINS).map(([skinId, skin]) => {
          const isOwned = ownedSkins.includes(skinId);
          const isSelected = selectedSkin.id === skinId;
          const isFree = skin.price === 0;
          
          return (
            <Card key={skinId} className={`bg-black/60 border-white/20 ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center justify-between">
                  {skin.name}
                  {isSelected && <Check className="w-5 h-5 text-green-500" />}
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <p className="text-gray-300 text-sm mb-3">{skin.description}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={isFree ? "secondary" : "outline"} className="text-xs">
                    {isFree ? "Free" : `${skin.price} Coins`}
                  </Badge>
                  
                  {skin.premium && (
                    <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                      Premium
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-2">
                  {isOwned ? (
                    <Button
                      onClick={() => setSelectedSkin(skin)}
                      className={`w-full ${isSelected ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handlePurchaseSkin(skinId)}
                      disabled={!user}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                    >
                      {!user ? (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Login Required
                        </>
                      ) : isFree ? (
                        "Get Free"
                      ) : (
                        `Buy for ${skin.price} Coins`
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderTypes = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(CUBE_TYPES).map(([typeId, type]) => {
          const isOwned = ownedTypes.includes(typeId);
          const isSelected = selectedType.id === typeId;
          const isFree = type.price === 0;
          
          return (
            <Card key={typeId} className={`bg-black/60 border-white/20 ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center justify-between">
                  {type.name}
                  {isSelected && <Check className="w-5 h-5 text-green-500" />}
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <p className="text-gray-300 text-sm mb-3">{type.description}</p>
                <p className="text-blue-400 text-xs mb-3">Size: {type.size}x{type.size}x{type.size}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={isFree ? "secondary" : "outline"} className="text-xs">
                    {isFree ? "Free" : `${type.price} Coins`}
                  </Badge>
                  
                  <Badge variant="outline" className={`text-xs ${type.difficulty === 'Easy' ? 'text-green-400 border-green-400' : 
                    type.difficulty === 'Medium' ? 'text-yellow-400 border-yellow-400' : 'text-red-400 border-red-400'}`}>
                    {type.difficulty}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  {isOwned ? (
                    <Button
                      onClick={() => setSelectedType(type)}
                      className={`w-full ${isSelected ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handlePurchaseType(typeId)}
                      disabled={!user}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                    >
                      {!user ? (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Login Required
                        </>
                      ) : isFree ? (
                        "Get Free"
                      ) : (
                        `Buy for ${type.price} Coins`
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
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
          
          <h1 className="text-3xl font-bold text-white">Cube Shop</h1>
          
          {user && (
            <Badge variant="outline" className="text-yellow-400 border-yellow-400">
              {user.coins || 0} Coins
            </Badge>
          )}
        </div>
        
        <div className="flex gap-4 mb-6">
          <Button
            onClick={() => setActiveTab("skins")}
            variant={activeTab === "skins" ? "default" : "outline"}
            className={activeTab === "skins" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-white/10 border-white/20 text-white hover:bg-white/20"}
          >
            Cube Skins
          </Button>
          
          <Button
            onClick={() => setActiveTab("types")}
            variant={activeTab === "types" ? "default" : "outline"}
            className={activeTab === "types" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-white/10 border-white/20 text-white hover:bg-white/20"}
          >
            Cube Types
          </Button>
        </div>
        
        {activeTab === "skins" ? renderSkins() : renderTypes()}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface TutorialProps {
  onNavigate: (page: "home" | "login" | "register" | "game" | "shop" | "multiplayer" | "room" | "leaderboard" | "tutorial") => void;
}

const tutorialSteps = [
  {
    title: "Welcome to Rubik's Cube!",
    content: "Learn how to solve the classic 3x3 Rubik's cube. This tutorial will guide you through the basic controls and solving techniques."
  },
  {
    title: "Basic Controls",
    content: "• Click on any face of the cube to rotate it\n• Use arrow keys (WASD) to rotate the entire cube\n• Press R to scramble the cube\n• Press T to reset to solved state\n• Press Z to undo your last move"
  },
  {
    title: "Camera Controls",
    content: "• Drag to rotate the camera around the cube\n• Scroll to zoom in and out\n• The cube will slowly auto-rotate when you're not interacting with it"
  },
  {
    title: "Cube Notation",
    content: "Standard cube notation:\n• R = Right face clockwise\n• L = Left face clockwise\n• U = Up face clockwise\n• D = Down face clockwise\n• F = Front face clockwise\n• B = Back face clockwise"
  },
  {
    title: "Solving Strategy",
    content: "Basic solving approach:\n1. Solve the white cross\n2. Complete the first layer\n3. Solve the middle layer\n4. Create yellow cross on top\n5. Orient last layer\n6. Permute last layer"
  },
  {
    title: "Practice Tips",
    content: "• Start with a scrambled cube\n• Try to solve layer by layer\n• Don't worry about speed at first\n• Learn basic algorithms for each step\n• Practice regularly to improve"
  }
];

export function Tutorial({ onNavigate }: TutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const closeTutorial = () => {
    onNavigate("game");
  };

  return (
    <Card className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 bg-black/90 border-white/20 z-10">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-white text-lg">
          Tutorial ({currentStep + 1}/{tutorialSteps.length})
        </CardTitle>
        <Button
          onClick={closeTutorial}
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="text-white">
          <h3 className="font-semibold text-lg mb-2">
            {tutorialSteps[currentStep].title}
          </h3>
          <p className="text-gray-300 whitespace-pre-line">
            {tutorialSteps[currentStep].content}
          </p>
        </div>
        
        <div className="flex justify-between items-center">
          <Button
            onClick={prevStep}
            disabled={currentStep === 0}
            variant="outline"
            size="sm"
            className="bg-gray-600 hover:bg-gray-700 text-white border-gray-500 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          
          <div className="flex gap-1">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentStep ? "bg-blue-500" : "bg-gray-600"
                }`}
              />
            ))}
          </div>
          
          {currentStep < tutorialSteps.length - 1 ? (
            <Button
              onClick={nextStep}
              variant="outline"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white border-blue-500"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={closeTutorial}
              variant="outline"
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white border-green-500"
            >
              Start Playing!
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

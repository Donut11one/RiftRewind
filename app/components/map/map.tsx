import React, { useEffect, useRef, useState, useCallback } from 'react';
import SRMAP from "/SRMAP.jpeg";
import BACKGROUND from "/SpiritBlossomBackground.jpg";

const MAP_IMAGE_URL = SRMAP; 
const BACKGROUND_IMAGE_URL = BACKGROUND;
// Define types inside the file for self-containment
type Circle = {
  id: string;
  x: number; // Center x in canvas px
  y: number; // Center y in canvas px
  r: number; // Radius in canvas px
};

// Custom modal replacement for alert()
const CustomAlert = ({ message, onClose }: { message: string, onClose: () => void }) => {
  if (!message) return null;
  
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-lg shadow-2xl max-w-sm w-full text-center">
        <p className="text-xl font-semibold text-gray-800 mb-4">{message}</p>
        <button
          onClick={onClose}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition duration-150"
        >
          OK
        </button>
      </div>
    </div>
  );
};


function StatsMap() {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // State to hold the final rendered pixel dimensions of the image/canvas
  const [renderedDimensions, setRenderedDimensions] = useState({
    width: 0,
    height: 0,
    offsetX: 0, 
    offsetY: 0,
  });
  
  const [alertMessage, setAlertMessage] = useState('');

  // 1. Function to measure the image's rendered dimensions
  const measureImage = useCallback(() => {
    const img = imgRef.current;
    if (img) {
      // Get the actual, computed CSS pixel dimensions
      const rect = img.getBoundingClientRect();
      const parentRect = img.parentElement?.getBoundingClientRect();
      
      if (parentRect) {
        // Calculate the offset to account for flex centering
        const offsetX = (parentRect.width - rect.width) / 2;
        const offsetY = (parentRect.height - rect.height) / 2;

        setRenderedDimensions({
          width: rect.width,
          height: rect.height,
          offsetX: offsetX,
          offsetY: offsetY,
        });
        
        // Ensure canvas width/height attributes are updated
        const canvas = canvasRef.current;
        if (canvas) {
            // Set canvas drawing surface size to match image's visible size
            canvas.width = rect.width * window.devicePixelRatio;
            canvas.height = rect.height * window.devicePixelRatio;
            // Apply scale for High DPI devices
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
            }
        }
      }
    }
  }, []);

  // 2. Initial measurement and listener setup
  useEffect(() => {
    window.addEventListener('resize', measureImage);
    
    if (imgRef.current?.complete) {
        measureImage();
    }
    
    return () => {
      window.removeEventListener('resize', measureImage);
    };
  }, [measureImage]);

  // 3. Drawing logic for the canvas (Now draws circles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || renderedDimensions.width === 0) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);

    // --- CODE LOCATION FOR CIRCLE DRAWING (VISUALS) ---
    // x, y: Center coordinates (normalized to 1024x1024 map)
    // r: Radius
    const exampleCircles: Circle[] = [
      { id: "1. Baron Pit", x: 280, y: 260, r: 60 },      // Top River (Baron)
      { id: "2. Top Lane", x: 100, y: 200, r: 60 },       // Blue Side Top Lane
      { id: "3. Mid Lane", x: 350, y: 475, r: 60 },       // Center of Mid Lane
      { id: "4. Jungle", x: 200, y: 400, r: 60 },         // Blue Side Jungle Area
      { id: "5. Bot ADC", x: 650, y: 750, r: 60 },        // Blue Side Bottom ADC Position
      { id: "6. Bot Support", x: 550, y: 750, r: 60 },    // Blue Side Bottom Support Position (slightly different position)
      { id: "7. Dragon Pit", x: 575, y: 600, r: 60 },     // Bottom River (Dragon)
      { id: "8. Blue Side Nexus", x: 100, y: 750, r: 60 },// Blue Side Bas Blue Side Mid Inhibitor (smaller radius)
    ];
    
    // Draw the circles
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
    ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
    ctx.lineWidth = 2;

    exampleCircles.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, 2 * Math.PI); // Draw the arc (circle)
      ctx.fill();
      ctx.stroke();
    });

  }, [renderedDimensions]); // Redraw whenever the dimensions change

  // 4. Handle Clicks (Now checks for circle collision)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || renderedDimensions.width === 0) return;

    const rect = canvas.getBoundingClientRect();
    
    // Calculate click position relative to the canvas's top-left corner
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // --- CODE LOCATION FOR CLICKABLE REGIONS (INTERACTIVITY) ---
    // This array MUST match the coordinates and radius of the one in useEffect!
    const regions: Circle[] = [
      { id: "1. Baron Pit", x: 280, y: 260, r: 60 },
      { id: "2. Top Lane", x: 100, y: 200, r: 60 },
      { id: "3. Mid Lane", x: 350, y: 475, r: 60 },
      { id: "4. Jungle", x: 200, y: 400, r: 60 },
      { id: "5. Bot ADC", x: 650, y: 750, r: 60 },
      { id: "6. Bot Support", x: 550, y: 750, r: 60 },
      { id: "7. Dragon Pit", x: 575, y: 600, r: 60 },
      { id: "8. Blue Side Nexus", x: 100, y: 750, r: 60 }
    ];

    const clickedRegion = regions.find((c) => {
      // Circle collision check: 
      // Distance between click point (clickX, clickY) and center (c.x, c.y) must be <= radius (c.r)
      const distanceSquared = (clickX - c.x) ** 2 + (clickY - c.y) ** 2;
      return distanceSquared <= c.r ** 2;
    });

    if (!clickedRegion) {
      return; 
    }

    setAlertMessage(`Clicked: ${clickedRegion.id} (Center: ${clickedRegion.x}, ${clickedRegion.y}, Radius: ${clickedRegion.r})`);
  };


  return (
    <div className="min-h-screen">
      {/* Outer container for background and full viewport height */}
      <div 
        className="relative"
        style={{
          backgroundImage: `url(${BACKGROUND_IMAGE_URL})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "100vh", // Use min-height for full-screen background
        }}
      >
        {/* Inner container to center the map (which takes 100% of the viewport height) */}
        <div
          style={{
            height: "100vh", // Sets the map viewing area to full screen height
            width: "100vw",
            display:"flex",
            justifyContent:"center",
            alignItems: "center",
            position: "relative"
          }}
        >
          {/* MANDATORY CSS FOR HEIGHT-FIRST SCALING: 
            height: "100%", width: "auto"
            Since the parent is 100vh, 100% height here achieves 100vh.
          */}
          <img
            src={MAP_IMAGE_URL}
            alt="summoner's rift map"
            ref={imgRef}
            onLoad={measureImage} // Measure after the image successfully loads
            className="shadow-2xl rounded-lg"
            style={{
              height: "100%", 
              width: "auto", 
              objectFit: "contain",
              // The image must not take full width, only the width calculated by height scaling
            }}
          />
          
          {/* The canvas must be absolutely positioned and match the image's dimensions and location */}
          <canvas 
            ref={canvasRef} 
            onClick={handleCanvasClick}
            className="absolute cursor-crosshair" 
            style={{
              // Set the CSS size of the canvas to match the image's rendered CSS size
              width: renderedDimensions.width, 
              height: renderedDimensions.height,
              // Position the canvas exactly over the centered image
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'transparent',
              pointerEvents: renderedDimensions.width > 0 ? 'auto' : 'none' // Only clickable when sized
            }}
            // Canvas width/height attributes are set dynamically in measureImage()
          />
        </div>
      </div>
      <CustomAlert message={alertMessage} onClose={() => setAlertMessage('')} />
    </div>
  );
}

export default StatsMap;
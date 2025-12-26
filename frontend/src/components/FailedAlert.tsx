import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import PixelButton from "./PixelButton";
import { Download, Share2, AlertTriangle } from "lucide-react";

interface FailedAlertProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  timeSpent?: number;
  targetTime?: number; 
  mode?: "casual" | "challenge" | "competitive";
  showWarning?: boolean; // New prop for competitive mode warning
}

const FailedAlert = ({ 
  isOpen, 
  onClose, 
  reason, 
  timeSpent, 
  targetTime, 
  mode, 
  showWarning = false 
}: FailedAlertProps) => {
  const alertRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportImage = async () => {
    if (!alertRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(alertRef.current, {
        backgroundColor: mode === "competitive" ? "hsl(180, 20%, 12%)" : 
                       mode === "challenge" ? "hsl(220, 15%, 12%)" : 
                       "hsl(35, 30%, 96%)",
        scale: 2,
        useCORS: true,
      });
      
      const link = document.createElement("a");
      const modeSuffix = mode ? `-${mode}` : '';
      link.download = `hourglass-${timeSpent || 0}s${modeSuffix}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      if (navigator.clipboard && window.ClipboardItem) {
        try {
          canvas.toBlob(async (blob) => {
            if (blob) {
              await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
              ]);
            }
          });
        } catch (clipboardError) {
          console.log("Clipboard copy not supported");
        }
      }
    } catch (error) {
      console.error("Failed to export image:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      handleExportImage();
      return;
    }
    
    const modeText = mode ? ` (${mode} mode)` : '';
    let shareText = `I stayed focused for ${formatTime(timeSpent || 0)} in StayTime${modeText}!`;
    
    if (targetTime) {
      shareText += ` Goal was ${formatTime(targetTime)}.`;
    }
    
    try {
      await navigator.share({
        title: `Hourglass - ${formatTime(timeSpent || 0)}${modeText}`,
        text: shareText,
        url: window.location.href,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        handleExportImage();
      }
    }
  };

  // Mode color mapping
  const getModeColor = () => {
    switch (mode) {
      case "casual":
        return "hsl(var(--casual-accent))";
      case "challenge":
        return "hsl(200, 30%, 50%)";
      case "competitive":
        return "hsl(var(--competitive-accent))";
      default:
        return "hsl(var(--primary))";
    }
  };

  const getModeText = () => {
    switch (mode) {
      case "casual":
        return "CASUAL";
      case "challenge":
        return "CHALLENGE";
      case "competitive":
        return "COMPETITIVE";
      default:
        return "";
    }
  };

  // Background color based on mode
  const getBgColor = () => {
    switch (mode) {
      case "challenge":
        return "hsl(220, 15%, 15%)";
      case "competitive":
        return "hsl(180, 20%, 12%)";
      default:
        return "hsl(var(--card))";
    }
  };

  // Text color based on mode
  const getTextColor = () => {
    switch (mode) {
      case "challenge":
      case "competitive":
        return "hsl(var(--foreground))";
      default:
        return "hsl(var(--foreground))";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/70 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              ref={alertRef}
              className="relative w-full max-w-sm p-8 text-center border-4 border-destructive"
              style={{
                backgroundColor: getBgColor(),
                color: getTextColor(),
                boxShadow: "8px 8px 0 hsl(var(--destructive) / 0.3)",
              }}
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
            >
              {/* Glitch effect bars */}
              <motion.div
                className="absolute top-0 left-0 right-0 h-1 bg-destructive"
                animate={{ scaleX: [1, 0.5, 1, 0.8, 1] }}
                transition={{ duration: 0.3, repeat: 2 }}
              />
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-1 bg-destructive"
                animate={{ scaleX: [1, 0.7, 1, 0.6, 1] }}
                transition={{ duration: 0.3, repeat: 2, delay: 0.1 }}
              />
              
              {/* Mode Watermark */}
              {mode && (
                <motion.div 
                  className="absolute top-3 left-3 px-2 py-1 border"
                  style={{
                    borderColor: getModeColor(),
                    backgroundColor: `${getModeColor()}20`,
                  }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <span 
                    className="text-pixel-xs font-pixel uppercase tracking-wider"
                    style={{ color: getModeColor() }}
                  >
                    {getModeText()}
                  </span>
                </motion.div>
              )}
              
              {/* Website Watermark */}
              <div className="absolute bottom-3 right-3 text-pixel-xs text-muted-foreground/40 font-mono">
                  {import.meta.env.VITE_FRONTEND_URL}
              </div>
              
              {/* Date Watermark */}
              <div className="absolute bottom-3 left-3 text-pixel-xs text-muted-foreground/40 font-mono">
                {new Date().toLocaleDateString()}
              </div>
              
              {/* Main Content */}
              <motion.h2 
                className="text-pixel-2xl font-pixel uppercase tracking-widest mb-4 pt-6 text-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                It has ended.
              </motion.h2>
              
              {/* Time spent display */}
              {timeSpent !== undefined && (
                <motion.div 
                  className="text-pixel-3xl font-pixel mb-3 text-foreground"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 }}
                >
                  {formatTime(timeSpent)}
                </motion.div>
              )}
              
              {/* Target time for challenge mode */}
              {targetTime !== undefined && mode === "challenge" && (
                <motion.div 
                  className="text-pixel-base mb-4"
                  style={{ color: getModeColor() }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span>Goal: {formatTime(targetTime)}</span>
                    {timeSpent !== undefined && (
                      <span className="text-pixel-sm">
                        ({timeSpent >= targetTime ? "✓" : "✗"})
                      </span>
                    )}
                  </div>
                  {timeSpent !== undefined && targetTime > timeSpent && (
                    <div className="text-pixel-sm text-muted-foreground mt-1">
                      Short by {formatTime(targetTime - timeSpent)}
                    </div>
                  )}
                </motion.div>
              )}
              
{showWarning && mode === "competitive" && (
  <motion.div
    className="bg-primary/10 border-2 border-primary p-3 mb-4"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.35 }}
  >
    <div className="flex items-center gap-2 mb-1">
      <AlertTriangle className="w-4 h-4 text-primary" />
      <span className="text-pixel-xs text-primary font-bold">
        Important
      </span>
    </div>
    <p className="text-pixel-xs text-foreground/80 text-left">
      This time won't be saved to your dashboard & leaderboard unless you click "Continue".
    </p>
  </motion.div>
)}
              
              {reason && (
                <motion.p 
                  className="text-pixel-sm text-muted-foreground mb-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  ({reason})
                </motion.p>
              )}
              
              {/* Export buttons */}
              <motion.div
                className="flex gap-2 justify-center mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: showWarning ? 0.45 : 0.4 }}
              >
                <button
                  onClick={handleExportImage}
                  disabled={isExporting}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-foreground/10 hover:bg-foreground/20 transition-colors text-pixel-sm disabled:opacity-50"
                  style={{ color: getTextColor() }}
                >
                  <Download className="w-4 h-4" />
                  {isExporting ? "Exporting..." : "Save Image"}
                </button>
                
                <button
                  onClick={handleShare}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-foreground/10 hover:bg-foreground/20 transition-colors text-pixel-sm"
                  style={{ color: getTextColor() }}
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: showWarning ? 0.5 : 0.45 }}
              >
                <PixelButton onClick={onClose} variant="secondary">
                  Continue
                </PixelButton>
              </motion.div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
};

export default FailedAlert;
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import PixelButton from "./PixelButton";
import { Download, Share2, Copy } from "lucide-react";

interface FailedAlertProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  timeSpent?: number;
}

const FailedAlert = ({ isOpen, onClose, reason, timeSpent }: FailedAlertProps) => {
  const alertRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportImage = async () => {
    if (!alertRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(alertRef.current, {
        backgroundColor: null,
        scale: 2, // Higher quality
        useCORS: true,
      });
      
      // Create download link
      const link = document.createElement("a");
      link.download = `staytime-${timeSpent || 0}s-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      // Also copy to clipboard if supported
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
    
    try {
      await navigator.share({
        title: `Hourglass - ${formatTime(timeSpent || 0)}`,
        text: `I stayed focused for ${formatTime(timeSpent || 0)} in Stay Time!`,
        url: window.location.href,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        handleExportImage();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-foreground/70 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          
          {/* Alert */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              ref={alertRef}
              className="relative w-full max-w-sm bg-card border-4 border-destructive p-8 text-center"
              style={{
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
              
              {/* Hidden watermark for screenshot */}
              <div className="absolute bottom-4 right-4 text-pixel-xs text-muted-foreground/30">
                staytime.vercel.app
              </div>
              
              {/* Content */}
              <motion.h2 
                className="text-pixel-2xl font-pixel uppercase tracking-widest mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                It has ended.
              </motion.h2>
              
              {/* Time spent display */}
              {timeSpent !== undefined && (
                <motion.div 
                  className="text-pixel-3xl font-pixel mb-4 text-foreground"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 }}
                >
                  {formatTime(timeSpent)}
                </motion.div>
              )}
              
              {reason && (
                <motion.p 
                  className="text-pixel-sm text-muted-foreground mb-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  ({reason})
                </motion.p>
              )}
              
              {/* Export buttons */}
              <motion.div
                className="flex gap-2 justify-center mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <button
                  onClick={handleExportImage}
                  disabled={isExporting}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-foreground/5 hover:bg-foreground/10 transition-colors text-pixel-sm disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  {isExporting ? "Exporting..." : "Save Image"}
                </button>
                
                <button
                  onClick={handleShare}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-foreground/5 hover:bg-foreground/10 transition-colors text-pixel-sm"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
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

// Helper function to format time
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
import PixelModal from "./PixelModal";
import { Clock, Eye, Trophy, AlertTriangle } from "lucide-react";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpModal = ({ isOpen, onClose }: HelpModalProps) => {
  return (
    <PixelModal isOpen={isOpen} onClose={onClose} title="How to Play">
      <div className="space-y-6 max-h-[60vh] overflow-y-auto">
        {/* Start */}
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-primary flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h4 className="text-pixel-base uppercase tracking-wide mb-1">
              1. Start
            </h4>
            <p className="text-pixel-sm text-muted-foreground">
              Click "Start" and the hourglass begins draining.
            </p>
          </div>
        </div>

        {/* Stay Present */}
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-primary flex items-center justify-center flex-shrink-0">
            <Eye className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h4 className="text-pixel-base uppercase tracking-wide mb-1">
              2. Stay Present
            </h4>
            <p className="text-pixel-sm text-muted-foreground">
              Keep the page open. Stay focused. Feel the time pass.
            </p>
          </div>
        </div>

        {/* Avoid Distractions */}
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-destructive flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-destructive-foreground" />
          </div>
          <div>
            <h4 className="text-pixel-base uppercase tracking-wide mb-1">
              3. Avoid These
            </h4>
            <ul className="text-pixel-sm text-muted-foreground space-y-1">
              <li>• Switching tabs or windows</li>
              <li>• Refreshing the page</li>
              <li>• Pressing back</li>
              <li>• Closing the browser</li>
              <li>• Letting device sleep</li>
            </ul>
          </div>
        </div>

        {/* Success */}
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-accent flex items-center justify-center flex-shrink-0">
            <Trophy className="w-5 h-5 text-accent-foreground" />
          </div>
          <div>
            <h4 className="text-pixel-base uppercase tracking-wide mb-1">
              4. Success
            </h4>
            <p className="text-pixel-sm text-muted-foreground">
              When the sand runs out, you've won. Simple as that.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-4 border-border my-4" />

        {/* Tips */}
        <div>
          <h4 className="text-pixel-base uppercase tracking-wide mb-2 text-primary">
            Pro Tips
          </h4>
          <ul className="text-pixel-sm text-muted-foreground space-y-2">
            <li>• Start with Casual mode to practice</li>
            <li>• Challenge mode dims the screen — embrace it</li>
            <li>• Competitive mode tracks your time globally</li>
            <li>• There are no shortcuts. Only presence.</li>
          </ul>
        </div>
      </div>
    </PixelModal>
  );
};

export default HelpModal;

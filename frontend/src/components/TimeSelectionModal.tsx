import { useState } from "react";
import { motion } from "framer-motion";
import PixelModal from "./PixelModal";
import PixelButton from "./PixelButton";

interface TimeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (seconds: number) => void;
}

const presets = [
  { label: "1 min", seconds: 60 },
  { label: "2 min", seconds: 120 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "15 min", seconds: 900 },
  { label: "30 min", seconds: 1800 },
];

const TimeSelectionModal = ({ isOpen, onClose, onSelect }: TimeSelectionModalProps) => {
  const [customMinutes, setCustomMinutes] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (seconds: number) => {
    setSelected(seconds);
    setCustomMinutes("");
  };

  const handleCustomChange = (value: string) => {
    const num = parseInt(value);
    if (value === "" || (!isNaN(num) && num >= 0 && num <= 120)) {
      setCustomMinutes(value);
      setSelected(null);
    }
  };

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected);
    } else if (customMinutes) {
      onSelect(parseInt(customMinutes) * 60);
    }
    onClose();
  };

  const isValid = selected || (customMinutes && parseInt(customMinutes) > 0);

  return (
    <PixelModal isOpen={isOpen} onClose={onClose} title="Set Your Goal">
      <div className="space-y-6">
        <p className="text-pixel-sm text-muted-foreground">
          How long will you stay present?
        </p>

        {/* Presets grid */}
        <div className="grid grid-cols-3 gap-3">
          {presets.map((preset) => (
            <motion.button
              key={preset.seconds}
              onClick={() => handleSelect(preset.seconds)}
              className={`p-3 border-4 text-pixel-sm uppercase transition-all ${
                selected === preset.seconds
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-secondary border-border hover:border-primary"
              }`}
              style={{
                boxShadow: selected === preset.seconds 
                  ? "3px 3px 0 hsl(var(--foreground) / 0.2)"
                  : "2px 2px 0 hsl(var(--foreground) / 0.1)",
              }}
              whileHover={{ x: 1, y: 1 }}
              whileTap={{ x: 2, y: 2 }}
            >
              {preset.label}
            </motion.button>
          ))}
        </div>

        {/* Custom input */}
        <div className="space-y-2">
          <label className="text-pixel-sm text-muted-foreground block">
            Or enter custom (1-120 min):
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              min="1"
              max="120"
              value={customMinutes}
              onChange={(e) => handleCustomChange(e.target.value)}
              placeholder="0"
              className="w-24 p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary"
            />
            <span className="text-pixel-sm text-muted-foreground">minutes</span>
          </div>
        </div>

        {/* Confirm button */}
        <div className="flex justify-end gap-3 pt-4 border-t-2 border-border">
          <PixelButton variant="ghost" onClick={onClose}>
            Cancel
          </PixelButton>
          <PixelButton 
            onClick={handleConfirm} 
            disabled={!isValid}
          >
            Start
          </PixelButton>
        </div>
      </div>
    </PixelModal>
  );
};

export default TimeSelectionModal;

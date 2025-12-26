import PixelModal from "./PixelModal";

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const faqs = [
  {
    q: "What is Stay-Time?",
    a: "A digital hourglass experience that challenges you to stay present. No distractions allowed."
  },
  {
    q: "How do I win?",
    a: "Simply stay on the page until the sand runs out. That's it. Stay present."
  },
  {
    q: "What makes me fail?",
    a: "Any distraction: switching tabs, refreshing, closing the browser, or letting your device sleep."
  },
  {
    q: "What are the modes?",
    a: "Casual is simple. Challenge lets you set goals and dims the screen. Competitive tracks your time against others."
  },
  {
    q: "Why no clock?",
    a: "You're meant to feel time, not measure it. Numbers create anxiety. Sand creates presence."
  },
];

const FAQModal = ({ isOpen, onClose }: FAQModalProps) => {
  return (
    <PixelModal isOpen={isOpen} onClose={onClose} title="FAQ">
      <div className="space-y-6 max-h-[60vh] overflow-y-auto">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b-2 border-border pb-4 last:border-0">
            <h4 className="text-pixel-base uppercase tracking-wide mb-2 text-primary">
              {faq.q}
            </h4>
            <p className="text-pixel-sm text-muted-foreground leading-relaxed">
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </PixelModal>
  );
};

export default FAQModal;

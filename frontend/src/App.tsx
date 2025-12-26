import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import SelectMode from "./pages/SelectMode";
import CasualMode from "./pages/CasualMode";
import ChallengeMode from "./pages/ChallengeMode";
import CompetitiveHub from "./pages/CompetitiveHub";
import CompetitivePlay from "./pages/CompetitivePlay";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/select-mode" element={<SelectMode />} />
            <Route path="/casual" element={<CasualMode />} />
            <Route path="/challenge" element={<ChallengeMode />} />
            <Route path="/competitive" element={<CompetitiveHub />} />
            <Route path="/competitive/play" element={<CompetitivePlay />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

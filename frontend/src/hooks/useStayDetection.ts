import { useEffect, useCallback, useRef } from "react";

interface UseStayDetectionProps {
  isActive: boolean;
  onFail: (reason: string) => void;
}

export const useStayDetection = ({ isActive, onFail }: UseStayDetectionProps) => {
  const hasFailedRef = useRef(false);

  const triggerFail = useCallback((reason: string) => {
    if (!hasFailedRef.current && isActive) {
      hasFailedRef.current = true;
      onFail(reason);
    }
  }, [isActive, onFail]);

  useEffect(() => {
    if (!isActive) {
      hasFailedRef.current = false;
      return;
    }

    // Visibility change (tab switch)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerFail("Tab switched");
      }
    };

    // Window blur (clicking outside)
    const handleBlur = () => {
      triggerFail("Window lost focus");
    };

    // Before unload (page close/refresh)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      triggerFail("Page closing");
      e.preventDefault();
      e.returnValue = "";
    };

    // Popstate (back button)
    const handlePopState = () => {
      triggerFail("Navigation detected");
    };

    // Prevent context menu (right-click)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // Add event listeners
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("contextmenu", handleContextMenu);

    // Push a state to detect back navigation
    window.history.pushState(null, "", window.location.href);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [isActive, triggerFail]);

  const reset = useCallback(() => {
    hasFailedRef.current = false;
  }, []);

  return { reset };
};

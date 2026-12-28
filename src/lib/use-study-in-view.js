import { useEffect, useState } from "react";

// Use the header for WhatsApp while the floating button could cover a form field.
export function useStudyInView(sectionId) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, [sectionId]);

  return visible;
}

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToHashElement: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      // Use a small delay to ensure content is rendered
      const timer = setTimeout(() => {
        const elementId = location.hash.replace("#", "");
        const element = document.getElementById(elementId);

        if (element) {
          // Find the scrollable container (.content element)
          const scrollContainer = document.querySelector(".content");

          if (scrollContainer) {
            // Get element position relative to the container
            const elementRect = element.getBoundingClientRect();
            const containerRect = scrollContainer.getBoundingClientRect();
            const scrollTop = scrollContainer.scrollTop;

            // Calculate the scroll position (with offset for sticky hero)
            const offset = 0; // Adjust if needed for sticky header
            const targetScroll = scrollTop + elementRect.top - containerRect.top - offset;

            // Smooth scroll to the element
            scrollContainer.scrollTo({
              top: targetScroll,
              behavior: "smooth"
            });
          } else {
            // Fallback to default behavior if container not found
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [location]);

  return null;
};

export default ScrollToHashElement;

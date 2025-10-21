import { useEffect } from "react";

export const useSmoothScroll = () => {
  useEffect(() => {
    const handleHashClick = (e: MouseEvent) => {
      const target = e.target as HTMLAnchorElement;

      // Check if the clicked element is an anchor with a hash
      if (target.tagName === "A" && target.hash) {
        const href = target.getAttribute("href");

        // Only handle internal hash links (starting with #)
        if (href?.startsWith("#")) {
          e.preventDefault();

          const targetId = href.substring(1);
          const targetElement = document.getElementById(targetId);

          if (targetElement) {
            targetElement.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });

            // Update URL without triggering navigation
            history.pushState(null, "", href);
          }
        }
      }
    };

    document.addEventListener("click", handleHashClick);

    return () => {
      document.removeEventListener("click", handleHashClick);
    };
  }, []);
};

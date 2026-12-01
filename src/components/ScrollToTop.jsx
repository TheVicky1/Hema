import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ROUTE_TITLES = {
  "/": "Hema - Community Blood Donor Network",
  "/donors": "Find Blood Donors | Hema",
  "/become-donor": "Become a Donor | Hema",
  "/how-it-works": "How It Works | Hema",
  "/about": "About Hema | Hema",
};

export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = ROUTE_TITLES[pathname] || "Page Not Found | Hema";
  }, [pathname]);
  return null;
}


import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const ROUTE_TITLES = [
  { path: "/", title: "Hema - Community Blood Donor Network" },
  { path: "/donors", title: "Find Blood Donors | Hema" },
  { path: "/become-donor", title: "Become a Donor | Hema" },
  { path: "/how-it-works", title: "How It Works | Hema" },
  { path: "/about", title: "About Hema | Hema" },
];

export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const matched = ROUTE_TITLES.find((route) => matchPath(route.path, pathname));
    document.title = matched ? matched.title : "Page Not Found | Hema";
  }, [pathname]);
  return null;
}


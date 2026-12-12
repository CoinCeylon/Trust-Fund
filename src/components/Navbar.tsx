/*
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

//Creates a Navigation Component Navbar()
//Link allows users to move between pages
//Heart displays an icon
//className connects HTML elements to CSS styling
function Navbar() {
  return (
    <nav className="navbar">
      
      <Link to="/" className="logo">
        <Heart size={25} />
        <span>TrustFund</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/campaigns">Campaigns</Link>
        <Link to="/verify">Verify Donations</Link>
      </div>

    </nav>
  );
}

export default Navbar;
*/

/*
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        <Heart size={25} />
        <span>TrustFund</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/campaigns">Campaigns</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/verify">Verify Donations</Link>
      </div>

    </nav>
  );
}

export default Navbar;
*/

/*
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  Menu,
  X,
  House,
  HandHeart,
  LayoutDashboard,
  ShieldCheck,
  Info,
  PlusCircle,
} from "lucide-react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: "Home", path: "/", icon: House },
    { name: "About Us", path: "/about", icon: Info },
    { name: "Campaigns", path: "/campaigns", icon: HandHeart },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Verify Donations", path: "/verify", icon: ShieldCheck },
    { name: "Start a Fundraiser", path: "/start-fundraiser", icon: PlusCircle },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <Heart size={25} />
        <span>TrustFund</span>
      </Link>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="trustfund-navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div
        id="trustfund-navigation"
        className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={isActive ? "nav-active" : ""}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="mobile-nav-icon" size={18} />
              {item.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default Navbar;
*/
/*
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  Menu,
  X,
  House,
  HandHeart,
  LayoutDashboard,
  ShieldCheck,
  Info,
  PlusCircle,
  ClipboardList,
} from "lucide-react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: "Home", path: "/", icon: House },
    { name: "About Us", path: "/about", icon: Info },
    { name: "Campaigns", path: "/campaigns", icon: HandHeart },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Admin Applications", path: "/admin/applications", icon: ClipboardList },
    { name: "Verify Donations", path: "/verify", icon: ShieldCheck },
    { name: "Start a Fundraiser", path: "/start-fundraiser", icon: PlusCircle },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <Heart size={25} />
        <span>TrustFund</span>
      </Link>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="trustfund-navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div
        id="trustfund-navigation"
        className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={isActive ? "nav-active" : ""}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="mobile-nav-icon" size={18} />
              {item.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default Navbar;
*/

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import WalletConnect from "./WalletConnect";
import {
  Heart,
  Menu,
  X,
  House,
  HandHeart,
  LayoutDashboard,
  ShieldCheck,
  Info,
  PlusCircle,
  ClipboardList,
  LogIn,
  LogOut,
} from "lucide-react";

type CurrentUser = {
  name: string;
  email: string;
  accountType: "donor" | "fundraiser" | "both";
};

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = () => {
      const savedUser = sessionStorage.getItem("trustfund_current_user");
      setCurrentUser(savedUser ? JSON.parse(savedUser) : null);
    };

    loadUser();

    window.addEventListener("trustfund-auth-change", loadUser);

    return () => {
      window.removeEventListener("trustfund-auth-change", loadUser);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    sessionStorage.removeItem("trustfund_current_user");
    setCurrentUser(null);
    closeMenu();
    navigate("/");
  };

  const navItems = [
    { name: "Home", path: "/", icon: House },
    { name: "About Us", path: "/about", icon: Info },
    { name: "Campaigns", path: "/campaigns", icon: HandHeart },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    {
      name: "Admin Applications",
      path: "/admin/applications",
      icon: ClipboardList,
    },
    { name: "Verify Donations", path: "/verify", icon: ShieldCheck },
    {
      name: "Start a Fundraiser",
      path: "/start-fundraiser",
      icon: PlusCircle,
    },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <Heart size={25} />
        <span>TrustFund</span>
      </Link>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="trustfund-navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div
        id="trustfund-navigation"
        className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={isActive ? "nav-active" : ""}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="mobile-nav-icon" size={18} />
              {item.name}
            </Link>
          );
        })}
        <WalletConnect />

        {!currentUser ? (
          <Link
            to="/login"
            onClick={closeMenu}
            className={location.pathname === "/login" ? "nav-active" : ""}
          >
            <LogIn className="mobile-nav-icon" size={18} />
            Login
          </Link>
        ) : (
          <div className="nav-account">
            <span className="nav-user-name">
              Hi, {currentUser.name.split(" ")[0]}
            </span>

            <button
              type="button"
              className="nav-logout-button"
              onClick={handleLogout}
            >
              <LogOut className="mobile-nav-icon" size={18} />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

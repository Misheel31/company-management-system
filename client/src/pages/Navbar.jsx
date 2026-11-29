import axios from "axios";
import {
  ClipboardCheck,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

const Navbar = () => {
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Logout
  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setMobileMenuOpen(false);
      navigate("/login", { replace: true });
    }
  };

  // Navigation items
  const navItems = [
    {
      label: "Dashboard",
      to: "/",
      icon: LayoutDashboard,
    },
    {
      label: "Employees",
      to: "/employees",
      icon: Users,
    },
    {
      label: "Attendance",
      to: "/attendance",
      icon: ClipboardCheck,
    },
    {
      label: "Leave Types",
      to: "/leave-types",
      icon: ClipboardCheck,
    },
    {
      label: "Workspace",
      to: "/workspace",
      icon: ListTodo,
    },
  ];

  // Navigation links
  const renderNavLinks = (mobile = false) => (
    <>
      {navItems.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) =>
            `flex flex-row items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "text-gray-300 hover:bg-blue-500/15 hover:text-blue-400"
            } ${mobile ? "w-full justify-start" : "shrink-0"}`
          }
        >
          <Icon size={20} className="shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        className={`flex flex-row items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300 ${
          mobile ? "w-full justify-start" : "shrink-0"
        }`}
      >
        <LogOut size={20} className="shrink-0" />
        <span>Logout</span>
      </button>
    </>
  );

  return (
    <>
      {/* Navbar */}
      <nav className="relative z-40 border-b border-gray-800 bg-black shadow-sm">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-20 items-center justify-between gap-4 py-3">
            {/* Company Logo */}
            <NavLink to="/" className="flex shrink-0 items-center">
              <img
                src="/logo.png"
                alt="Company Management System"
                className="h-12 w-auto object-contain sm:h-14"
              />
            </NavLink>

            {/* Desktop Navigation */}
            <div className="hidden flex-row items-center justify-end gap-1 xl:flex">
              {renderNavLinks()}
            </div>

            {/* Mobile / Tablet Menu Button */}
            <button
              type="button"
              aria-label={
                mobileMenuOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((previous) => !previous)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-700 bg-black text-white transition hover:bg-gray-800 xl:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* Mobile / Tablet Dropdown */}
          {mobileMenuOpen && (
            <div className="border-t border-gray-800 py-4 xl:hidden">
              <div className="flex flex-col gap-2">{renderNavLinks(true)}</div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;

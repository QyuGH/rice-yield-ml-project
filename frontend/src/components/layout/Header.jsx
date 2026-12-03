import { useEffect, useRef, useState } from "react";
import { Info, List, Plant, X } from "@phosphor-icons/react";
import logoImg from "@/assets/logo/logo.webp";

export const Header = ({ activePage, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const navItems = [
    { id: "estimator", label: "Estimator", icon: Plant },
    { id: "about", label: "About the Model", icon: Info },
  ];

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMenuOpen(false);
  };

  return (
    <header className="bg-surface-card border-b border-border-default">
      <div
        ref={menuRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between relative"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect("estimator")}
            className="flex items-center cursor-pointer"
            aria-label="Go to Estimator"
          >
            <img
              src={logoImg}
              alt="Rice Yield Estimator"
              className="h-9 w-auto object-contain"
            />
          </button>
          <h1 className="2xl font-bold hidden sm:block">
            Rice Yield Estimator
          </h1>
        </div>

        <nav className="hidden sm:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-sm font-medium pb-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? "text-brand border-brand"
                    : "text-text-secondary border-transparent hover:text-text-primary"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="sm:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <List size={22} />}
        </button>

        {menuOpen && (
          <div className="sm:hidden absolute right-4 top-14 w-52 bg-surface-card border border-border-default rounded-xl shadow-sm p-1.5 z-50 animate-fade-up">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-brand-soft text-brand"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};

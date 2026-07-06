import React, { useState } from "react";
import { Coffee, ShieldCheck, MapPin, Menu, X } from "lucide-react";

interface HeroProps {
  isStaffMode: boolean;
  setIsStaffMode: (mode: boolean) => void;
  onOpenCart: () => void;
  cartCount: number;
}

export default function Hero({ isStaffMode, setIsStaffMode, onOpenCart, cartCount }: HeroProps) {
  const [isNavOpen, setIsNavOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsNavOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-teak border-b-2 border-brass shadow-md">
      <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand */}
        <a 
          href="#top" 
          onClick={(e) => { e.preventDefault(); scrollToSection("top"); }}
          className="font-serif text-xl md:text-2xl font-bold tracking-wide text-cream-text transition-colors hover:text-brass flex items-center gap-2"
        >
          <Coffee className="w-5 h-5 text-brass" />
          <span>Nizam's <span className="text-brass">Irani Café</span></span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex gap-6 list-none font-sans">
            <li>
              <a 
                href="#story" 
                onClick={(e) => { e.preventDefault(); scrollToSection("story"); }}
                className="text-cream-text/90 hover:text-brass text-sm uppercase tracking-wider font-medium transition-colors pb-1 border-b border-transparent hover:border-brass"
              >
                Our Story
              </a>
            </li>
            <li>
              <a 
                href="#menu" 
                onClick={(e) => { e.preventDefault(); scrollToSection("menu"); }}
                className="text-cream-text/90 hover:text-brass text-sm uppercase tracking-wider font-medium transition-colors pb-1 border-b border-transparent hover:border-brass"
              >
                Menu
              </a>
            </li>
            <li>
              <a 
                href="#visit" 
                onClick={(e) => { e.preventDefault(); scrollToSection("visit"); }}
                className="text-cream-text/90 hover:text-brass text-sm uppercase tracking-wider font-medium transition-colors pb-1 border-b border-transparent hover:border-brass"
              >
                Visit Us
              </a>
            </li>
          </ul>

          <div className="h-6 w-px bg-cream-text/20"></div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenCart}
              className="relative p-2 text-cream-text hover:text-brass transition-colors focus:outline-none"
              aria-label="View Cart"
            >
              <span className="text-sm uppercase tracking-wider font-medium">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-vermillion text-white text-xs font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsStaffMode(!isStaffMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs uppercase tracking-wider font-semibold transition-all ${
                isStaffMode 
                  ? "bg-brass text-teak border-brass font-bold" 
                  : "text-cream-text/80 border-cream-text/30 hover:border-brass hover:text-brass"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {isStaffMode ? "Staff Mode On" : "Staff Counter"}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="flex items-center gap-4 md:hidden">
          <button
            onClick={onOpenCart}
            className="relative p-2 text-cream-text"
          >
            <span className="text-xs uppercase tracking-wider font-medium">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-vermillion text-white text-xs font-mono font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setIsNavOpen(!isNavOpen)}
            className="text-cream-text hover:text-brass border border-brass/50 p-1.5 rounded-sm"
            aria-label="Toggle Navigation"
          >
            {isNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isNavOpen && (
        <div className="md:hidden bg-teak-soft border-t border-brass/30 px-6 py-4 flex flex-col gap-4 animate-fadeIn">
          <ul className="flex flex-col gap-3 list-none">
            <li>
              <a 
                href="#story" 
                onClick={(e) => { e.preventDefault(); scrollToSection("story"); }}
                className="block text-cream-text hover:text-brass py-2 text-sm uppercase tracking-wider font-medium"
              >
                Our Story
              </a>
            </li>
            <li>
              <a 
                href="#menu" 
                onClick={(e) => { e.preventDefault(); scrollToSection("menu"); }}
                className="block text-cream-text hover:text-brass py-2 text-sm uppercase tracking-wider font-medium"
              >
                Menu
              </a>
            </li>
            <li>
              <a 
                href="#visit" 
                onClick={(e) => { e.preventDefault(); scrollToSection("visit"); }}
                className="block text-cream-text hover:text-brass py-2 text-sm uppercase tracking-wider font-medium"
              >
                Visit Us
              </a>
            </li>
          </ul>
          
          <div className="h-px bg-cream-text/10 my-1"></div>

          <button
            onClick={() => {
              setIsStaffMode(!isStaffMode);
              setIsNavOpen(false);
            }}
            className={`w-full py-2.5 rounded-sm border text-xs uppercase tracking-wider font-bold text-center transition-all flex items-center justify-center gap-1.5 ${
              isStaffMode 
                ? "bg-brass text-teak border-brass" 
                : "text-cream-text border-cream-text/30"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            {isStaffMode ? "Disable Staff Mode" : "Switch to Staff Mode"}
          </button>
        </div>
      )}
    </header>
  );
}

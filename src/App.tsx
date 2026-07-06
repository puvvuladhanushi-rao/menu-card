import React, { useState, useEffect } from "react";
import { MenuItem, CartItem, Order } from "./types";
import Hero from "./components/Hero";
import MenuSection from "./components/MenuSection";
import CartDrawer from "./components/CartDrawer";
import ReservationSection from "./components/ReservationSection";
import ContactSection from "./components/ContactSection";
import StaffDashboard from "./components/StaffDashboard";
import { Coffee, Compass, BookmarkCheck, Heart } from "lucide-react";

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isStaffMode, setIsStaffMode] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);

  // Load menu from full-stack API
  const fetchMenu = async () => {
    try {
      const res = await fetch("/api/menu");
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data);
      }
    } catch (e) {
      console.error("Error fetching menu items:", e);
    } finally {
      setMenuLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  // Add item to cart
  const handleAddToOrder = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
    // Open cart drawer immediately to provide feedback
    setIsCartOpen(true);
  };

  // Update cart quantities
  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === itemId);
      if (!existing) return prev;

      if (delta === -999 || existing.quantity + delta <= 0) {
        return prev.filter(i => i.menuItem.id !== itemId);
      }

      return prev.map(i => i.menuItem.id === itemId ? { ...i, quantity: i.quantity + delta } : i);
    });
  };

  // Clear cart
  const handleClearCart = () => {
    setCart([]);
  };

  // Compile cart count
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Compile cart quantities mapping for the menu quick-add feedback
  const cartQuantities = cart.reduce((acc, item) => {
    acc[item.menuItem.id] = item.quantity;
    return acc;
  }, {} as { [id: string]: number });

  return (
    <div className="bg-marble text-ink min-h-screen selection:bg-brass selection:text-teak flex flex-col justify-between">
      
      {/* 1. Header & Navigation (including Hero) */}
      <Hero 
        isStaffMode={isStaffMode} 
        setIsStaffMode={setIsStaffMode} 
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={cartCount}
      />

      {/* 2. Visual Hero Banner Background */}
      <section className="relative bg-teak text-cream-text overflow-hidden">
        {/* Repeating diagonal checkered pattern footer */}
        <div className="absolute inset-x-0 bottom-0 h-28 opacity-30 mask-image-[linear-gradient(to_top,black,transparent)] checker pointer-events-none" aria-hidden="true" />
        
        <div className="relative max-w-4xl mx-auto px-6 pt-16 pb-28 text-center space-y-6">
          <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-brass border border-brass/40 rounded-full px-4 py-1.5 bg-teak-soft/30">
            Est. on a corner near Abids
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight leading-tight text-cream-text max-w-3xl mx-auto">
            Chai in a glass, <em className="italic text-brass font-serif">time</em> on the house.
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#D8CBB0] font-sans leading-relaxed">
            Marble tables, bentwood chairs, and a menu that hasn't needed to change in decades — Osmania biscuits, dum biryani, and the city's slowest, best cup of Irani chai.
          </p>
          
          <div className="flex justify-center gap-4 flex-wrap pt-4">
            <a 
              href="#menu" 
              className="px-6 py-3 bg-brass text-teak font-semibold rounded-sm text-xs uppercase tracking-wider hover:bg-cream-text hover:text-teak transition-all shadow-md"
            >
              See the Menu
            </a>
            <a 
              href="#reservations" 
              className="px-6 py-3 border border-cream-text/40 text-cream-text font-semibold rounded-sm text-xs uppercase tracking-wider hover:bg-cream-text/10 transition-all"
            >
              Book a Table
            </a>
          </div>
        </div>
      </section>

      {/* 3. Our Story Section */}
      <section className="py-20 bg-marble" id="story">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          
          {/* Text Info */}
          <div className="md:col-span-7 space-y-6">
            <div className="text-4xl font-serif text-bottle leading-none font-semibold">“</div>
            <h2 className="font-serif text-2xl md:text-3.5xl font-bold text-teak leading-tight">
              A café, not a concept.
            </h2>
            <div className="space-y-4 text-sm text-teak-soft font-sans leading-relaxed">
              <p>
                We don't do fusion, and we don't do fast. Nizam's runs on the same rhythm the old Irani cafés of Hyderabad always have: chai brewed slow in a copper dekchi, biscuits that are salted and made for dunking, and tables you're welcome to sit at for an hour over one simple cutting chai.
              </p>
              <p>
                Everything on the menu is cooked the way it was the day we opened — recipes borrowed from grandmothers and traditional khansamas, not modern food magazines.
              </p>
            </div>
          </div>

          {/* Graphical Side Box representing the classic flooring */}
          <div className="md:col-span-5 h-80 rounded-sm border border-teak/10 shadow-inner checker relative overflow-hidden flex flex-col justify-end p-6">
            <div className="absolute inset-0 bg-gradient-to-t from-teak via-teak/10 to-transparent pointer-events-none" />
            <div className="relative text-cream-text space-y-2">
              <Compass className="w-8 h-8 text-brass" />
              <h4 className="font-serif text-base font-bold text-cream-text">The Abids Signature</h4>
              <p className="text-[10px] text-[#D8CBB0] font-sans">
                Our checkerboard floor pattern matches the original layout designed during the mid-20th century café renaissance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Classic Brass Checker Line Break */}
      <div className="checker-line w-full h-[14px]" aria-hidden="true" />

      {/* 4. Staff Dashboard (Conditionally Rendered as needed) */}
      {isStaffMode && (
        <StaffDashboard 
          menuItems={menuItems} 
          onReloadMenu={fetchMenu} 
        />
      )}

      {/* 5. Menu Section */}
      {menuLoading ? (
        <div className="py-24 bg-bottle text-center text-cream-text">
          <div className="w-10 h-10 border-4 border-brass border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-mono text-xs uppercase tracking-widest text-brass">Boiling the kettle...</p>
        </div>
      ) : (
        <MenuSection 
          menuItems={menuItems} 
          onAddToOrder={handleAddToOrder} 
          cartQuantities={cartQuantities}
        />
      )}

      {/* 6. Reservation/Booking Section */}
      <ReservationSection />

      {/* 7. Contact, Hours & Location Section */}
      <ContactSection />

      {/* 8. Footer */}
      <footer className="bg-teak text-[#B8AA92] py-12 border-t-2 border-brass">
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4">
          <div className="font-serif text-lg md:text-xl font-bold text-cream-text flex items-center justify-center gap-1.5">
            <Coffee className="w-4 h-4 text-brass" />
            <span>Nizam's <span className="text-brass">Irani Café</span></span>
          </div>
          
          <div className="flex gap-6 justify-center flex-wrap text-xs uppercase tracking-wider font-semibold font-sans">
            <a href="#story" className="text-[#D8CBB0] hover:text-brass transition-colors">Our Story</a>
            <a href="#menu" className="text-[#D8CBB0] hover:text-brass transition-colors">Menu</a>
            <a href="#visit" className="text-[#D8CBB0] hover:text-brass transition-colors">Visit Us</a>
          </div>

          <p className="text-[10px] font-mono text-[#8A7B63] max-w-md mx-auto leading-relaxed">
            A fully integrated full-stack demonstration. All prices in INR (₹). Built with clean React + Express + Tailwind v4 and local state engine syncing.
          </p>

          <p className="text-[9px] text-[#8A7B63]/70 font-sans pt-2">
            © {new Date().getFullYear()} Nizam's Irani Café. Crafted with <Heart className="w-3 h-3 text-vermillion inline-block mx-0.5" /> in Hyderabad.
          </p>
        </div>
      </footer>

      {/* 9. Floating Cart Slideout Panel Drawer */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        activeOrder={activeOrder}
        setActiveOrder={setActiveOrder}
      />

    </div>
  );
}

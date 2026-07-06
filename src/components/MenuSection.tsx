import React, { useState } from "react";
import { MenuItem } from "../types";
import { Search, ListFilter, Grid, List, Sparkles, Check, Ban } from "lucide-react";

interface MenuSectionProps {
  menuItems: MenuItem[];
  onAddToOrder: (item: MenuItem) => void;
  cartQuantities: { [id: string]: number };
}

export default function MenuSection({ menuItems, onAddToOrder, cartQuantities }: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewType, setViewType] = useState<"vintage" | "grid">("vintage");
  const [vegOnly, setVegOnly] = useState(false);

  // Derive categories
  const categories = ["All", "Chai & Beverages", "From the Bakery", "All-Day Breakfast", "Biryani & Mains", "Something Sweet"];

  // Simple helper to detect non-veg items based on ingredients/names
  const isVeg = (item: MenuItem) => {
    const nonVegKeywords = ["chicken", "mutton", "keema", "bheja", "ande", "haleem"];
    return !nonVegKeywords.some(keyword => item.id.includes(keyword) || item.name.toLowerCase().includes(keyword));
  };

  // Filter items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesVeg = !vegOnly || isVeg(item);
    return matchesSearch && matchesCategory && matchesVeg;
  });

  return (
    <section className="py-16 bg-bottle text-cream-text" id="menu">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Title */}
        <div className="text-center mb-12">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-brass block mb-3">The Digital Counter</span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-cream-text mb-4">Old Café, Honest Prices</h2>
          <p className="max-w-xl mx-auto text-sm text-[#AFC6B7] font-sans">
            Select your favorites to place a direct order to your table or for takeaway. Everything is prepared fresh, the way it was done decades ago.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-bottle-deep/40 border border-cream-text/10 rounded-sm p-4 md:p-6 mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brass/80" />
            <input
              type="text"
              placeholder="Search chai, biscuits, biryani..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bottle-deep border border-cream-text/10 rounded-sm pl-10 pr-4 py-2 text-sm text-cream-text placeholder-cream-text/40 focus:outline-none focus:border-brass/80"
            />
          </div>

          {/* Controls Group */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Veg Only Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-bottle-deep border border-cream-text/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-cream-text/60 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brass/60 peer-checked:after:bg-teak relative"></div>
              <span className="text-xs uppercase tracking-wider font-semibold text-cream-text/80">Veg Only</span>
            </label>

            {/* Layout Toggles */}
            <div className="flex bg-bottle-deep border border-cream-text/15 rounded-sm p-0.5">
              <button
                onClick={() => setViewType("vintage")}
                className={`p-1.5 rounded-sm transition-all ${
                  viewType === "vintage" 
                    ? "bg-brass text-teak" 
                    : "text-cream-text/60 hover:text-cream-text"
                }`}
                title="Vintage List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewType("grid")}
                className={`p-1.5 rounded-sm transition-all ${
                  viewType === "grid" 
                    ? "bg-brass text-teak" 
                    : "text-cream-text/60 hover:text-cream-text"
                }`}
                title="Bento Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin scrollbar-thumb-brass/20 scrollbar-track-transparent">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 text-xs font-medium uppercase tracking-wider rounded-full border whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-brass text-teak border-brass font-bold"
                  : "bg-transparent text-cream-text/75 border-cream-text/15 hover:border-brass hover:text-cream-text"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dynamic Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-bottle-deep/20 border border-dashed border-cream-text/10 rounded-sm">
            <Sparkles className="w-8 h-8 text-brass/40 mx-auto mb-3" />
            <p className="font-serif text-lg text-cream-text/80">No matches on our menu today</p>
            <p className="text-xs text-[#AFC6B7] mt-1 font-sans">Try searching with a different keyword or adjusting filters.</p>
          </div>
        ) : viewType === "vintage" ? (
          /* VINTAGE MENU VIEW (Classic cafe card) */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 bg-bottle-deep/35 border border-cream-text/10 rounded-sm p-6 md:p-10">
            {filteredItems.map(item => {
              const countInCart = cartQuantities[item.id] || 0;
              const isItemVeg = isVeg(item);
              return (
                <div 
                  key={item.id} 
                  className={`flex flex-col py-4 border-b border-cream-text/10 last:border-b-0 transition-opacity ${
                    !item.isAvailable ? "opacity-50" : ""
                  }`}
                >
                  <div className="flex items-baseline gap-2">
                    {/* Veg/Non-veg Indicator */}
                    <span 
                      className={`inline-block w-3 h-3 border-2 p-[1px] flex items-center justify-center shrink-0 ${
                        isItemVeg ? "border-green-600" : "border-red-600"
                      }`}
                      title={isItemVeg ? "Vegetarian" : "Non-Vegetarian"}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isItemVeg ? "bg-green-600" : "bg-red-600"
                      }`}></span>
                    </span>

                    <span className="font-serif text-[1.05rem] font-semibold text-cream-text flex items-center gap-2">
                      {item.name}
                    </span>

                    <span className="flex-1 border-b border-dotted border-cream-text/30 mx-2 self-end mb-1"></span>

                    <span className="font-mono text-sm font-semibold text-brass">
                      ₹{item.price}
                    </span>

                    {/* Quick Add Button */}
                    <div className="ml-3">
                      {item.isAvailable ? (
                        <button
                          onClick={() => onAddToOrder(item)}
                          className="px-2.5 py-1 text-[10px] uppercase font-mono font-bold tracking-wider rounded bg-brass/20 text-brass border border-brass/40 hover:bg-brass hover:text-teak transition-all flex items-center gap-1"
                        >
                          {countInCart > 0 ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Add ({countInCart})</span>
                            </>
                          ) : (
                            <span>+ Add</span>
                          )}
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] uppercase font-mono tracking-wider text-red-400 bg-red-950/40 border border-red-900/40 rounded flex items-center gap-1">
                          <Ban className="w-3 h-3" />
                          <span>Sold Out</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-xs text-[#AFC6B7] mt-1 pl-5">
                    {item.description}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          /* BENTO GRID VIEW (Rich card tiles) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => {
              const countInCart = cartQuantities[item.id] || 0;
              const isItemVeg = isVeg(item);
              return (
                <div 
                  key={item.id}
                  className={`bg-bottle-deep/40 border border-cream-text/10 rounded-sm p-5 hover:border-brass/40 transition-all flex flex-col justify-between relative group ${
                    !item.isAvailable ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    {/* Header bar of Card */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <span 
                        className={`inline-block w-3.5 h-3.5 border-2 p-[2px] flex items-center justify-center shrink-0 ${
                          isItemVeg ? "border-green-600" : "border-red-600"
                        }`}
                        title={isItemVeg ? "Vegetarian" : "Non-Vegetarian"}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          isItemVeg ? "bg-green-600" : "bg-red-600"
                        }`}></span>
                      </span>

                      {/* Price Badge */}
                      <span className="font-mono text-sm font-bold text-brass bg-bottle-deep border border-brass/20 px-2 py-0.5 rounded-sm">
                        ₹{item.price}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-cream-text group-hover:text-brass transition-colors mb-1.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#AFC6B7] font-sans leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions Area */}
                  <div className="mt-5 pt-3 border-t border-cream-text/5 flex items-center justify-between">
                    {/* Availability Dot */}
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${item.isAvailable ? "bg-green-400" : "bg-red-500"}`}></span>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-cream-text/50">
                        {item.isAvailable ? "Available" : "Sold Out"}
                      </span>
                    </div>

                    {item.isAvailable ? (
                      <button
                        onClick={() => onAddToOrder(item)}
                        className="px-3 py-1.5 text-xs uppercase font-mono font-bold tracking-wider rounded bg-brass text-teak hover:bg-cream-text hover:text-teak transition-all"
                      >
                        {countInCart > 0 ? `In Cart (${countInCart})` : "+ Order"}
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-3 py-1.5 text-xs uppercase font-mono font-medium tracking-wider rounded bg-cream-text/5 text-cream-text/30 border border-cream-text/10 cursor-not-allowed"
                      >
                        Sold Out
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

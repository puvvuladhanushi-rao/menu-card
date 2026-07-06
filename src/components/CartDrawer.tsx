import React, { useState, useEffect } from "react";
import { MenuItem, CartItem, Order, OrderStatus } from "../types";
import { X, Trash2, Plus, Minus, ShoppingBag, Send, RefreshCw, CheckCircle, Clock } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onClearCart,
  activeOrder,
  setActiveOrder
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway">("dine_in");
  const [tableNumber, setTableNumber] = useState("1");
  const [specialInstructions, setSpecialInstructions] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [pollingIntervalId, setPollingIntervalId] = useState<NodeJS.Timeout | null>(null);

  // Load active order from localStorage on boot
  useEffect(() => {
    const savedOrder = localStorage.getItem("nizams_active_order");
    if (savedOrder && !activeOrder) {
      try {
        const parsed = JSON.parse(savedOrder);
        setActiveOrder(parsed);
      } catch (e) {
        console.error("Error reading saved order from localStorage");
      }
    }
  }, []);

  // Poll active order status from backend if an active order exists and is not completed/cancelled
  useEffect(() => {
    if (!activeOrder) {
      if (pollingIntervalId) {
        clearInterval(pollingIntervalId);
        setPollingIntervalId(null);
      }
      return;
    }

    const isTerminal = activeOrder.status === "completed" || activeOrder.status === "cancelled";
    if (isTerminal) {
      if (pollingIntervalId) {
        clearInterval(pollingIntervalId);
        setPollingIntervalId(null);
      }
      return;
    }

    // Set up polling every 4 seconds
    const interval = setInterval(async () => {
      try {
        const response = await fetch("/api/orders");
        if (response.ok) {
          const ordersList: Order[] = await response.json();
          const updated = ordersList.find(o => o.id === activeOrder.id);
          if (updated) {
            setActiveOrder(updated);
            localStorage.setItem("nizams_active_order", JSON.stringify(updated));
            
            if (updated.status === "completed" || updated.status === "cancelled") {
              clearInterval(interval);
            }
          }
        }
      } catch (error) {
        console.error("Error polling order status:", error);
      }
    }, 4000);

    setPollingIntervalId(interval);

    return () => {
      clearInterval(interval);
    };
  }, [activeOrder?.id, activeOrder?.status]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.menuItem.price * item.quantity, 0);
  const packagingCharge = orderType === "takeaway" ? 10 : 0;
  const total = subtotal + packagingCharge;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setSubmitError("Please provide your name.");
      return;
    }
    if (cartItems.length === 0) {
      setSubmitError("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          type: orderType,
          tableNumber: orderType === "dine_in" ? tableNumber : undefined,
          items: cartItems.map(item => ({ id: item.menuItem.id, quantity: item.quantity })),
          specialInstructions
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to submit order");
      }

      const placedOrder: Order = await response.json();
      setActiveOrder(placedOrder);
      localStorage.setItem("nizams_active_order", JSON.stringify(placedOrder));
      
      // Clear cart
      onClearCart();
      setSpecialInstructions("");
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred while submitting your order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearActiveOrder = () => {
    localStorage.removeItem("nizams_active_order");
    setActiveOrder(null);
  };

  const getStatusStep = (status: OrderStatus) => {
    switch (status) {
      case "received": return 1;
      case "preparing": return 2;
      case "served": return 3;
      case "completed": return 4;
      default: return 0;
    }
  };

  const currentStep = activeOrder ? getStatusStep(activeOrder.status) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-ink/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-marble border-l-2 border-brass h-full shadow-2xl flex flex-col justify-between z-10">
        
        {/* Header */}
        <div className="p-5 border-b border-teak/10 bg-teak text-cream-text flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brass" />
            <h2 className="font-serif text-lg font-bold">Your Counter Receipt</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-cream-text/10 rounded-full text-cream-text/80 hover:text-cream-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeOrder ? (
            /* ACTIVE ORDER TRACKER SCREEN */
            <div className="space-y-6">
              <div className="bg-teak text-cream-text p-4 rounded-sm border border-brass/40 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 bg-brass text-teak font-mono text-[9px] uppercase font-bold tracking-wider">
                  Live Tracker
                </div>
                <h3 className="font-serif text-sm font-bold text-brass uppercase tracking-wider mb-1">Active Receipt</h3>
                <p className="font-mono text-lg font-bold text-cream-text">{activeOrder.id}</p>
                <div className="mt-2 text-xs text-[#D8CBB0] font-sans flex flex-col gap-1">
                  <p>Customer: <strong className="text-cream-text">{activeOrder.customerName}</strong></p>
                  <p>Type: <strong className="text-cream-text capitalize">{activeOrder.type === "dine_in" ? `Dine-In (Table ${activeOrder.tableNumber})` : "Takeaway"}</strong></p>
                  <p>Placed: <strong className="text-cream-text">{new Date(activeOrder.createdAt).toLocaleTimeString()}</strong></p>
                </div>
              </div>

              {/* Status Timeline */}
              {activeOrder.status === "cancelled" ? (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-sm p-4 text-center">
                  <h4 className="font-bold text-sm">Order Cancelled</h4>
                  <p className="text-xs mt-1">This order was cancelled by the counter staff. Please visit the counter or call us.</p>
                </div>
              ) : (
                <div className="py-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-teak/60 mb-4 font-bold">Preparation Timeline</h4>
                  <div className="relative pl-6 space-y-6 border-l border-brass/35">
                    {/* Step 1: Received */}
                    <div className="relative">
                      <span className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        currentStep >= 1 ? "bg-brass border-brass text-teak" : "bg-marble border-brass"
                      }`}>
                        {currentStep >= 1 && <span className="w-1.5 h-1.5 rounded-full bg-teak"></span>}
                      </span>
                      <div className="pl-2">
                        <h5 className={`text-xs uppercase tracking-wider font-bold ${currentStep >= 1 ? "text-teak" : "text-teak/40"}`}>Order Received</h5>
                        <p className="text-[10px] text-teak/60 font-sans">Sent to Nizam's traditional kitchen.</p>
                      </div>
                    </div>

                    {/* Step 2: Preparing */}
                    <div className="relative">
                      <span className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        currentStep >= 2 ? "bg-brass border-brass text-teak" : "bg-marble border-brass"
                      }`}>
                        {currentStep >= 2 && <span className="w-1.5 h-1.5 rounded-full bg-teak"></span>}
                      </span>
                      <div className="pl-2">
                        <h5 className={`text-xs uppercase tracking-wider font-bold ${currentStep >= 2 ? "text-teak" : "text-teak/40"}`}>Brewing & Cooking</h5>
                        <p className="text-[10px] text-teak/60 font-sans">Traditional slow brewing is underway.</p>
                      </div>
                    </div>

                    {/* Step 3: Served */}
                    <div className="relative">
                      <span className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        currentStep >= 3 ? "bg-brass border-brass text-teak" : "bg-marble border-brass"
                      }`}>
                        {currentStep >= 3 && <span className="w-1.5 h-1.5 rounded-full bg-teak"></span>}
                      </span>
                      <div className="pl-2">
                        <h5 className={`text-xs uppercase tracking-wider font-bold ${currentStep >= 3 ? "text-teak" : "text-teak/40"}`}>
                          {activeOrder.type === "dine_in" ? "Served at Table" : "Ready for Pickup"}
                        </h5>
                        <p className="text-[10px] text-teak/60 font-sans">
                          {activeOrder.type === "dine_in" ? "Placed on your marble table." : "Collect your warm parcel at the counter."}
                        </p>
                      </div>
                    </div>

                    {/* Step 4: Completed */}
                    <div className="relative">
                      <span className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        currentStep >= 4 ? "bg-brass border-brass text-teak" : "bg-marble border-brass"
                      }`}>
                        {currentStep >= 4 && <span className="w-1.5 h-1.5 rounded-full bg-teak"></span>}
                      </span>
                      <div className="pl-2">
                        <h5 className={`text-xs uppercase tracking-wider font-bold ${currentStep >= 4 ? "text-teak" : "text-teak/40"}`}>Completed</h5>
                        <p className="text-[10px] text-teak/60 font-sans">Payment reconciled. Thank you for visiting!</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Items List inside tracker */}
              <div className="bg-marble-dim/60 border border-teak/10 rounded-sm p-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-teak/70 font-bold mb-3 border-b border-teak/10 pb-1.5">Selected Delicacies</h4>
                <div className="divide-y divide-teak/5 space-y-2">
                  {activeOrder.items.map(item => (
                    <div key={item.id} className="flex justify-between items-center text-xs pt-2">
                      <div>
                        <span className="font-semibold text-teak">{item.name}</span>
                        <span className="text-[10px] font-mono text-teak/60 ml-2">x{item.quantity}</span>
                      </div>
                      <span className="font-mono text-teak/80 font-semibold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-xs font-bold text-teak pt-3 border-t border-teak/15">
                    <span>Total Bill</span>
                    <span className="font-mono text-sm text-vermillion">₹{activeOrder.totalAmount}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-[10px] text-center text-teak/50 font-sans leading-relaxed">
                  The counter staff will update order statuses in real-time. This app will auto-poll status continuously.
                </p>
                <button
                  onClick={handleClearActiveOrder}
                  className="w-full mt-2 py-2 border border-teak/20 text-teak/70 hover:text-teak hover:bg-teak/5 rounded-sm text-xs font-mono uppercase font-bold transition-all"
                >
                  Clear & Place New Order
                </button>
              </div>
            </div>
          ) : cartItems.length === 0 ? (
            /* EMPTY CART VIEW */
            <div className="h-full flex flex-col items-center justify-center text-center py-24 space-y-4">
              <div className="w-16 h-16 rounded-full bg-teak/5 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-brass/50" />
              </div>
              <h3 className="font-serif text-lg font-bold text-teak">Your tea glass is empty</h3>
              <p className="text-xs text-teak/60 max-w-[28ch] font-sans">
                Browse our selection and select delicacies to place an active table order.
              </p>
            </div>
          ) : (
            /* CART CHECKOUT FORM VIEW */
            <div className="space-y-6">
              {/* Cart Items List */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-teak/60 font-bold mb-2">Order Summary</h4>
                <div className="divide-y divide-teak/10 bg-marble-dim/50 rounded-sm border border-teak/10 p-3 space-y-3">
                  {cartItems.map(item => (
                    <div key={item.menuItem.id} className="flex justify-between items-start pt-3 first:pt-0">
                      <div className="flex-1 pr-4">
                        <h5 className="text-sm font-semibold text-teak">{item.menuItem.name}</h5>
                        <p className="text-[10px] text-teak/60 font-sans">₹{item.menuItem.price} each</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {/* Minus/Plus Counters */}
                        <div className="flex items-center bg-marble border border-teak/15 rounded-sm">
                          <button
                            onClick={() => onUpdateQuantity(item.menuItem.id, -1)}
                            className="p-1 hover:bg-teak/5 text-teak/60"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 font-mono text-xs text-teak font-bold">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.menuItem.id, 1)}
                            className="p-1 hover:bg-teak/5 text-teak/60"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Line Total */}
                        <span className="font-mono text-xs text-teak font-bold min-w-[42px] text-right">
                          ₹{item.menuItem.price * item.quantity}
                        </span>

                        {/* Remove trash */}
                        <button
                          onClick={() => onUpdateQuantity(item.menuItem.id, -999)}
                          className="p-1 text-red-700 hover:bg-red-50 rounded"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill Details */}
              <div className="border-t border-teak/10 pt-4 space-y-2">
                <div className="flex justify-between text-xs text-teak/70">
                  <span>Items Subtotal</span>
                  <span className="font-mono font-medium">₹{subtotal}</span>
                </div>
                {orderType === "takeaway" && (
                  <div className="flex justify-between text-xs text-teak/70">
                    <span>Packing Charges</span>
                    <span className="font-mono font-medium">₹10</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-teak font-bold border-t border-dashed border-teak/15 pt-2">
                  <span>Grand Total</span>
                  <span className="font-mono text-vermillion">₹{total}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleSubmitOrder} className="space-y-4 pt-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-teak/60 font-bold">Billing & Ingress</h4>
                
                {/* Customer Name */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/70 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Aditya or Fatima..."
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-marble-dim border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass placeholder-teak/40"
                  />
                </div>

                {/* Service Type */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/70 mb-1.5">
                    Service Type *
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-marble-dim border border-teak/15 p-1 rounded-sm">
                    <button
                      type="button"
                      onClick={() => setOrderType("dine_in")}
                      className={`py-1.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all ${
                        orderType === "dine_in" 
                          ? "bg-teak text-cream-text shadow-sm" 
                          : "text-teak/65 hover:text-teak"
                      }`}
                    >
                      Dine-In
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType("takeaway")}
                      className={`py-1.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all ${
                        orderType === "takeaway" 
                          ? "bg-teak text-cream-text shadow-sm" 
                          : "text-teak/65 hover:text-teak"
                      }`}
                    >
                      Takeaway
                    </button>
                  </div>
                </div>

                {/* Table Number (Only for Dine-in) */}
                {orderType === "dine_in" && (
                  <div className="animate-fadeIn">
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/70 mb-1.5">
                      Marble Table Number *
                    </label>
                    <select
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full bg-marble-dim border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass"
                    >
                      {Array.from({ length: 12 }, (_, i) => String(i + 1)).map(num => (
                        <option key={num} value={num}>Table #{num}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Special Instructions */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/70 mb-1.5">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="E.g. Make biryani extra spicy, tea sugar on the side..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="w-full bg-marble-dim border border-teak/20 rounded-sm px-3 py-2 text-xs text-teak focus:outline-none focus:border-brass placeholder-teak/40 resize-none"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-red-700 bg-red-100 border border-red-200 rounded p-2.5">
                    {submitError}
                  </p>
                )}

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-vermillion text-cream-text hover:bg-teak hover:text-brass transition-all py-3 rounded-sm font-semibold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Transmitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmit Order (₹{total})</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

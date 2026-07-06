import React, { useState, useEffect } from "react";
import { Order, OrderStatus, Reservation, ReservationStatus, ContactMessage, MenuItem } from "../types";
import { RefreshCw, Clipboard, Calendar, Package, MessageSquare, Check, X, ShieldAlert, Ban, AlertCircle } from "lucide-react";

interface StaffDashboardProps {
  menuItems: MenuItem[];
  onReloadMenu: () => void;
}

export default function StaffDashboard({ menuItems, onReloadMenu }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState<"orders" | "reservations" | "menu" | "messages">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  // Load all dashboard data
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [ordersRes, resvRes, msgRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/reservations"),
        fetch("/api/messages")
      ]);

      if (!ordersRes.ok || !resvRes.ok || !msgRes.ok) {
        throw new Error("Failed to load staff dashboard data");
      }

      const [ordersData, resvData, msgData] = await Promise.all([
        ordersRes.json(),
        resvRes.json(),
        msgRes.json()
      ]);

      // Sort by newest first
      setOrders(ordersData.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setReservations(resvData.sort((a: Reservation, b: Reservation) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setMessages(msgData.sort((a: ContactMessage, b: ContactMessage) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      onReloadMenu(); // Ensure parent menu availability matches
    } catch (err: any) {
      setError(err.message || "An error occurred while loading dashboard logs.");
    } finally {
      setLoading(false);
    }
  };

  // Run initial fetch and set up background poll
  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      // Background reload silently
      loadData();
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    setActionInProgress(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error("Failed to update status");
      
      // Update local state instantly
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      alert("Error updating order status. Please retry.");
    } finally {
      setActionInProgress(null);
    }
  };

  // Update reservation status
  const handleUpdateReservationStatus = async (resId: string, newStatus: ReservationStatus) => {
    setActionInProgress(resId);
    try {
      const response = await fetch(`/api/reservations/${resId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error("Failed to update reservation status");
      
      // Update local state instantly
      setReservations(prev => prev.map(r => r.id === resId ? { ...r, status: newStatus } : r));
    } catch (err) {
      alert("Error updating reservation. Please retry.");
    } finally {
      setActionInProgress(null);
    }
  };

  // Toggle item availability
  const handleToggleAvailability = async (itemId: string, currentAvailable: boolean) => {
    setActionInProgress(itemId);
    try {
      const response = await fetch(`/api/menu/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !currentAvailable })
      });

      if (!response.ok) throw new Error("Failed to toggle item stock status");
      
      // Refresh parent menu and load data
      onReloadMenu();
    } catch (err) {
      alert("Error toggling item stock. Please retry.");
    } finally {
      setActionInProgress(null);
    }
  };

  // Filter orders by active (excluding completed/cancelled) vs past
  const activeOrders = orders.filter(o => o.status !== "completed" && o.status !== "cancelled");
  const pastOrders = orders.filter(o => o.status === "completed" || o.status === "cancelled");

  return (
    <section className="bg-teak-soft text-cream-text py-12 border-t-2 border-brass animate-fadeIn" id="staff-dashboard">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Dashboard Title Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-brass/20 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-brass" />
              <span className="font-mono text-xs uppercase tracking-wider text-brass font-bold">Café Staff Administration</span>
            </div>
            <h2 className="font-serif text-2xl md:text-3xl font-bold mt-1 text-cream-text">The Abids Counter Portal</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              disabled={loading}
              className="px-4 py-2 bg-brass text-teak hover:bg-cream-text hover:text-teak rounded-sm font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Syncing..." : "Sync Logs"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-900/50 rounded-sm p-4 text-red-300 text-xs flex items-center gap-2 mb-6">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Dashboard Tabs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-8">
          <button
            onClick={() => setActiveTab("orders")}
            className={`py-3 px-4 rounded-sm border text-xs uppercase tracking-wider font-bold flex flex-col items-center justify-center gap-2 transition-all ${
              activeTab === "orders"
                ? "bg-brass text-teak border-brass shadow-md"
                : "bg-teak border-cream-text/10 text-cream-text/75 hover:bg-teak-soft"
            }`}
          >
            <Clipboard className="w-5 h-5" />
            <span>Orders ({activeOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("reservations")}
            className={`py-3 px-4 rounded-sm border text-xs uppercase tracking-wider font-bold flex flex-col items-center justify-center gap-2 transition-all ${
              activeTab === "reservations"
                ? "bg-brass text-teak border-brass shadow-md"
                : "bg-teak border-cream-text/10 text-cream-text/75 hover:bg-teak-soft"
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Seating ({reservations.filter(r => r.status === "pending").length})</span>
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`py-3 px-4 rounded-sm border text-xs uppercase tracking-wider font-bold flex flex-col items-center justify-center gap-2 transition-all ${
              activeTab === "menu"
                ? "bg-brass text-teak border-brass shadow-md"
                : "bg-teak border-cream-text/10 text-cream-text/75 hover:bg-teak-soft"
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Kitchen Stock</span>
          </button>
          <button
            onClick={() => setActiveTab("messages")}
            className={`py-3 px-4 rounded-sm border text-xs uppercase tracking-wider font-bold flex flex-col items-center justify-center gap-2 transition-all ${
              activeTab === "messages"
                ? "bg-brass text-teak border-brass shadow-md"
                : "bg-teak border-cream-text/10 text-cream-text/75 hover:bg-teak-soft"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Feedback ({messages.length})</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        
        {/* TAB 1: ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <h3 className="font-serif text-lg font-bold text-brass border-b border-cream-text/10 pb-2">Active Orders</h3>
            
            {activeOrders.length === 0 ? (
              <p className="text-xs text-cream-text/50 py-8 text-center bg-teak/20 border border-dashed border-cream-text/10 rounded-sm">
                No pending orders right now. Good job!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeOrders.map(order => (
                  <div key={order.id} className="bg-teak border border-cream-text/10 rounded-sm p-4 space-y-3 shadow-sm">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-bold text-brass">{order.id}</span>
                          <span className="text-[10px] bg-vermillion/20 text-vermillion px-2 py-0.5 rounded-full font-semibold capitalize font-mono">
                            {order.type === "dine_in" ? `Table ${order.tableNumber}` : "Takeaway"}
                          </span>
                        </div>
                        <p className="text-xs text-cream-text font-semibold mt-1">Customer: {order.customerName}</p>
                      </div>
                      <span className="text-[10px] text-cream-text/40 font-mono">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="bg-teak-soft/60 rounded p-2.5 space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-cream-text/90 font-medium">{item.name} <strong className="text-brass">x{item.quantity}</strong></span>
                          <span className="font-mono text-cream-text/60">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                      {order.specialInstructions && (
                        <div className="text-[10px] text-amber-300 mt-2 italic border-t border-cream-text/5 pt-1.5">
                          Note: "{order.specialInstructions}"
                        </div>
                      )}
                    </div>

                    {/* Total Amount & Status Tag */}
                    <div className="flex justify-between items-center pt-1.5">
                      <span className="text-xs text-cream-text/60 font-medium">
                        Bill Amount: <strong className="text-brass font-mono font-bold text-sm">₹{order.totalAmount}</strong>
                      </span>
                      <span className={`text-[10px] font-bold font-mono uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                        order.status === "received" ? "bg-blue-950/40 text-blue-300 border-blue-900" :
                        order.status === "preparing" ? "bg-amber-950/40 text-amber-300 border-amber-900 animate-pulse" :
                        "bg-green-950/40 text-green-300 border-green-900"
                      }`}>
                        Status: {order.status}
                      </span>
                    </div>

                    {/* Quick Action Progression State Machine */}
                    <div className="flex gap-2 pt-2 border-t border-cream-text/5">
                      {order.status === "received" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, "preparing")}
                          className="flex-1 py-1.5 bg-amber-600 text-teak hover:bg-amber-500 font-bold text-[10px] uppercase tracking-wider rounded-sm"
                        >
                          Start Brewing
                        </button>
                      )}
                      {order.status === "preparing" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, "served")}
                          className="flex-1 py-1.5 bg-blue-600 text-cream-text hover:bg-blue-500 font-bold text-[10px] uppercase tracking-wider rounded-sm"
                        >
                          {order.type === "dine_in" ? "Serve to Table" : "Ready for Pickup"}
                        </button>
                      )}
                      {order.status === "served" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, "completed")}
                          className="flex-1 py-1.5 bg-green-600 text-cream-text hover:bg-green-500 font-bold text-[10px] uppercase tracking-wider rounded-sm"
                        >
                          Complete Receipt
                        </button>
                      )}
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, "cancelled")}
                        className="p-1.5 hover:bg-red-950 text-red-400 hover:text-red-300 rounded-sm"
                        title="Cancel Order"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recoded Order History */}
            {pastOrders.length > 0 && (
              <div className="pt-6 border-t border-cream-text/10">
                <h4 className="text-xs font-mono uppercase tracking-wider text-cream-text/50 font-bold mb-3">Reconciled / Closed Receipts ({pastOrders.length})</h4>
                <div className="max-h-60 overflow-y-auto space-y-2 border border-cream-text/10 rounded-sm p-3 bg-teak/10 divide-y divide-cream-text/5">
                  {pastOrders.slice(0, 15).map(order => (
                    <div key={order.id} className="flex justify-between items-center text-xs py-2 first:pt-0">
                      <div>
                        <span className="font-mono font-bold text-cream-text/80 mr-2">{order.id}</span>
                        <span className="font-medium">{order.customerName}</span>
                        <span className="text-[10px] text-cream-text/40 ml-2">({order.type})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-cream-text/60 font-medium">₹{order.totalAmount}</span>
                        <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded uppercase ${
                          order.status === "completed" ? "bg-green-950/20 text-green-400 border border-green-900/30" : "bg-red-950/20 text-red-400 border border-red-900/30"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RESERVATIONS */}
        {activeTab === "reservations" && (
          <div className="space-y-6">
            <h3 className="font-serif text-lg font-bold text-brass border-b border-cream-text/10 pb-2">Seating Requests</h3>
            
            {reservations.length === 0 ? (
              <p className="text-xs text-cream-text/50 py-8 text-center bg-teak/20 border border-dashed border-cream-text/10 rounded-sm">
                No table bookings registered yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reservations.map(resv => (
                  <div key={resv.id} className="bg-teak border border-cream-text/10 rounded-sm p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-xs font-bold text-brass">{resv.id}</span>
                        <h4 className="text-sm font-bold mt-1 text-cream-text">{resv.name}</h4>
                        <p className="text-[10px] text-cream-text/60 mt-0.5">{resv.email} | {resv.phone}</p>
                      </div>
                      <span className={`text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded border ${
                        resv.status === "pending" ? "bg-amber-950/40 text-amber-300 border-amber-900 animate-pulse" :
                        resv.status === "confirmed" ? "bg-green-950/40 text-green-300 border-green-900" :
                        "bg-red-950/40 text-red-300 border-red-900"
                      }`}>
                        {resv.status}
                      </span>
                    </div>

                    <div className="bg-teak-soft/60 rounded p-2.5 text-xs grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-cream-text/40 block">Date</span>
                        <span className="font-bold">{resv.date}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-cream-text/40 block">Time</span>
                        <span className="font-bold font-mono">{resv.time}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-cream-text/40 block">Guests</span>
                        <span className="font-bold">{resv.guestsCount} Party</span>
                      </div>
                    </div>

                    {resv.notes && (
                      <p className="text-[10px] text-cream-text/65 italic bg-teak-soft/20 p-2 border-l border-brass/50 rounded-r">
                        " {resv.notes} "
                      </p>
                    )}

                    {resv.status === "pending" && (
                      <div className="flex gap-2 pt-2 border-t border-cream-text/5">
                        <button
                          onClick={() => handleUpdateReservationStatus(resv.id, "confirmed")}
                          className="flex-1 py-1 px-3 bg-green-600 text-cream-text hover:bg-green-500 font-bold text-[10px] uppercase tracking-wider rounded-sm flex items-center justify-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          <span>Confirm Table</span>
                        </button>
                        <button
                          onClick={() => handleUpdateReservationStatus(resv.id, "cancelled")}
                          className="py-1 px-3 bg-red-900 text-red-100 hover:bg-red-800 font-bold text-[10px] uppercase tracking-wider rounded-sm flex items-center justify-center gap-1"
                        >
                          <X className="w-3 h-3" />
                          <span>Cancel Seating</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Stock availability manager */}
        {activeTab === "menu" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-cream-text/10 pb-2">
              <h3 className="font-serif text-lg font-bold text-brass">Stock & Kitchen Availability</h3>
              <p className="text-[10px] text-cream-text/50 font-sans">Toggling stock instantly updates customer menu items</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {menuItems.map(item => (
                <div key={item.id} className="bg-teak border border-cream-text/10 rounded-sm p-3.5 flex items-center justify-between">
                  <div className="pr-4">
                    <span className="text-xs uppercase tracking-wider text-cream-text/40 block font-mono text-[9px]">{item.category}</span>
                    <h4 className="text-sm font-semibold text-cream-text mt-0.5">{item.name}</h4>
                    <p className="font-mono text-xs text-brass font-bold mt-0.5">₹{item.price}</p>
                  </div>

                  <button
                    onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                    className={`px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase font-bold tracking-wider transition-all border ${
                      item.isAvailable
                        ? "bg-green-950/30 text-green-300 border-green-800/60 hover:bg-red-950/20 hover:text-red-400 hover:border-red-900"
                        : "bg-red-950/30 text-red-300 border-red-800/60 hover:bg-green-950/20 hover:text-green-400 hover:border-green-900"
                    }`}
                  >
                    {item.isAvailable ? "● In Stock" : "× Sold Out"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOMER MESSAGES */}
        {activeTab === "messages" && (
          <div className="space-y-6">
            <h3 className="font-serif text-lg font-bold text-brass border-b border-cream-text/10 pb-2">Inbound Feedbacks</h3>
            
            {messages.length === 0 ? (
              <p className="text-xs text-cream-text/50 py-8 text-center bg-teak/20 border border-dashed border-cream-text/10 rounded-sm">
                No feedback received yet.
              </p>
            ) : (
              <div className="space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className="bg-teak border border-cream-text/10 rounded-sm p-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-brass">{msg.id}</span>
                          <span className="text-[10px] bg-brass/20 text-brass px-2 py-0.5 rounded font-bold uppercase tracking-wider font-mono">
                            {msg.subject}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-cream-text mt-1">From: {msg.name} ({msg.email})</p>
                        {msg.phone && <p className="text-[10px] text-cream-text/50">Phone: {msg.phone}</p>}
                      </div>
                      <span className="text-[10px] text-cream-text/40 font-mono">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-cream-text/80 bg-teak-soft/40 p-3 rounded-sm border border-cream-text/5 leading-relaxed font-sans whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
}

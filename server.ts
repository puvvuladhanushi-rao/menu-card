import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { MenuItem, Order, OrderStatus, Reservation, ReservationStatus, ContactMessage } from "./src/types";
import { INITIAL_MENU_ITEMS } from "./src/data";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory Database
  let menuItems: MenuItem[] = [...INITIAL_MENU_ITEMS];

  let orders: Order[] = [
    {
      id: "ORD-1001",
      customerName: "Aditya Rao",
      type: "dine_in",
      tableNumber: "4",
      items: [
        { id: "irani_chai", name: "Irani Chai", price: 40, quantity: 2 },
        { id: "osmania_biscuit", name: "Osmania Biscuit", price: 15, quantity: 4 }
      ],
      totalAmount: 140,
      status: "preparing",
      specialInstructions: "Make the chai extra sweet please.",
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      id: "ORD-1002",
      customerName: "Zoya Fatima",
      type: "takeaway",
      items: [
        { id: "chicken_biryani", name: "Hyderabadi Chicken Biryani", price: 240, quantity: 1 },
        { id: "double_ka_meetha", name: "Double ka Meetha", price: 90, quantity: 1 }
      ],
      totalAmount: 330,
      status: "received",
      specialInstructions: "Include extra raita and spoons.",
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    }
  ];

  let reservations: Reservation[] = [
    {
      id: "RES-2001",
      name: "Sanjay Kumar",
      email: "sanjay@gmail.com",
      phone: "+91 98480 22338",
      date: new Date().toISOString().split('T')[0],
      time: "19:30",
      guestsCount: 4,
      status: "confirmed",
      notes: "Need a marble table near the window if possible.",
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    },
    {
      id: "RES-2002",
      name: "Mehrunissa",
      email: "mehru@yahoo.co.in",
      phone: "+91 81223 99884",
      date: new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0],
      time: "18:00",
      guestsCount: 2,
      status: "pending",
      notes: "Celebrating our 10th anniversary!",
      createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
    }
  ];

  let messages: ContactMessage[] = [
    {
      id: "MSG-3001",
      name: "Devendra Verma",
      email: "deven@outlook.com",
      phone: "+91 90001 55662",
      subject: "Franchise Inquiry",
      message: "Are you opening any new branches in Secunderabad or Gachibowli? We would love to collaborate on a space.",
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: "MSG-3002",
      name: "Priyanka Sen",
      email: "priya@gmail.com",
      subject: "Exceptional Biryani!",
      message: "Your mutton biryani is the most authentic I have had in years. Saffron levels and meat tenderness are spot-on!",
      createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
    }
  ];

  // Counter to generate next sequential IDs
  let nextOrderNum = 1003;
  let nextResNum = 2003;
  let nextMsgNum = 3003;

  // --- API ENDPOINTS ---

  // 1. Menu APIs
  app.get("/api/menu", (req, res) => {
    res.json(menuItems);
  });

  app.put("/api/menu/:id", (req, res) => {
    const { id } = req.params;
    const { isAvailable, price } = req.body;
    
    const item = menuItems.find(m => m.id === id);
    if (!item) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    if (typeof isAvailable === "boolean") {
      item.isAvailable = isAvailable;
    }
    if (typeof price === "number") {
      item.price = price;
    }

    res.json({ success: true, item });
  });

  // 2. Orders APIs
  app.get("/api/orders", (req, res) => {
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const { customerName, type, tableNumber, items, specialInstructions } = req.body;

    if (!customerName || !type || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Missing required order information" });
    }

    // Validate that order item exists and check availability
    let totalAmount = 0;
    const validatedItems = [];

    for (const orderItem of items) {
      const dbItem = menuItems.find(m => m.id === orderItem.id);
      if (!dbItem) {
        return res.status(400).json({ error: `Item with ID ${orderItem.id} does not exist` });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({ error: `Item "${dbItem.name}" is currently Sold Out` });
      }
      
      const quantity = Math.max(1, parseInt(orderItem.quantity) || 1);
      totalAmount += dbItem.price * quantity;
      
      validatedItems.push({
        id: dbItem.id,
        name: dbItem.name,
        price: dbItem.price,
        quantity
      });
    }

    const newOrder: Order = {
      id: `ORD-${nextOrderNum++}`,
      customerName,
      type,
      tableNumber: type === "dine_in" ? tableNumber : undefined,
      items: validatedItems,
      totalAmount,
      status: "received",
      specialInstructions,
      createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    res.status(201).json(newOrder);
  });

  app.put("/api/orders/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses: OrderStatus[] = ["received", "preparing", "served", "completed", "cancelled"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const order = orders.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = status;
    res.json({ success: true, order });
  });

  // 3. Reservations APIs
  app.get("/api/reservations", (req, res) => {
    res.json(reservations);
  });

  app.post("/api/reservations", (req, res) => {
    const { name, email, phone, date, time, guestsCount, notes } = req.body;

    if (!name || !email || !phone || !date || !time || !guestsCount) {
      return res.status(400).json({ error: "Missing required reservation details" });
    }

    const newRes: Reservation = {
      id: `RES-${nextResNum++}`,
      name,
      email,
      phone,
      date,
      time,
      guestsCount: parseInt(guestsCount) || 2,
      status: "pending",
      notes,
      createdAt: new Date().toISOString()
    };

    reservations.push(newRes);
    res.status(201).json(newRes);
  });

  app.put("/api/reservations/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses: ReservationStatus[] = ["pending", "confirmed", "cancelled"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const resv = reservations.find(r => r.id === id);
    if (!resv) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    resv.status = status;
    res.json({ success: true, reservation: resv });
  });

  // 4. Contact/Feedback Messages APIs
  app.get("/api/messages", (req, res) => {
    res.json(messages);
  });

  app.post("/api/messages", (req, res) => {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: "Missing required message fields" });
    }

    const newMsg: ContactMessage = {
      id: `MSG-${nextMsgNum++}`,
      name,
      email,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString()
    };

    messages.push(newMsg);
    res.status(201).json(newMsg);
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Nizam's Irani Café Backend] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});

"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { useAppSelector } from "@/src/redux/hooks";
import { CatalogItem, CatalogPlaygroundProps } from "@/src/types/product";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Minus,
  Package,
  Plus,
  Plus as PlusIcon,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Zap,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

const DEFAULT_PRODUCTS: CatalogItem[] = [
  {
    id: "item-1",
    name: "Organic Coffee Blend",
    price: 14.99,
    emoji: "☕",
    category: "Beverages",
    description: "Rich, locally-roasted medium blend beans.",
    stock: 45,
  },
  {
    id: "item-2",
    name: "Matcha Ceremony Set",
    price: 24.5,
    emoji: "🍵",
    category: "Tea Sets",
    description: "Authentic ceramic bowl and premium green tea powder.",
    stock: 18,
  },
  {
    id: "item-3",
    name: "Gluten-Free Croissant",
    price: 4.99,
    emoji: "🥐",
    category: "Bakery",
    description: "Flaky, buttery pastries baked fresh every morning.",
    stock: 12,
  },
];

const PRESETS = [
  { name: "Cold Brew Pack", price: 16.5, emoji: "🧊", category: "Beverages", stock: 30 },
  { name: "Artisan Chocolate", price: 8.99, emoji: "🍫", category: "Snacks", stock: 25 },
  { name: "Earl Grey Reserve", price: 12.0, emoji: "🫖", category: "Tea Sets", stock: 40 },
];

export default function CatalogPlayground({
  sandbox,
  primaryColor = "#059669",
}: CatalogPlaygroundProps) {
  // Simulator Catalog Items
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(DEFAULT_PRODUCTS);

  // Cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isViewingCart, setIsViewingCart] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  // Catalog Form Add states
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemEmoji, setNewItemEmoji] = useState("☕");
  const [newItemCategory, setNewItemCategory] = useState("Beverages");

  // Initialize simulator products
  useEffect(() => {
    if (
      sandbox?.products &&
      Array.isArray(sandbox.products) &&
      sandbox.products.length > 0
    ) {
      const items = sandbox.products.map((p: any, idx: number) => ({
        id: `item-${idx}`,
        name: p.name,
        price: Number(p.price) || 0,
        emoji: p.image || "🏷️",
        category: p.category || "General",
        description: `${p.name} - Premium dynamic catalog product.`,
        stock: p.stock || 50,
      }));
      setCatalogItems(items);
    } else {
      setCatalogItems(DEFAULT_PRODUCTS);
    }
  }, [sandbox]);

  // Add new item helper
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;
    const priceNum = parseFloat(newItemPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    const newItem: CatalogItem = {
      id: "item-" + Date.now(),
      name: newItemName.trim(),
      price: priceNum,
      emoji: newItemEmoji,
      category: newItemCategory,
      description: "Freshly added item in WhatsApp store catalog.",
      stock: 35,
    };

    setCatalogItems((prev) => [...prev, newItem]);
    setNewItemName("");
    setNewItemPrice("");
    setNewItemEmoji("☕");
  };

  // Add preset helper
  const addPreset = (preset: typeof PRESETS[0]) => {
    const newItem: CatalogItem = {
      id: "item-" + Date.now(),
      name: preset.name,
      price: preset.price,
      emoji: preset.emoji,
      category: preset.category,
      description: "Quick preset item added to live catalog.",
      stock: preset.stock,
    };
    setCatalogItems((prev) => [...prev, newItem]);
  };

  // Reset to defaults
  const resetToDefaults = () => {
    setCatalogItems(DEFAULT_PRODUCTS);
    setCart({});
    setIsViewingCart(false);
    setOrderComplete(false);
  };

  // Adjust price helper
  const adjustPrice = (id: string, amount: number) => {
    setCatalogItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updatedPrice = parseFloat((item.price + amount).toFixed(2));
          return { ...item, price: updatedPrice > 0.5 ? updatedPrice : 0.5 };
        }
        return item;
      }),
    );
  };

  // Delete product helper
  const deleteProduct = (id: string) => {
    setCatalogItems((prev) => prev.filter((item) => item.id !== id));
    if (cart[id]) {
      const updatedCart = { ...cart };
      delete updatedCart[id];
      setCart(updatedCart);
    }
  };

  // Add to cart helper
  const addToCart = (id: string) => {
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  // Remove/decrement from cart
  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (!updated[id]) return prev;
      if (updated[id] === 1) {
        delete updated[id];
      } else {
        updated[id] -= 1;
      }
      return updated;
    });
  };

  // Total calculation
  const totalCartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = Object.entries(cart)
    .reduce((sum, [id, qty]) => {
      const prod = catalogItems.find((item) => item.id === id);
      return sum + (prod ? prod.price * qty : 0);
    }, 0)
    .toFixed(2);

  // Checkout simulation
  const handleCheckout = () => {
    if (Object.keys(cart).length === 0) return;
    setOrderComplete(true);
    setIsViewingCart(false);
  };

  return (
    <section
      id="catalog-demo"
      className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 relative overflow-hidden select-none"
    >
      {/* Background Glow Texture */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#059669 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-400/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{sandbox.badge || "Live Interactive Sandbox"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {sandbox.title || "Interact with the Catalog & Checkout Sandbox"}
            </h2>
            <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {sandbox.description ||
                "Modify products, adjust pricing, and see updates instantly reflected in the simulated WhatsApp storefront simulator."}
            </p>
          </div>
        </ScrollReveal>

        {/* Sandbox Workspace */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Panel: Catalog Inventory Studio (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-7 shadow-xl shadow-slate-200/50 flex flex-col gap-5 sm:gap-6 text-left relative overflow-hidden">
            {/* Top Studio Bar */}
            <div className="flex items-start sm:items-center justify-between pb-4 sm:pb-5 border-b border-slate-100 gap-2">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0 mt-0.5 sm:mt-0">
                  <Store size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-950 tracking-tight flex items-center gap-2">
                    {sandbox.card_title || "Store Inventory Manager"}
                  </h3>
                  <p className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
                    Modify values dynamically to preview changes inside the phone simulator.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/80">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Sync
                </span>
                <Button
                  variant="unstyled"
                  onClick={resetToDefaults}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer bg-transparent border-none transition-colors"
                  title="Reset demo catalog"
                >
                  <RotateCcw size={16} />
                </Button>
              </div>
            </div>

            {/* Product Cards List */}
            <div className="space-y-2.5 sm:space-y-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
              {catalogItems.length === 0 ? (
                <div className="py-12 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                  <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No products in catalog</p>
                  <p className="text-xs text-slate-400 mt-1">Add items below or reset to defaults</p>
                  <Button
                    onClick={resetToDefaults}
                    className="mt-3 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-lg border border-emerald-200"
                  >
                    Reset Default Products
                  </Button>
                </div>
              ) : (
                catalogItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 sm:p-4 bg-slate-50/70 hover:bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 group"
                  >
                    {/* Item Avatar & Details */}
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 w-full sm:w-auto flex-1">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-white to-slate-100 border border-slate-200/80 shadow-2xs flex items-center justify-center text-xl sm:text-2xl shrink-0 group-hover:scale-105 transition-transform duration-300">
                        {item.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-md border border-emerald-100/90 whitespace-nowrap">
                            {item.category}
                          </span>
                          <span className="text-xs font-medium text-slate-500 whitespace-nowrap flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                            Stock: <span className="font-bold text-slate-700">{item.stock}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stepper Price Adjuster & Delete */}
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                      <span className="text-xs font-bold text-slate-500 sm:hidden">Price:</span>
                      <div className="flex items-center gap-2">
                        {/* Stepper */}
                        <div className="flex items-center bg-white border border-slate-200/90 rounded-xl p-0.5 shadow-2xs">
                          <Button
                            type="button"
                            variant="unstyled"
                            onClick={() => adjustPrice(item.id, -1)}
                            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-600 border-none bg-transparent flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                            title="Decrease Price"
                          >
                            <Minus size={13} strokeWidth={2.5} />
                          </Button>
                          <span className="text-xs sm:text-sm font-black text-slate-900 px-2 font-mono min-w-[62px] text-center">
                            ${item.price.toFixed(2)}
                          </span>
                          <Button
                            type="button"
                            variant="unstyled"
                            onClick={() => adjustPrice(item.id, 1)}
                            className="w-7 h-7 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 border-none bg-transparent flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                            title="Increase Price"
                          >
                            <Plus size={13} strokeWidth={2.5} />
                          </Button>
                        </div>

                        {/* Delete */}
                        <Button
                          type="button"
                          variant="unstyled"
                          onClick={() => deleteProduct(item.id)}
                          className="w-8 h-8 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer border border-transparent hover:border-rose-200 bg-transparent flex items-center justify-center transition-colors"
                          title="Remove Product"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick Presets Bar */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap pt-1">
              <span className="text-xs font-bold text-slate-400">Quick add:</span>
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => addPreset(p)}
                  className="text-xs font-semibold bg-slate-100/90 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/80 transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>{p.emoji}</span>
                  <span>+{p.name}</span>
                </button>
              ))}
            </div>

            {/* Add New Product Form */}
            <form
              onSubmit={handleAddItem}
              className="p-3.5 sm:p-5 bg-gradient-to-br from-emerald-50/40 via-slate-50/60 to-white rounded-2xl border border-emerald-100/90 shadow-2xs flex flex-col gap-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <PlusIcon size={14} className="text-emerald-600" />
                  <span>Add New Product to Catalog</span>
                </p>
                <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  Instant Live Sync
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto] gap-2.5 items-center">
                {/* Emoji selector */}
                <select
                  value={newItemEmoji}
                  onChange={(e) => {
                    setNewItemEmoji(e.target.value);
                    if (e.target.value === "☕" || e.target.value === "🍵") setNewItemCategory("Beverages");
                    else if (e.target.value === "🥐" || e.target.value === "🍪" || e.target.value === "🎂") setNewItemCategory("Bakery");
                    else setNewItemCategory("Specialty");
                  }}
                  className="w-full sm:w-auto bg-white border border-slate-200 text-base sm:text-xl rounded-xl px-2.5 py-2 focus:outline-none focus:border-emerald-500 shadow-2xs cursor-pointer h-10 font-sans"
                >
                  <option value="☕">☕ Coffee</option>
                  <option value="🍵">🍵 Matcha</option>
                  <option value="🥐">🥐 Croissant</option>
                  <option value="🍪">🍪 Cookie</option>
                  <option value="🥪">🥪 Sandwich</option>
                  <option value="🎂">🎂 Cake</option>
                  <option value="🎁">🎁 Gift Box</option>
                  <option value="💐">💐 Bouquet</option>
                  <option value="🏷️">🏷️ Item</option>
                </select>

                {/* Name */}
                <Input
                  type="text"
                  placeholder="Product Name (e.g. Cold Brew Bottle)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-sm font-medium px-3.5 py-2 rounded-xl focus:outline-none focus:border-emerald-500 shadow-2xs font-sans h-10"
                />

                {/* Price */}
                <Input
                  type="number"
                  step="0.01"
                  placeholder="$ Price"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="w-full sm:w-28 bg-white border border-slate-200 text-sm font-bold px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-500 shadow-2xs font-mono h-10"
                />

                {/* Submit button */}
                <Button
                  type="submit"
                  className="w-full sm:w-auto rounded-xl text-white font-bold text-sm px-5 py-2 h-10 shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-95 border-none cursor-pointer flex items-center justify-center gap-1.5"
                  style={{
                    background:
                      "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                  }}
                >
                  <PlusIcon size={15} /> <span>Add Product</span>
                </Button>
              </div>
            </form>
          </div>

          {/* Right Panel: WhatsApp Phone Simulator (5 cols) */}
          <div className="lg:col-span-5 flex justify-center w-full overflow-hidden">
            <div className="w-full max-w-[340px] sm:max-w-[350px] h-[640px] bg-slate-950 rounded-[44px] p-3.5 shadow-2xl shadow-slate-900/30 border-[6px] border-slate-900 relative overflow-hidden flex flex-col mx-auto shrink-0">
              {/* Phone Dynamic Island */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-full z-30 flex items-center justify-end px-3">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
              </div>

              {/* Status Bar */}
              <div className="bg-[#075E54] text-white/80 text-[11px] font-semibold pt-4 pb-1 px-4 -mx-3.5 -mt-3.5 flex justify-between items-center z-20">
                <span>9:41</span>
                <div className="flex items-center gap-1 text-[10px]">
                  <span>5G</span>
                  <span className="w-4 h-2 border border-white/80 rounded-xs flex items-center p-0.5">
                    <span className="w-full h-full bg-white/90 rounded-2xs" />
                  </span>
                </div>
              </div>

              {/* WhatsApp Business Header */}
              <div className="bg-[#075E54] text-white px-3.5 py-2.5 -mx-3.5 flex justify-between items-center shrink-0 relative z-20 shadow-md">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-700/80 border border-emerald-400/40 flex items-center justify-center font-black text-xs text-white shadow-inner">
                    WZ
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <h3 className="text-xs font-black tracking-wide text-white">
                        Wapzio Artisan Store
                      </h3>
                      <CheckCircle2 size={12} className="text-emerald-300 fill-emerald-300 text-slate-950" />
                    </div>
                    <p className="text-[10px] text-emerald-200/90 font-medium">
                      Official Catalog • Online
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="unstyled"
                    onClick={() => {
                      setIsViewingCart(!isViewingCart);
                      setOrderComplete(false);
                    }}
                    className="relative p-2 hover:bg-white/10 rounded-xl cursor-pointer bg-transparent border-none text-white flex items-center justify-center transition-colors"
                  >
                    <ShoppingBag size={17} />
                    {totalCartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-slate-950 font-mono text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-bounce">
                        {totalCartCount}
                      </span>
                    )}
                  </Button>
                </div>
              </div>

              {/* Chat Interior Viewport */}
              <div
                className="flex-1 bg-[#efeae2] -mx-3.5 p-3 overflow-y-auto flex flex-col justify-between text-[11px] text-left custom-scrollbar relative"
                style={{
                  backgroundImage: "radial-gradient(#0000000a 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              >
                <AnimatePresence mode="wait">
                  {/* View 1: Order Completed Receipt */}
                  {orderComplete ? (
                    <motion.div
                      key="order-complete"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-white rounded-2xl p-4 shadow-lg border border-slate-200/80 flex flex-col gap-3 my-auto text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                        <Check size={20} strokeWidth={3} />
                      </div>
                      <div className="text-center">
                        <h4 className="text-sm font-black text-slate-900">Order Placed!</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Order <span className="font-mono font-bold text-slate-700">#WZ-8942</span> confirmed
                        </p>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-2.5 text-[11px] space-y-1.5 border border-slate-100">
                        {Object.entries(cart).map(([id, qty]) => {
                          const prod = catalogItems.find((p) => p.id === id);
                          if (!prod) return null;
                          return (
                            <div key={id} className="flex justify-between text-slate-600">
                              <span>
                                {qty}x {prod.name}
                              </span>
                              <span className="font-mono font-bold text-slate-800">
                                ${(prod.price * qty).toFixed(2)}
                              </span>
                            </div>
                          );
                        })}
                        <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-900">
                          <span>Total Paid:</span>
                          <span className="font-mono text-emerald-700">${cartTotal}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                        <Zap size={12} />
                        <span>Instant payment link sent to WhatsApp chat</span>
                      </div>

                      <Button
                        onClick={() => {
                          setCart({});
                          setOrderComplete(false);
                        }}
                        className="w-full bg-[#075E54] hover:bg-[#054c44] text-white py-2 rounded-xl text-xs font-bold border-none cursor-pointer transition-all"
                      >
                        Shop More Items
                      </Button>
                    </motion.div>
                  ) : isViewingCart ? (
                    /* View 2: In-App Shopping Cart Drawer */
                    <motion.div
                      key="cart-drawer"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="bg-white rounded-2xl p-3.5 shadow-lg border border-slate-200/80 flex flex-col gap-3 my-auto text-left max-h-[460px] overflow-y-auto custom-scrollbar"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="font-black text-slate-900 text-xs flex items-center gap-1.5">
                          <ShoppingBag size={14} className="text-emerald-600" />
                          <span>WhatsApp Cart ({totalCartCount})</span>
                        </span>
                        <Button
                          variant="unstyled"
                          onClick={() => setIsViewingCart(false)}
                          className="text-[11px] font-bold text-emerald-700 hover:underline bg-transparent border-none cursor-pointer p-0"
                        >
                          Back to Catalog
                        </Button>
                      </div>

                      {totalCartCount === 0 ? (
                        <div className="py-8 text-center text-slate-400 font-medium">
                          <p>Your cart is empty.</p>
                          <p className="text-[10px] mt-1 text-slate-400">Tap items below to add!</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {Object.entries(cart).map(([id, qty]) => {
                            const prod = catalogItems.find((p) => p.id === id);
                            if (!prod) return null;
                            return (
                              <div
                                key={id}
                                className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100"
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <span className="text-lg">{prod.emoji}</span>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-bold text-slate-900 text-xs truncate">
                                      {prod.name}
                                    </p>
                                    <p className="text-[10px] font-mono font-bold text-emerald-700">
                                      ${(prod.price * qty).toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-0.5">
                                  <button
                                    onClick={() => removeFromCart(id)}
                                    className="w-5 h-5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-bold flex items-center justify-center cursor-pointer border-none text-xs"
                                  >
                                    -
                                  </button>
                                  <span className="font-mono font-bold text-xs px-1">
                                    {qty}
                                  </span>
                                  <button
                                    onClick={() => addToCart(id)}
                                    className="w-5 h-5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded font-bold flex items-center justify-center cursor-pointer border-none text-xs"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-slate-900 font-black">
                            <span>Subtotal:</span>
                            <span className="font-mono text-sm text-emerald-700">
                              ${cartTotal}
                            </span>
                          </div>

                          <Button
                            onClick={handleCheckout}
                            className="w-full bg-[#075E54] hover:bg-[#054c44] text-white py-2 rounded-xl text-xs font-bold border-none cursor-pointer flex items-center justify-center gap-1.5 shadow-md transition-all"
                          >
                            <CreditCard size={14} />
                            <span>1-Click WhatsApp Checkout</span>
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    /* View 3: Native WhatsApp Interactive Catalog Browse View */
                    <motion.div
                      key="catalog-browse"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-3"
                    >
                      {/* Store Introduction Bubble */}
                      <div className="bg-white rounded-2xl p-3 shadow-xs border border-slate-200/60 max-w-[95%] self-start relative">
                        <p className="text-slate-800 font-medium leading-relaxed">
                          👋 Welcome to <strong className="text-emerald-700 font-bold">Wapzio Artisan Store</strong>! Tap any item below to add to your order.
                        </p>
                        <span className="text-[9px] text-slate-400 font-mono block text-right mt-1">
                          09:41 AM ✓✓
                        </span>
                      </div>

                      {/* Product Feed in WhatsApp */}
                      <div className="space-y-2.5">
                        {catalogItems.map((prod) => {
                          const inCartQty = cart[prod.id] || 0;
                          return (
                            <div
                              key={prod.id}
                              className="bg-white rounded-2xl p-3 shadow-xs border border-slate-200/70 flex flex-col gap-2 hover:border-emerald-300 transition-colors"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-xl shrink-0">
                                    {prod.emoji}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <h4 className="font-bold text-slate-900 text-xs truncate">
                                      {prod.name}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 truncate">
                                      {prod.category} • In stock ({prod.stock})
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono font-black text-xs text-emerald-700 shrink-0">
                                  ${prod.price.toFixed(2)}
                                </span>
                              </div>

                              {/* Cart button / Stepper in simulator */}
                              {inCartQty > 0 ? (
                                <div className="flex items-center justify-between bg-emerald-50 rounded-xl px-2 py-1 border border-emerald-200/80">
                                  <span className="text-[10px] font-bold text-emerald-800">
                                    In Cart ({inCartQty})
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => removeFromCart(prod.id)}
                                      className="w-5 h-5 bg-white rounded text-slate-700 font-bold flex items-center justify-center cursor-pointer border border-slate-200 text-xs"
                                    >
                                      -
                                    </button>
                                    <span className="font-mono font-bold text-xs text-slate-900 px-1">
                                      {inCartQty}
                                    </span>
                                    <button
                                      onClick={() => addToCart(prod.id)}
                                      className="w-5 h-5 bg-emerald-700 text-white rounded font-bold flex items-center justify-center cursor-pointer border-none text-xs"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(prod.id)}
                                  className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] py-1.5 rounded-xl border border-emerald-200/80 cursor-pointer flex items-center justify-center gap-1 transition-colors"
                                >
                                  <Plus size={12} />
                                  <span>Add to Cart</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Floating Bottom Cart Bar */}
                      {totalCartCount > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="sticky bottom-0 bg-[#075E54] text-white p-2.5 rounded-2xl shadow-xl flex items-center justify-between z-10 cursor-pointer hover:bg-[#054c44] transition-colors"
                          onClick={() => setIsViewingCart(true)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-white/20 font-bold text-[11px] flex items-center justify-center">
                              {totalCartCount}
                            </span>
                            <span className="font-bold text-xs">View Cart</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-xs">
                            <span>${cartTotal}</span>
                            <ChevronRight size={14} />
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

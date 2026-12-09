"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  detail: string;
};

type CartItem = {
  product: Product;
  qty: number;
};

type Page = "home" | "detail" | "cart" | "checkout" | "success" | "login";
type AuthMode = "login" | "register";

const products: Product[] = [
  { id: 1, name: "อาหารแมวรสแซลมอน", category: "อาหารเม็ด", price: 159, image: "🐟", detail: "อาหารแมวสูตรปลาแซลมอน" },
  { id: 2, name: "อาหารแมวรสไก่", category: "อาหารเม็ด", price: 129, image: "🍗", detail: "อาหารแมวรสไก่ โปรตีนสูง" },
  { id: 3, name: "อาหารเปียกทูน่า", category: "อาหารเปียก", price: 35, image: "🐠", detail: "อาหารเปียกเนื้อนุ่ม" },
  { id: 4, name: "อาหารเปียกปลาแซลมอน", category: "อาหารเปียก", price: 39, image: "🥫", detail: "อาหารเปียกสำหรับแมว" },
  { id: 5, name: "ขนมแมวเลีย", category: "ขนมแมว", price: 49, image: "🍬", detail: "ขนมสำหรับแมวทุกวัย" },
  { id: 6, name: "ขนมแมวอบกรอบ", category: "ขนมแมว", price: 59, image: "🍪", detail: "ขนมแมวกรุบกรอบ" },
];

const money = (n: number) => n.toLocaleString("th-TH");

export default function Home() {
  const [page, setPage] = useState<Page>("home");
  const [selected, setSelected] = useState<Product>(products[0]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [category, setCategory] = useState("ทั้งหมด");
  const [search, setSearch] = useState("");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("โอนเงินผ่านธนาคาร");
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  // Member login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [currentUser, setCurrentUser] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("meowly-cart");
      if (savedCart) {
        const parsedCart: CartItem[] = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) setCart(parsedCart);
      }
      const savedUser = localStorage.getItem("meowly-username");
      if (savedUser) setCurrentUser(savedUser);
    } catch {
      localStorage.removeItem("meowly-cart");
      localStorage.removeItem("meowly-username");
    } finally {
      setCartLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (cartLoaded) {
      localStorage.setItem("meowly-cart", JSON.stringify(cart));
    }
  }, [cart, cartLoaded]);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const shipping = subtotal >= 300 ? 0 : 30;
  const total = subtotal + shipping;

  const filtered = products.filter((product) =>
    (category === "ทั้งหมด" || product.category === category) &&
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  function openProduct(product: Product) {
    setSelected(product);
    setQty(1);
    setPage("detail");
  }

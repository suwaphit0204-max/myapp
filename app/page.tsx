
"use client";

import { useEffect, useState } from "react";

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

type Page = "home" | "detail" | "cart" | "checkout" | "success";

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
  const [category, setCategory] = useState("ทั้งหมด");
  const [search, setSearch] = useState("");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("โอนเงินผ่านธนาคาร");
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("meowly-cart");
      if (saved) setCart(JSON.parse(saved));
    } catch {
      localStorage.removeItem("meowly-cart");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("meowly-cart", JSON.stringify(cart));
  }, [cart]);

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const shipping = subtotal >= 300 ? 0 : 30;
  const total = subtotal + shipping;

  const filtered = products.filter(p =>
    (category === "ทั้งหมด" || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  function openProduct(p: Product) {
    setSelected(p);
    setQty(1);
    setPage("detail");
  }

  function addProduct(p: Product, amount: number) {
    setCart(old => {
      const found = old.find(i => i.product.id === p.id);
      return found
        ? old.map(i => i.product.id === p.id ? { ...i, qty: i.qty + amount } : i)
        : [...old, { product: p, qty: amount }];
    });
  }

  function changeQty(id: number, amount: number) {
    setCart(old =>
      old.map(i => i.product.id === id ? { ...i, qty: i.qty + amount } : i)
        .filter(i => i.qty > 0)
    );
  }

  function confirmOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!cart.length) return setError("กรุณาเลือกสินค้าก่อน");
    if (!/^0[0-9]{9}$/.test(phone)) return setError("กรุณากรอกเบอร์โทรศัพท์ 10 หลัก");

    setError("");
    setOrderNumber("MW" + Date.now().toString().slice(-8));
    setCart([]);
    setPage("success");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-sky-100 flex justify-center text-gray-700">
      <div className="w-full max-w-[430px] min-h-screen bg-[#fff9fc] relative shadow-xl pb-24">

        {/* HEADER */}
        <header className="sticky top-0 z-20 bg-white h-[65px] px-5 flex items-center justify-between border-b border-pink-100">
          <button onClick={() => setPage("home")} className="flex items-center gap-2">
            <span className="text-3xl">🐱</span>
            <span className="font-black text-2xl bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">Meowly</span>
          </button>
          <button onClick={() => setPage("cart")} className="relative text-2xl">
            🛒
            {totalQty > 0 && <span className="absolute -top-2 -right-3 bg-pink-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">{totalQty}</span>}
          </button>
        </header>

        {/* HOME */}
        {page === "home" && (
          <section className="p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-xs text-purple-400">Hello, Welcome to</p>
                <h2 className="text-2xl font-black text-pink-500">Meowly 🌸</h2>
              </div>
              <span className="text-4xl">😻</span>
            </div>

            {/* FLOWER BANNER */}
            <div className="relative overflow-hidden rounded-[28px] p-5 bg-gradient-to-br from-pink-300 via-purple-300 to-sky-200 shadow-lg">
              <span className="absolute right-3 top-2 text-3xl">🌸</span>
              <span className="absolute right-20 top-3 text-xl">🌷</span>
              <span className="absolute right-5 bottom-3 text-2xl">🌼</span>
              <span className="absolute left-2 bottom-2 text-xl">🌺</span>
              <div className="relative z-10 flex justify-between items-center">
                <div>
                  <span className="bg-white/80 text-pink-500 px-3 py-1 rounded-full text-[10px] font-bold">MEOWLY SHOP</span>
                  <h2 className="text-xl font-black text-white mt-4">ความสุขของเจ้าเหมียว</h2>
                  <p className="text-white text-xs mt-2">อาหารอร่อย ๆ สำหรับแมวที่คุณรัก</p>
                  <button onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })} className="bg-white text-pink-500 rounded-full px-5 py-2 mt-4 text-xs font-bold shadow">
                    SHOP NOW ♡
                  </button>
                </div>
                <div className="text-7xl">😺</div>
              </div>
            </div>

            {/* SEARCH */}
            <div className="mt-5">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 ค้นหาอาหารแมว..." className="w-full p-4 rounded-2xl bg-white border-2 border-pink-100 outline-none text-sm focus:border-purple-300" />
            </div>

            {/* CATEGORY */}
            <div className="mt-6">
              <h3 className="font-black text-gray-800 text-lg mb-3">หมวดหมู่สินค้า 🌷</h3>
              <div className="grid grid-cols-4 gap-2">
                {[
                  ["ทั้งหมด", "🐾", "bg-pink-100"],
                  ["อาหารเม็ด", "🥣", "bg-purple-100"],
                  ["อาหารเปียก", "🥫", "bg-sky-100"],
                  ["ขนมแมว", "🍪", "bg-yellow-100"],
                ].map(([c, emoji, color]) => (
                  <button key={c} onClick={() => setCategory(c)} className={`rounded-2xl py-3 text-center text-[11px] border-2 ${category === c ? "border-pink-400 shadow-md bg-white" : "border-transparent bg-white"}`}>
                    <div className={`${color} rounded-xl mx-1 py-3 text-2xl`}>{emoji}</div>
                    <p className="mt-2 font-bold">{c}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* FLOWERS */}
            <div className="mt-6 rounded-2xl bg-gradient-to-r from-pink-100 via-purple-100 to-yellow-100 p-3 flex justify-around items-center">
              <span className="text-2xl">🌸</span>
              <span className="text-2xl">🌷</span>
              <p className="text-xs font-bold text-pink-500">Lovely flowers for lovely cats</p>
              <span className="text-2xl">🌼</span>
              <span className="text-2xl">🌺</span>
            </div>

            {/* PRODUCTS */}
            <div id="products" className="mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-black text-lg">✨ สินค้าแนะนำ</h3>
                <span className="text-xs text-pink-400">{filtered.length} รายการ</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {filtered.map((p, index) => {
                  const colors = ["bg-pink-100", "bg-purple-100", "bg-sky-100", "bg-yellow-100", "bg-green-100", "bg-orange-100"];
                  return (
                    <div key={p.id} className="bg-white rounded-3xl p-2 shadow-sm border border-pink-100">
                      <button onClick={() => openProduct(p)} className="w-full text-left">
                        <div className={`h-32 rounded-2xl ${colors[index % colors.length]} flex items-center justify-center text-6xl`}>
                          {p.image}
                        </div>
                        <p className="font-bold text-sm mt-3">{p.name}</p>
                        <p className="text-[11px] text-gray-400 mt-1">{p.category}</p>
                        <p className="text-pink-500 font-black text-lg mt-2">฿{money(p.price)}</p>
                      </button>
                      <button onClick={() => addProduct(p, 1)} className="w-full mt-2 py-2.5 rounded-full text-white text-xs font-bold bg-gradient-to-r from-pink-400 to-purple-400 shadow-md active:scale-95">
                        + เพิ่มลงตะกร้า
                      </button>
                    </div>
                  );
                })}
              </div>

              {filtered.length === 0 && <p className="text-center text-gray-400 py-10">ไม่พบสินค้า 🐱</p>}
            </div>

            <div className="mt-6 rounded-2xl p-4 bg-gradient-to-r from-yellow-100 to-pink-100 text-center">
              <p className="font-bold text-pink-600">💗 Thank you for choosing Meowly</p>
              <p className="text-xs text-gray-500 mt-1">เพราะเจ้าเหมียวคือความสุขของเรา</p>
            </div>
          </section>
        )}

        {/* DETAIL */}
        {page === "detail" && (
          <section className="p-4">
            <button onClick={() => setPage("home")} className="text-pink-500 mb-4 text-sm">← กลับหน้าสินค้า</button>
            <div className="h-72 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center text-9xl">{selected.image}</div>
            <span className="inline-block mt-5 text-xs bg-pink-100 text-pink-500 px-3 py-1 rounded-full">{selected.category}</span>
            <h2 className="font-black text-xl mt-3">{selected.name}</h2>
            <p className="text-gray-400 text-sm mt-2">{selected.detail}</p>
            <p className="text-pink-500 text-2xl font-black mt-4">฿{money(selected.price)}</p>
            <div className="flex items-center justify-between mt-7">
              <span className="font-bold">จำนวนสินค้า</span>
              <div className="flex items-center gap-4">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 bg-pink-100 rounded-full">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-9 h-9 bg-pink-100 rounded-full">+</button>
              </div>
            </div>
            <button onClick={() => { addProduct(selected, qty); setPage("cart"); }} className="w-full mt-8 bg-gradient-to-r from-pink-400 to-purple-400 text-white py-4 rounded-full font-bold shadow-lg">
              เพิ่มลงตะกร้า · ฿{money(selected.price * qty)}
            </button>
          </section>
        )}

        {/* CART */}
        {page === "cart" && (
          <section className="p-4">
            <h2 className="text-xl font-black mb-5">🛒 ตะกร้าสินค้า</h2>
            {cart.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-7xl">🛍️</div>
                <p className="mt-4 text-gray-400">ยังไม่มีสินค้าในตะกร้า</p>
                <button onClick={() => setPage("home")} className="mt-5 bg-pink-400 text-white rounded-full px-7 py-3">เลือกซื้อสินค้า</button>
              </div>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.product.id} className="bg-white rounded-2xl p-3 mb-3 flex gap-3 border border-pink-100">
                    <div className="w-20 h-20 rounded-xl bg-pink-50 flex items-center justify-center text-4xl">{item.product.image}</div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{item.product.name}</p>
                      <p className="text-pink-500 font-bold mt-1">฿{money(item.product.price * item.qty)}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <button onClick={() => changeQty(item.product.id, -1)} className="w-7 h-7 rounded-full bg-pink-100">−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => changeQty(item.product.id, 1)} className="w-7 h-7 rounded-full bg-pink-100">+</button>
                        <button onClick={() => setCart(old => old.filter(i => i.product.id !== item.product.id))} className="ml-auto text-xs text-red-400">ลบสินค้า</button>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="bg-white rounded-2xl p-4 mt-5 border border-pink-100">
                  <div className="flex justify-between text-sm"><span>รวมสินค้า</span><span>฿{money(subtotal)}</span></div>
                  <div className="flex justify-between text-sm mt-3"><span>ค่าจัดส่ง</span><span>{shipping === 0 ? "ฟรี" : `฿${shipping}`}</span></div>
                  <p className="text-xs text-pink-400 mt-2">ซื้อครบ 300 บาท จัดส่งฟรี</p>
                  <hr className="my-4 border-pink-100" />
                  <div className="flex justify-between font-black"><span>ยอดรวม</span><span className="text-pink-500">฿{money(total)}</span></div>
                </div>
                <button onClick={() => setPage("checkout")} className="w-full mt-5 bg-gradient-to-r from-pink-400 to-purple-400 text-white py-4 rounded-full font-bold">ดำเนินการสั่งซื้อ →</button>
              </>
            )}
          </section>
        )}

        {/* CHECKOUT */}
        {page === "checkout" && (
          <section className="p-4">
            <button onClick={() => setPage("cart")} className="text-pink-500 text-sm mb-4">← กลับตะกร้า</button>
            <h2 className="text-xl font-black mb-5">📦 ข้อมูลจัดส่ง</h2>
            <form onSubmit={confirmOrder}>
              <div className="bg-white p-4 rounded-2xl border border-pink-100 space-y-4">
                <div>
                  <label className="text-sm font-bold">ชื่อผู้รับสินค้า</label>
                  <input required value={name} onChange={e => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold">เบอร์โทรศัพท์</label>
                  <input required type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="08XXXXXXXX" className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-bold">ที่อยู่จัดส่ง</label>
                  <textarea required value={address} onChange={e => setAddress(e.target.value)} placeholder="บ้านเลขที่ ตำบล อำเภอ จังหวัด รหัสไปรษณีย์" rows={4} className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none text-sm resize-none" />
                </div>
              </div>

              <h3 className="font-bold mt-6 mb-3">💳 วิธีชำระเงิน</h3>
              {["โอนเงินผ่านธนาคาร", "พร้อมเพย์", "เก็บเงินปลายทาง"].map(m => (
                <button type="button" key={m} onClick={() => setPayment(m)} className={`w-full p-4 rounded-xl bg-white border mb-3 flex justify-between text-sm ${payment === m ? "border-pink-400 text-pink-600" : "border-pink-100"}`}>
                  {m}<span>{payment === m ? "🔘" : "⚪"}</span>
                </button>
              ))}

              <div className="bg-white rounded-2xl p-4 mt-4 border border-pink-100">
                <div className="flex justify-between text-sm"><span>ยอดสินค้า</span><span>฿{money(subtotal)}</span></div>
                <div className="flex justify-between text-sm mt-2"><span>ค่าจัดส่ง</span><span>{shipping === 0 ? "ฟรี" : `฿${shipping}`}</span></div>
                <hr className="my-4 border-pink-100" />
                <div className="flex justify-between font-black"><span>ยอดชำระ</span><span className="text-pink-500">฿{money(total)}</span></div>
              </div>
              {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
              <button type="submit" className="w-full mt-5 bg-gradient-to-r from-pink-400 to-purple-400 text-white py-4 rounded-full font-bold">ยืนยันคำสั่งซื้อ · ฿{money(total)}</button>
            </form>
          </section>
        )}

        {/* SUCCESS */}
        {page === "success" && (
          <section className="p-6 text-center pt-20">
            <div className="text-8xl">💗</div>
            <h2 className="text-2xl font-black text-pink-500 mt-6">สั่งซื้อสำเร็จ!</h2>
            <p className="text-gray-400 text-sm mt-3">ขอบคุณที่เลือกซื้อสินค้ากับ Meowly</p>
            <div className="bg-white border border-pink-100 rounded-2xl p-5 mt-8 text-left">
              <p className="text-xs text-gray-400">หมายเลขคำสั่งซื้อ</p>
              <p className="font-bold text-pink-500 mt-1">{orderNumber}</p>
              <hr className="my-4 border-pink-100" />
              <p className="text-sm">ผู้รับ: {name}</p>
              <p className="text-sm mt-2">โทร: {phone}</p>
              <p className="text-sm mt-2">ที่อยู่: {address}</p>
              <p className="text-sm mt-2">วิธีชำระเงิน: {payment}</p>
            </div>
            <button onClick={() => setPage("home")} className="w-full bg-gradient-to-r from-pink-400 to-purple-400 text-white py-4 rounded-full mt-7 font-bold">กลับหน้าหลัก</button>
          </section>
        )}

        {/* NAVIGATION */}
        {page !== "success" && (
          <nav className="fixed bottom-0 z-30 w-full max-w-[430px] h-[72px] bg-white border-t border-pink-100 grid grid-cols-4 items-center">
            {[
              { id: "home" as Page, icon: "⌂", label: "หน้าแรก" },
              { id: "detail" as Page, icon: "🐾", label: "สินค้า" },
              { id: "cart" as Page, icon: "🛒", label: "ตะกร้า" },
              { id: "checkout" as Page, icon: "♡", label: "ชำระเงิน" },
            ].map(item => (
              <button key={item.id} onClick={() => {
                if (item.id === "detail") {
                  setPage("home");
                  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                } else if (item.id === "checkout" && cart.length === 0) {
                  setPage("cart");
                } else {
                  setPage(item.id);
                }
              }} className={`flex flex-col items-center gap-1 text-xs ${page === item.id ? "text-pink-500 font-bold" : "text-gray-400"}`}>
                <span className="text-xl">{item.icon}</span>
                {item.label}
                {item.id === "cart" && totalQty > 0 && <span className="absolute top-2 ml-8 bg-pink-500 text-white text-[9px] rounded-full px-1.5">{totalQty}</span>}
              </button>
            ))}
          </nav>
        )}

      </div>
    </main>
  );
}

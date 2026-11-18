
"use client";

import { useEffect, useState } from "react";

type Page = "home" | "detail" | "cart" | "checkout" | "success";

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

const products: Product[] = [
  { id: 1, name: "อาหารแมวรสแซลมอน", category: "อาหารเม็ด", price: 159, image: "🐟", detail: "อาหารแมวสูตรปลาแซลมอน เหมาะสำหรับแมวทุกวัย" },
  { id: 2, name: "อาหารแมวรสไก่", category: "อาหารเม็ด", price: 129, image: "🍗", detail: "อาหารแมวรสไก่ โปรตีนสูงและอร่อย" },
  { id: 3, name: "อาหารเปียกทูน่า", category: "อาหารเปียก", price: 35, image: "🐠", detail: "อาหารเปียกเนื้อนุ่ม กลิ่นหอม" },
  { id: 4, name: "อาหารเปียกปลาแซลมอน", category: "อาหารเปียก", price: 39, image: "🥫", detail: "อาหารเปียกสำหรับแมวที่ชื่นชอบปลา" },
  { id: 5, name: "ขนมแมวเลีย", category: "ขนมแมว", price: 49, image: "🍬", detail: "ขนมแมวเลียสำหรับเป็นของว่าง" },
  { id: 6, name: "ขนมแมวอบกรอบ", category: "ขนมแมว", price: 59, image: "🍪", detail: "ขนมแมวกรุบกรอบแสนอร่อย" },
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

  // โหลดตะกร้าสินค้าจากเครื่อง
  useEffect(() => {
    try {
      const saved = localStorage.getItem("meowly-cart");
      if (saved) setCart(JSON.parse(saved));
    } catch {
      localStorage.removeItem("meowly-cart");
    }
  }, []);

  // บันทึกตะกร้าสินค้า
  useEffect(() => {
    localStorage.setItem("meowly-cart", JSON.stringify(cart));
  }, [cart]);

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce(
    (s, i) => s + i.product.price * i.qty,
    0
  );
  const shipping = subtotal >= 300 ? 0 : 30;
  const total = subtotal + shipping;

  const filtered = products.filter((p) => {
    const matchCategory =
      category === "ทั้งหมด" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  // เพิ่มสินค้า
  function addToCart() {
    setCart((old) => {
      const found = old.find((i) => i.product.id === selected.id);

      if (found) {
        return old.map((i) =>
          i.product.id === selected.id
            ? { ...i, qty: i.qty + qty }
            : i
        );
      }

      return [...old, { product: selected, qty }];
    });

    setPage("cart");
  }

  // เปลี่ยนจำนวน
  function changeQty(id: number, amount: number) {
    setCart((old) =>
      old
        .map((i) =>
          i.product.id === id
            ? { ...i, qty: i.qty + amount }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  }

  // ลบสินค้า
  function removeItem(id: number) {
    setCart((old) => old.filter((i) => i.product.id !== id));
  }

  // ยืนยันคำสั่งซื้อ
  function confirmOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!cart.length) {
      setError("กรุณาเลือกสินค้าก่อน");
      return;
    }

    if (!/^0[0-9]{9}$/.test(phone)) {
      setError("กรุณากรอกเบอร์โทรศัพท์ 10 หลักให้ถูกต้อง");
      return;
    }

    setError("");
    setOrderNumber("MW" + Date.now().toString().slice(-8));
    setCart([]);
    setPage("success");
  }

  function openProduct(product: Product) {
    setSelected(product);
    setQty(1);
    setPage("detail");
  }

  return (
    <main className="min-h-screen bg-[#f3eff1] flex justify-center text-gray-700">
      <div className="w-full max-w-[430px] min-h-screen bg-[#fff9fc] relative shadow-xl pb-24">

        {/* HEADER */}
        <header className="sticky top-0 z-20 bg-white h-[65px] px-5 flex items-center justify-between border-b border-pink-100">
          <button onClick={() => setPage("home")} className="flex items-center gap-2">
            <span className="text-3xl">🐱</span>
            <span className="font-black text-2xl text-[#dc79a2]">Meowly</span>
          </button>

          <button
            onClick={() => setPage("cart")}
            className="relative text-2xl p-2"
            aria-label="ตะกร้าสินค้า"
          >
            🛒
            {totalQty > 0 && (
              <span className="absolute top-0 right-0 bg-pink-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                {totalQty}
              </span>
            )}
          </button>
        </header>

        {/* HOME */}
        {page === "home" && (
          <section className="p-4">
            <p className="text-sm text-pink-400 font-medium mb-3">
              Welcome to Meowly 🐾
            </p>

            <div className="bg-[#f8d6e5] rounded-3xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#a45176]">ร้านค้าอาหารแมว</p>
                <h2 className="text-xl font-black text-[#914665] mt-2">
                  เติมความสุขให้
                  <br />เจ้าเหมียวของคุณ
                </h2>
                <p className="text-xs text-[#a45176] mt-2">
                  อาหารดี ๆ สำหรับแมวที่คุณรัก
                </p>
                <button
                  onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
                  className="mt-4 bg-white text-pink-500 rounded-full px-5 py-2 text-xs font-bold"
                >
                  เลือกซื้อสินค้า →
                </button>
              </div>
              <span className="text-7xl">😻</span>
            </div>

            {/* SEARCH */}
            <div className="mt-5">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔍 ค้นหาอาหารแมว..."
                className="w-full p-3 rounded-full bg-white border border-pink-100 outline-none text-sm focus:border-pink-400"
              />
            </div>

            {/* CATEGORY */}
            <div className="mt-5">
              <h3 className="font-bold mb-3">หมวดหมู่สินค้า</h3>
              <div className="grid grid-cols-4 gap-2">
                {[
                  ["ทั้งหมด", "🐾"],
                  ["อาหารเม็ด", "🥣"],
                  ["อาหารเปียก", "🥫"],
                  ["ขนมแมว", "🍪"],
                ].map(([c, emoji]) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`rounded-2xl py-3 text-center text-xs border ${
                      category === c
                        ? "bg-pink-100 border-pink-400 text-pink-600"
                        : "bg-white border-pink-100"
                    }`}
                  >
                    <div className="text-2xl mb-1">{emoji}</div>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* PRODUCTS */}
            <div id="products" className="mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">สินค้าแนะนำ</h3>
                <span className="text-xs text-pink-400">
                  {filtered.length} รายการ
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {filtered.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl p-2 border border-pink-100 shadow-sm"
                  >
                    <button
                      onClick={() => openProduct(p)}
                      className="w-full text-left"
                    >
                      <div className="h-32 rounded-xl bg-[#fbe5ee] flex items-center justify-center text-6xl">
                        {p.image}
                      </div>
                      <p className="font-bold text-sm mt-3">{p.name}</p>
                      <p className="text-[11px] text-gray-400 mt-1">
                        {p.category}
                      </p>
                      <p className="text-pink-500 font-bold mt-2">
                        ฿{money(p.price)}
                      </p>
                    </button>

                    <button
                      onClick={() => {
                        setSelected(p);
                        setQty(1);
                        setCart((old) => {
                          const found = old.find((i) => i.product.id === p.id);
                          return found
                            ? old.map((i) =>
                                i.product.id === p.id
                                  ? { ...i, qty: i.qty + 1 }
                                  : i
                              )
                            : [...old, { product: p, qty: 1 }];
                        });
                      }}
                      className="w-full bg-pink-100 text-pink-600 rounded-full py-2 mt-3 text-xs font-bold active:scale-95"
                    >
                      + เพิ่มลงตะกร้า
                    </button>
                  </div>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  ไม่พบสินค้าที่ค้นหา 🐱
                </div>
              )}
            </div>
          </section>
        )}

        {/* DETAIL */}
        {page === "detail" && (
          <section className="p-4">
            <button onClick={() => setPage("home")} className="text-pink-500 mb-4 text-sm">
              ← กลับหน้าสินค้า
            </button>

            <div className="h-72 rounded-3xl bg-[#fbe3ed] flex items-center justify-center text-9xl">
              {selected.image}
            </div>

            <div className="mt-5">
              <span className="text-xs bg-pink-100 text-pink-500 px-3 py-1 rounded-full">
                {selected.category}
              </span>
              <h2 className="font-black text-xl mt-3">{selected.name}</h2>
              <p className="text-gray-400 text-sm mt-2">{selected.detail}</p>
              <p className="text-pink-500 text-2xl font-black mt-4">
                ฿{money(selected.price)}
              </p>

              <hr className="my-5 border-pink-100" />

              <div className="flex items-center justify-between">
                <span className="font-bold">จำนวนสินค้า</span>
                <div className="flex items-center gap-4">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 bg-pink-100 rounded-full text-pink-600">−</button>
                  <span className="font-bold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="w-9 h-9 bg-pink-100 rounded-full text-pink-600">+</button>
                </div>
              </div>

              <button
                onClick={addToCart}
                className="w-full mt-8 bg-[#e889ae] text-white py-4 rounded-full font-bold shadow-md active:scale-95"
              >
                เพิ่มลงตะกร้า · ฿{money(selected.price * qty)}
              </button>
            </div>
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
                <button onClick={() => setPage("home")} className="mt-5 bg-pink-400 text-white rounded-full px-7 py-3">
                  เลือกซื้อสินค้า
                </button>
              </div>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.product.id} className="bg-white rounded-2xl p-3 mb-3 flex gap-3 border border-pink-100">
                    <div className="w-20 h-20 rounded-xl bg-pink-50 flex items-center justify-center text-4xl">
                      {item.product.image}
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-sm">{item.product.name}</p>
                      <p className="text-pink-500 font-bold mt-1">
                        ฿{money(item.product.price * item.qty)}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <button onClick={() => changeQty(item.product.id, -1)} className="w-7 h-7 rounded-full bg-pink-100">−</button>
                        <span className="text-sm">{item.qty}</span>
                        <button onClick={() => changeQty(item.product.id, 1)} className="w-7 h-7 rounded-full bg-pink-100">+</button>
                        <button onClick={() => removeItem(item.product.id)} className="ml-auto text-xs text-red-400">
                          ลบสินค้า
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="bg-white rounded-2xl p-4 mt-5 border border-pink-100">
                  <div className="flex justify-between text-sm">
                    <span>รวมสินค้า</span>
                    <span>฿{money(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-3">
                    <span>ค่าจัดส่ง</span>
                    <span>{shipping === 0 ? "ฟรี" : `฿${shipping}`}</span>
                  </div>
                  <p className="text-xs text-pink-400 mt-2">
                    ซื้อครบ 300 บาท จัดส่งฟรี
                  </p>
                  <hr className="my-4 border-pink-100" />
                  <div className="flex justify-between font-black">
                    <span>ยอดรวมทั้งหมด</span>
                    <span className="text-pink-500">฿{money(total)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setPage("checkout")}
                  className="w-full mt-5 bg-[#e889ae] text-white py-4 rounded-full font-bold active:scale-95"
                >
                  ดำเนินการสั่งซื้อ →
                </button>
              </>
            )}
          </section>
        )}

        {/* CHECKOUT */}
        {page === "checkout" && (
          <section className="p-4">
            <button onClick={() => setPage("cart")} className="text-pink-500 text-sm mb-4">
              ← กลับตะกร้าสินค้า
            </button>

            <h2 className="text-xl font-black mb-5">📦 ข้อมูลจัดส่ง</h2>

            <form onSubmit={confirmOrder}>
              <div className="bg-white p-4 rounded-2xl border border-pink-100 space-y-4">
                <div>
                  <label className="text-sm font-bold">ชื่อผู้รับสินค้า</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="กรอกชื่อ-นามสกุล"
                    className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none focus:border-pink-400 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">เบอร์โทรศัพท์</label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="08XXXXXXXX"
                    className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none focus:border-pink-400 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">ที่อยู่จัดส่ง</label>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                    rows={4}
                    className="w-full border border-pink-100 rounded-xl p-3 mt-2 outline-none focus:border-pink-400 text-sm resize-none"
                  />
                </div>
              </div>

              <h3 className="font-bold mt-6 mb-3">💳 วิธีชำระเงิน</h3>

              {["โอนเงินผ่านธนาคาร", "พร้อมเพย์", "เก็บเงินปลายทาง"].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setPayment(m)}
                  className={`w-full p-4 rounded-xl bg-white border mb-3 flex justify-between text-sm ${
                    payment === m ? "border-pink-400 text-pink-600" : "border-pink-100"
                  }`}
                >
                  {m}
                  <span>{payment === m ? "🔘" : "⚪"}</span>
                </button>
              ))}

              <div className="bg-white rounded-2xl p-4 mt-4 border border-pink-100">
                <div className="flex justify-between text-sm">
                  <span>ยอดสินค้า</span>
                  <span>฿{money(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span>ค่าจัดส่ง</span>
                  <span>{shipping === 0 ? "ฟรี" : `฿${shipping}`}</span>
                </div>
                <hr className="my-4 border-pink-100" />
                <div className="flex justify-between font-black">
                  <span>ยอดชำระ</span>
                  <span className="text-pink-500">฿{money(total)}</span>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm mt-3">{error}</p>
              )}

              <button
                type="submit"
                className="w-full mt-5 bg-[#e889ae] text-white py-4 rounded-full font-bold active:scale-95"
              >
                ยืนยันคำสั่งซื้อ · ฿{money(total)}
              </button>
            </form>
          </section>
        )}

        {/* SUCCESS */}
        {page === "success" && (
          <section className="p-6 text-center pt-20">
            <div className="text-8xl">💗</div>
            <h2 className="text-2xl font-black text-pink-500 mt-6">
              สั่งซื้อสำเร็จ!
            </h2>
            <p className="text-gray-400 text-sm mt-3">
              ขอบคุณที่เลือกซื้อสินค้ากับ Meowly
            </p>

            <div className="bg-white border border-pink-100 rounded-2xl p-5 mt-8 text-left">
              <p className="text-xs text-gray-400">หมายเลขคำสั่งซื้อ</p>
              <p className="font-bold text-pink-500 mt-1">{orderNumber}</p>
              <hr className="my-4 border-pink-100" />
              <p className="text-sm">ผู้รับ: {name}</p>
              <p className="text-sm mt-2">โทร: {phone}</p>
              <p className="text-sm mt-2">ที่อยู่: {address}</p>
              <p className="text-sm mt-2">วิธีชำระเงิน: {payment}</p>
            </div>

            <button
              onClick={() => {
                setPage("home");
                setSearch("");
                setCategory("ทั้งหมด");
              }}
              className="w-full bg-[#e889ae] text-white py-4 rounded-full mt-7 font-bold"
            >
              กลับไปเลือกซื้อสินค้า
            </button>
          </section>
        )}

        {/* BOTTOM NAVIGATION */}
        {page !== "success" && (
          <nav className="fixed bottom-0 z-30 w-full max-w-[430px] h-[72px] bg-white border-t border-pink-100 grid grid-cols-4 items-center">
            {[
              { id: "home" as Page, icon: "⌂", label: "หน้าแรก" },
              { id: "detail" as Page, icon: "🐾", label: "สินค้า" },
              { id: "cart" as Page, icon: "🛒", label: "ตะกร้า" },
              { id: "checkout" as Page, icon: "♡", label: "ชำระเงิน" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === "detail") {
                    setPage("home");
                    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                  } else if (item.id === "checkout" && cart.length === 0) {
                    setPage("cart");
                  } else {
                    setPage(item.id);
                  }
                }}
                className={`flex flex-col items-center gap-1 text-xs ${
                  page === item.id ? "text-pink-500 font-bold" : "text-gray-400"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.label}
                {item.id === "cart" && totalQty > 0 && (
                  <span className="absolute top-2 ml-8 bg-pink-500 text-white text-[9px] rounded-full px-1.5">
                    {totalQty}
                  </span>
                )}
              </button>
            ))}
          </nav>
        )}

      </div>
    </main>
  );
}

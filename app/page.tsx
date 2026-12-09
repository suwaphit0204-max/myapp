"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Noto_Sans_Thai } from "next/font/google";

const font = Noto_Sans_Thai({ subsets: ["thai", "latin"], weight: ["400", "600", "700"] });

/* ---------- types & data ---------- */
type Product = { id: number; name: string; category: string; price: number; image: string; detail: string };
type CartItem = { product: Product; qty: number };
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
const CATS = ["ทั้งหมด", "อาหารเม็ด", "อาหารเปียก", "ขนมแมว"];
const PAYMENTS = ["โอนเงินผ่านธนาคาร", "QR พร้อมเพย์", "เก็บเงินปลายทาง"];
const money = (n: number) => n.toLocaleString("th-TH");
const FREE_SHIP = 300;
const SHIP_FEE = 30;
const TINTS = ["var(--pink)", "var(--mint)", "var(--butter)", "var(--sky)", "var(--peach)"];

/* ---------- page ---------- */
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
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  // login (เรียก API ฝั่งเซิร์ฟเวอร์ ไม่คุยกับ Supabase จากเบราว์เซอร์โดยตรง)
  const [user, setUser] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [afterLogin, setAfterLogin] = useState<Page>("home");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("meowly-cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(
            parsed.filter(
              (i: CartItem) => i?.product && products.some((p) => p.id === i.product.id) && Number(i.qty) > 0
            )
          );
        }
      }
    } catch {
      localStorage.removeItem("meowly-cart");
    } finally {
      setCartLoaded(true);
    }
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.username && setUser(d.username))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cartLoaded) localStorage.setItem("meowly-cart", JSON.stringify(cart));
  }, [cart, cartLoaded]);

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
  const total = subtotal + shipping;

  const filtered = products.filter(
    (p) =>
      (category === "ทั้งหมด" || p.category === category) &&
      p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function openProduct(p: Product) {
    setSelected(p);
    setQty(1);
    setPage("detail");
  }

  function addToCart(p: Product, n: number) {
    setCart((c) => {
      const found = c.find((i) => i.product.id === p.id);
      return found
        ? c.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + n } : i))
        : [...c, { product: p, qty: n }];
    });
  }

  function changeQty(id: number, d: number) {
    setCart((c) =>
      c.map((i) => (i.product.id === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0)
    );
  }

  function goLogin(next: Page, msg = "") {
    setAfterLogin(next);
    setAuthMessage(msg);
    setPage("login");
  }

  function goCheckout() {
    if (!user) return goLogin("checkout", "กรุณาเข้าสู่ระบบก่อนสั่งซื้อ");
    setError("");
    setPage("checkout");
  }

  async function submitAuth(e: FormEvent) {
    e.preventDefault();
    setAuthMessage("");
    setAuthLoading(true);
    try {
      const res = await fetch(`/api/auth/${authMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthMessage(data.error ?? "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง");
      } else {
        setUser(data.username);
        setPassword("");
        setPage(afterLogin);
      }
    } catch {
      setAuthMessage("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง");
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser("");
    setPage("home");
  }

  function placeOrder(e: FormEvent) {
    e.preventDefault();
    const tel = phone.replace(/[\s-]/g, "");
    if (!name.trim()) return setError("กรุณากรอกชื่อผู้รับ");
    if (!/^0\d{8,9}$/.test(tel)) return setError("กรุณากรอกเบอร์โทรให้ถูกต้อง (เช่น 0812345678)");
    if (address.trim().length < 10) return setError("กรุณากรอกที่อยู่จัดส่งให้ครบถ้วน");
    setError("");
    setOrderNumber("MW" + Date.now().toString().slice(-8));
    setCart([]);
    setPage("success");
  }

  /* ---------- shared bits ---------- */
  const header = (title: string, back: Page) => (
    <header className="hd">
      <button className="ic" aria-label="กลับ" onClick={() => setPage(back)}>‹</button>
      <h1>{title}</h1>
      <span className="ic ghost" />
    </header>
  );

  const stepper = (q: number, onChange: (d: number) => void): ReactNode => (
    <div className="qty">
      <button aria-label="ลดจำนวน" onClick={() => onChange(-1)}>−</button>
      <span>{q}</span>
      <button aria-label="เพิ่มจำนวน" onClick={() => onChange(1)}>+</button>
    </div>
  );

  const tabs = (
    <nav className="tabs" aria-label="เมนูหลัก">
      <button className={page === "home" ? "on" : ""} onClick={() => setPage("home")}>หน้าแรก</button>
      <button className={page === "cart" ? "on" : ""} onClick={() => setPage("cart")}>
        ตะกร้า{totalQty > 0 ? ` (${totalQty})` : ""}
      </button>
      <button className={page === "login" ? "on" : ""} onClick={() => (user ? setPage("login") : goLogin("home"))}>
        {user ? "บัญชี" : "เข้าสู่ระบบ"}
      </button>
    </nav>
  );

  const summary = (
    <div className="box sum">
      <div className="row sp"><span>ราคาสินค้า</span><span>฿{money(subtotal)}</span></div>
      <div className="row sp"><span>ค่าจัดส่ง</span><span>{shipping === 0 ? "ฟรี" : `฿${money(shipping)}`}</span></div>
      {subtotal > 0 && subtotal < FREE_SHIP && (
        <span className="sm">ซื้ออีก ฿{money(FREE_SHIP - subtotal)} ส่งฟรี</span>
      )}
      <hr />
      <div className="row sp"><b>ยอดรวม</b><b className="price">฿{money(total)}</b></div>
    </div>
  );

  /* ---------- screens ---------- */
  let body: ReactNode;

  if (page === "home") {
    body = (
      <>
        <header className="hd">
          <div className="brand">🐱 Meowly</div>
          <button className="ic" aria-label="ตะกร้า" onClick={() => setPage("cart")}>
            🛒{totalQty > 0 && <i className="badge">{totalQty}</i>}
          </button>
        </header>
        <div className="scroll">
          <input className="in" style={{ flex: "none" }} placeholder="ค้นหาอาหารแมว" aria-label="ค้นหาสินค้า"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="banner">
            <div>
              <div className="b1">ส่งฟรี</div>
              <div>เมื่อสั่งครบ ฿{FREE_SHIP}</div>
            </div>
            <span style={{ fontSize: 64 }} aria-hidden="true">😺</span>
          </div>
          <div className="chips" role="tablist">
            {CATS.map((c) => (
              <button key={c} role="tab" aria-selected={category === c}
                className={category === c ? "chip on" : "chip"} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <p className="sm" style={{ textAlign: "center", margin: "24px 0" }}>ไม่พบสินค้าที่ค้นหา</p>
          ) : (
            <div className="grid">
              {filtered.map((p) => (
                <article key={p.id} className="card">
                  <button className="img" style={{ background: TINTS[p.id % 5] }} aria-label={`ดู ${p.name}`}
                    onClick={() => openProduct(p)}>{p.image}</button>
                  <b className="nm">{p.name}</b>
                  <span className="sm">{p.category}</span>
                  <div className="row sp">
                    <b>฿{money(p.price)}</b>
                    <button className="add" aria-label={`เพิ่ม ${p.name} ลงตะกร้า`} onClick={() => addToCart(p, 1)}>+</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {tabs}
      </>
    );
  } else if (page === "detail") {
    body = (
      <>
        {header("รายละเอียดสินค้า", "home")}
        <div className="scroll">
          <div className="hero" style={{ background: TINTS[selected.id % 5] }}>{selected.image}</div>
          <div>
            <span className="sm">{selected.category}</span>
            <h2 className="title">{selected.name}</h2>
          </div>
          <b className="price">฿{money(selected.price)}</b>
          <div><b>รายละเอียด</b><p className="sm" style={{ fontSize: 14, margin: "6px 0 0" }}>{selected.detail}</p></div>
        </div>
        <footer className="ft">
          <div className="row sp">
            {stepper(qty, (d) => setQty((q) => Math.max(1, q + d)))}
            <b>รวม ฿{money(selected.price * qty)}</b>
          </div>
          <button className="pri" onClick={() => { addToCart(selected, qty); setPage("cart"); }}>เพิ่มลงตะกร้า</button>
        </footer>
      </>
    );
  } else if (page === "cart") {
    body = (
      <>
        {header(`ตะกร้าสินค้า (${totalQty})`, "home")}
        <div className="scroll">
          {cart.length === 0 ? (
            <div className="center">
              <span style={{ fontSize: 72 }} aria-hidden="true">😿</span>
              <b>ตะกร้ายังว่างอยู่</b>
              <span className="sm">เลือกอาหารให้เจ้าเหมียวได้เลย</span>
              <button className="pri" style={{ width: 200 }} onClick={() => setPage("home")}>เลือกสินค้า</button>
            </div>
          ) : (
            <>
              {cart.map((i) => (
                <div key={i.product.id} className="line">
                  <div className="thumb" style={{ background: TINTS[i.product.id % 5] }}>{i.product.image}</div>
                  <div className="grow">
                    <b className="nm">{i.product.name}</b>
                    <div><b>฿{money(i.product.price * i.qty)}</b></div>
                  </div>
                  {stepper(i.qty, (d) => changeQty(i.product.id, d))}
                </div>
              ))}
              {summary}
            </>
          )}
        </div>
        {cart.length > 0 && (
          <footer className="ft"><button className="pri" onClick={goCheckout}>ไปชำระเงิน · ฿{money(total)}</button></footer>
        )}
      </>
    );
  } else if (page === "checkout") {
    body = (
      <form onSubmit={placeOrder} style={{ display: "contents" }} noValidate>
        {header("ชำระเงิน", "cart")}
        <div className="scroll">
          <section className="field">
            <h3>ที่อยู่จัดส่ง</h3>
            <label htmlFor="n">ชื่อผู้รับ</label>
            <input id="n" className="in" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            <label htmlFor="t">เบอร์โทร</label>
            <input id="t" className="in" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            <label htmlFor="a">ที่อยู่</label>
            <textarea id="a" className="in" style={{ height: 88, padding: 12, resize: "none" }} value={address}
              onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" />
          </section>
          <section>
            <h3>วิธีชำระเงิน</h3>
            <div className="stack">
              {PAYMENTS.map((p) => (
                <button type="button" key={p} className={`box pay ${payment === p ? "sel" : ""}`}
                  aria-pressed={payment === p} onClick={() => setPayment(p)}>
                  <i className={`rad ${payment === p ? "f" : ""}`} />{p}
                </button>
              ))}
            </div>
          </section>
          {summary}
          {error && <div className="err" role="alert">{error}</div>}
        </div>
        <footer className="ft"><button className="pri" type="submit">ยืนยันการสั่งซื้อ · ฿{money(total)}</button></footer>
      </form>
    );
  } else if (page === "success") {
    body = (
      <div className="center" style={{ flex: 1 }}>
        <span style={{ fontSize: 88 }} aria-hidden="true">😻</span>
        <h2 className="title">สั่งซื้อสำเร็จ</h2>
        <p className="sm" style={{ textAlign: "center" }}>
          หมายเลขคำสั่งซื้อ <b style={{ color: "var(--ink)" }}>{orderNumber}</b><br />ขอบคุณที่เลือก Meowly
        </p>
        <button className="pri" style={{ width: 220 }} onClick={() => setPage("home")}>กลับหน้าแรก</button>
      </div>
    );
  } else if (user) {
    body = (
      <>
        {header("บัญชีของฉัน", "home")}
        <div className="scroll">
          <div className="box" style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <div className="thumb">🐱</div>
            <div><b>{user}</b><div className="sm">สมาชิก Meowly</div></div>
          </div>
          <button className="pri out" onClick={logout}>ออกจากระบบ</button>
        </div>
        {tabs}
      </>
    );
  } else {
    const isLogin = authMode === "login";
    body = (
      <>
        {header(isLogin ? "เข้าสู่ระบบ" : "สมัครสมาชิก", afterLogin === "checkout" ? "cart" : "home")}
        <form className="auth" onSubmit={submitAuth}>
          <div className="authhd">
            <span style={{ fontSize: 64 }} aria-hidden="true">🐱</span>
            <div className="brand" style={{ fontSize: 26 }}>Meowly</div>
            <span className="sm">{isLogin ? "ยินดีต้อนรับกลับมา" : "สร้างบัญชีเพื่อสั่งอาหารให้เจ้าเหมียว"}</span>
          </div>
          <div className="field">
            <label htmlFor="u">ชื่อผู้ใช้</label>
            <input id="u" className="in" value={username} onChange={(e) => setUsername(e.target.value)}
              autoComplete="username" autoCapitalize="none" autoCorrect="off" required />
          </div>
          <div className="field">
            <label htmlFor="p">รหัสผ่าน</label>
            <div className="row">
              <input id="p" className="in" type={showPw ? "text" : "password"} value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"} required />
              <button type="button" className="mini dark" onClick={() => setShowPw((v) => !v)}>{showPw ? "ซ่อน" : "แสดง"}</button>
            </div>
            {!isLogin && <span className="sm">อย่างน้อย 8 ตัวอักษร</span>}
          </div>
          {authMessage && <div className="err" role="alert">{authMessage}</div>}
          <button className="pri" type="submit" disabled={authLoading}>
            {authLoading ? "กำลังดำเนินการ..." : isLogin ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </button>
          <button type="button" className="link" onClick={() => { setAuthMode(isLogin ? "register" : "login"); setAuthMessage(""); }}>
            {isLogin ? "ยังไม่มีบัญชี? สมัครสมาชิก" : "มีบัญชีแล้ว? เข้าสู่ระบบ"}
          </button>
        </form>
        {tabs}
      </>
    );
  }

  return (
    <main className={`stage ${font.className}`}>
      <style>{css}</style>
      <div className="phone">{body}</div>
    </main>
  );
}

/* ---------- styles ---------- */
const css = `
:root{--bg:#fff7f9;--pink:#ffe3ec;--pink2:#ffc2d4;--acc:#e84a74;--accd:#b8305a;--mint:#d9f3e6;--butter:#fff0c2;--sky:#dcecff;--peach:#ffe0cc;--ink:#4a2a35;--mute:#8d6a76;--line:#f1d3dd}
*{box-sizing:border-box}
body{margin:0;background:#f3e9ed}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--accd);outline-offset:2px}
.stage{min-height:100dvh;display:flex;justify-content:center;align-items:center}
.phone{width:100%;max-width:390px;height:100dvh;max-height:882px;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overflow:hidden;font-size:14px;line-height:1.45}
@media(min-width:430px){.phone{border-radius:28px;box-shadow:0 12px 40px rgba(74,42,53,.18);margin:16px 0}}
.hd{display:flex;align-items:center;justify-content:space-between;padding:18px 16px 10px;gap:8px}
.hd h1{margin:0;font-size:17px;font-weight:700}
.brand{display:flex;align-items:center;gap:6px;font-size:20px;font-weight:700;color:var(--accd)}
.ic{position:relative;width:44px;height:44px;border-radius:14px;border:0;background:var(--pink);display:grid;place-items:center;font-size:20px}
.ic.ghost{background:transparent;cursor:default}
.badge{position:absolute;top:2px;right:2px;min-width:18px;height:18px;border-radius:9px;background:var(--accd);color:#fff;font-size:11px;font-style:normal;display:grid;place-items:center;padding:0 4px}
.scroll{flex:1;overflow-y:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:center;gap:10px}.sp{justify-content:space-between}.grow{flex:1;min-width:0}
.sm{font-size:12px;color:var(--mute)}
h2{margin:0;font-size:16px}h3{margin:0 0 4px;font-size:15px}
.banner{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,var(--pink),var(--peach));border-radius:20px;padding:16px 20px}
.b1{font-size:26px;font-weight:700;color:var(--accd)}
.mini{height:36px;padding:0 16px;border-radius:18px;border:0;background:var(--acc);color:#fff;font-weight:600}
.mini.dark{height:48px;border-radius:12px;background:var(--ink)}
.chips{display:flex;gap:8px;overflow-x:auto;flex:none}
.chip{height:38px;padding:0 16px;border-radius:19px;border:1px solid var(--pink2);background:#fff;white-space:nowrap}
.chip.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:4px}
.img{height:104px;border:0;border-radius:12px;display:grid;place-items:center;font-size:52px}
.nm{font-size:14px}
.add{width:44px;height:44px;border-radius:14px;border:0;background:var(--acc);color:#fff;font-size:22px;line-height:1}
.tabs{display:flex;height:68px;background:#fff;border-top:1px solid var(--line);flex:none}
.tabs button{flex:1;border:0;background:transparent;color:var(--mute);font-size:12px}
.tabs button.on{color:var(--accd);font-weight:700}
.hero{height:250px;flex:none;border-radius:22px;display:grid;place-items:center;font-size:110px}
.title{margin:0;font-size:20px;font-weight:700}
.price{font-size:20px;font-weight:700;color:var(--accd)}
.ft{padding:12px 16px 18px;background:#fff;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px;flex:none}
.pri{height:52px;border:0;border-radius:16px;background:var(--acc);color:#fff;font-size:16px;font-weight:700;width:100%}
.pri:disabled{opacity:.6;cursor:default}
.pri.out{background:#fff;color:var(--accd);border:1.5px solid var(--acc)}
.qty{display:flex;align-items:center;border:1px solid var(--pink2);border-radius:12px;background:#fff}
.qty button{width:40px;height:40px;border:0;background:transparent;font-size:18px}
.qty span{min-width:26px;text-align:center;font-weight:600}
.line{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px}
.thumb{width:64px;height:64px;flex:none;border-radius:12px;background:var(--pink);display:grid;place-items:center;font-size:32px}
.in{width:100%;height:48px;border:1px solid var(--pink2);border-radius:12px;padding:0 14px;background:#fff;font:inherit;color:var(--ink);min-width:0}
.box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;text-align:left}
.sum hr{border:0;border-top:1px solid var(--line);margin:2px 0;width:100%}
.stack{display:flex;flex-direction:column;gap:8px}
.pay{flex-direction:row;align-items:center;gap:12px;min-height:48px;width:100%}
.pay.sel{border-color:var(--acc);background:var(--pink)}
.rad{width:20px;height:20px;border-radius:50%;border:2px solid var(--mute);flex:none}
.rad.f{border-color:var(--accd);background:radial-gradient(var(--accd) 45%,transparent 50%)}
.field{display:flex;flex-direction:column;gap:6px}.field label{font-weight:600}
.auth{flex:1;overflow-y:auto;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:12px 24px 24px}
.authhd{display:flex;flex-direction:column;align-items:center;gap:4px;margin-bottom:8px}
.err{background:#fdecea;color:#9c1c14;border-radius:10px;padding:10px 12px}
.link{background:none;border:0;min-height:44px;color:var(--accd);font-weight:600}
.center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px}
`;

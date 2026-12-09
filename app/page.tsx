"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Noto_Sans_Thai } from "next/font/google";

const font = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "600", "700"],
});

/* ---------- data ---------- */
type Size = { label: string; price: number };
type Product = {
  id: number;
  name: string;
  brand: string;
  cat: "อาหารเม็ด" | "อาหารเปียก" | "ขนม";
  rating: number;
  reviews: number;
  desc: string;
  sizes: Size[];
};

const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "อาหารแมวสูตรปลา",
    brand: "Meowly",
    cat: "อาหารเม็ด",
    rating: 4.8,
    reviews: 126,
    desc: "อาหารเม็ดสูตรปลาทะเล โปรตีนสูง เหมาะสำหรับแมวโตทุกสายพันธุ์ ช่วยบำรุงขนและระบบย่อยอาหาร",
    sizes: [
      { label: "400 ก.", price: 99 },
      { label: "1.5 กก.", price: 189 },
      { label: "7 กก.", price: 690 },
    ],
  },
  {
    id: 2,
    name: "อาหารลูกแมวสูตรนม",
    brand: "Meowly",
    cat: "อาหารเม็ด",
    rating: 4.7,
    reviews: 88,
    desc: "สูตรอ่อนโยนสำหรับลูกแมวอายุ 2–12 เดือน เม็ดเล็กเคี้ยวง่าย เสริมแคลเซียมและทอรีน",
    sizes: [
      { label: "400 ก.", price: 119 },
      { label: "1.2 กก.", price: 159 },
    ],
  },
  {
    id: 3,
    name: "อาหารเปียกทูน่า",
    brand: "Meowly",
    cat: "อาหารเปียก",
    rating: 4.6,
    reviews: 203,
    desc: "ทูน่าชิ้นนุ่มในน้ำเกรวี่ เพิ่มความชุ่มชื้น เหมาะกับแมวที่ดื่มน้ำน้อย",
    sizes: [
      { label: "85 ก.", price: 25 },
      { label: "แพ็ก 12", price: 280 },
    ],
  },
  {
    id: 4,
    name: "ขนมแมวเลียรสแซลมอน",
    brand: "Meowly",
    cat: "ขนม",
    rating: 4.9,
    reviews: 341,
    desc: "ขนมแมวเลียรสแซลมอน ใช้เป็นรางวัลหรือผสมอาหารให้กินง่ายขึ้น",
    sizes: [
      { label: "60 ก.", price: 59 },
      { label: "แพ็ก 4", price: 199 },
    ],
  },
];

const CATS = ["ทั้งหมด", "อาหารเม็ด", "อาหารเปียก", "ขนม"] as const;
const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;
const FREE_SHIP = 499;
const SHIP_FEE = 40;

type CartLine = { pid: number; size: number; qty: number };
type Screen = "home" | "detail" | "cart" | "checkout" | "done" | "profile";

/* ---------- small pieces ---------- */
const TINT = ["var(--pink)", "var(--mint)", "var(--butter)", "var(--sky)", "var(--peach)"];
const FUR = ["#f6b26b", "#d9d9de", "#fffaf3", "#b98b6b", "#3d3a45"];

function Paw({ size = 40, k = 0 }: { size?: number; k?: number }) {
  const f = FUR[k % 5];
  const e = k % 5 === 4 ? "#fff" : "#4a2a35";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#4a2a35" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M10 28 L12 6 L26 16Z" fill={f} />
        <path d="M54 28 L52 6 L38 16Z" fill={f} />
        <ellipse cx="32" cy="36" rx="23" ry="20" fill={f} />
        <path d="M14 14 L15 21 L21 17Z" fill="#ffb3c6" stroke="none" />
        <path d="M50 14 L49 21 L43 17Z" fill="#ffb3c6" stroke="none" />
        <circle cx="23" cy="34" r="3" fill={e} stroke="none" />
        <circle cx="41" cy="34" r="3" fill={e} stroke="none" />
        <path d="M29 41 L35 41 L32 45Z" fill="#ff7fa0" />
        <path d="M32 45 Q28 50 24 47 M32 45 Q36 50 40 47" fill="none" />
        <path d="M8 40 L18 41 M8 46 L18 44 M56 40 L46 41 M56 46 L46 44" fill="none" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

function Back({ onClick }: { onClick: () => void }) {
  return (
    <button className="ic" aria-label="กลับ" onClick={onClick}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}

function Qty({ qty, onChange }: { qty: number; onChange: (n: number) => void }) {
  return (
    <div className="qty">
      <button aria-label="ลดจำนวน" onClick={() => onChange(qty - 1)}>−</button>
      <span>{qty}</span>
      <button aria-label="เพิ่มจำนวน" onClick={() => onChange(qty + 1)}>+</button>
    </div>
  );
}

/* ---------- page ---------- */
export default function Page() {
  const [screen, setScreen] = useState<Screen>("home");
  const [cat, setCat] = useState<(typeof CATS)[number]>("ทั้งหมด");
  const [pid, setPid] = useState(1);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([
    { pid: 1, size: 1, qty: 1 },
    { pid: 3, size: 0, qty: 2 },
  ]);
  const [pay, setPay] = useState<"qr" | "card" | "cod">("qr");
  const [when, setWhen] = useState<"today" | "tomorrow">("today");
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  // undefined = กำลังตรวจสอบ, null = ยังไม่ล็อกอิน
  const [user, setUser] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.username ?? null))
      .catch(() => setUser(null));
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setCart([]);
    setScreen("home");
  };

  const product = PRODUCTS.find((p) => p.id === pid)!;
  const list = PRODUCTS.filter((p) => cat === "ทั้งหมด" || p.cat === cat);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const subtotal = useMemo(
    () =>
      cart.reduce((s, l) => {
        const p = PRODUCTS.find((x) => x.id === l.pid)!;
        return s + p.sizes[l.size].price * l.qty;
      }, 0),
    [cart]
  );
  const ship = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
  const total = Math.max(0, subtotal + ship - discount);

  const open = (id: number) => {
    setPid(id);
    setSizeIdx(Math.min(1, PRODUCTS.find((p) => p.id === id)!.sizes.length - 1));
    setQty(1);
    setScreen("detail");
  };

  const addToCart = (id: number, size: number, n: number) =>
    setCart((c) => {
      const i = c.findIndex((l) => l.pid === id && l.size === size);
      if (i === -1) return [...c, { pid: id, size, qty: n }];
      return c.map((l, k) => (k === i ? { ...l, qty: l.qty + n } : l));
    });

  const setLineQty = (i: number, n: number) =>
    setCart((c) => (n <= 0 ? c.filter((_, k) => k !== i) : c.map((l, k) => (k === i ? { ...l, qty: n } : l))));

  const applyCode = () => setDiscount(code.trim().toUpperCase() === "MEOW10" ? 10 : 0);

  if (user === undefined)
    return (
      <main className={`stage ${font.className}`}>
        <style>{css}</style>
        <div className="phone"><div className="empty"><Paw size={72} /></div></div>
      </main>
    );
  if (user === null)
    return (
      <main className={`stage ${font.className}`}>
        <style>{css}</style>
        <div className="phone"><AuthScreen onDone={(u) => { setUser(u); setScreen("home"); }} /></div>
      </main>
    );

  const Tabs = () => (
    <nav className="tabs" aria-label="เมนูหลัก">
      <button className={screen === "home" ? "on" : ""} onClick={() => setScreen("home")}>หน้าแรก</button>
      <button onClick={() => { setCat("ทั้งหมด"); setScreen("home"); }}>หมวดหมู่</button>
      <button onClick={() => setScreen("cart")}>ตะกร้า{count > 0 ? ` (${count})` : ""}</button>
      <button className={screen === "profile" ? "on" : ""} onClick={() => setScreen("profile")}>โปรไฟล์</button>
    </nav>
  );

  return (
    <main className={`stage ${font.className}`}>
      <style>{css}</style>
      <div className="phone">
        {/* ---------- HOME ---------- */}
        {screen === "home" && (
          <>
            <header className="hd">
              <div className="brand"><Paw size={32} /> Meowly</div>
              <button className="ic" aria-label="ตะกร้า" onClick={() => setScreen("cart")}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 4h2l2.4 11h10.2L20 8H6.2" /><circle cx="9" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" />
                </svg>
                {count > 0 && <i className="badge">{count}</i>}
              </button>
            </header>
            <div className="scroll">
              <div className="banner">
                <div>
                  <div className="b1">ส่งฟรี</div>
                  <div className="b2">เมื่อสั่งครบ {baht(FREE_SHIP)}</div>
                  <button className="mini" onClick={() => open(1)}>ซื้อเลย</button>
                </div>
                <Paw size={100} />
              </div>
              <div className="chips" role="tablist">
                {CATS.map((c) => (
                  <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? "chip on" : "chip"} onClick={() => setCat(c)}>{c}</button>
                ))}
              </div>
              <div className="row sp"><h2>สินค้าขายดี</h2><span className="sm">{list.length} รายการ</span></div>
              <div className="grid">
                {list.map((p) => (
                  <article key={p.id} className="card">
                    <button className="img" style={{ background: TINT[p.id % 5] }} aria-label={`ดู ${p.name}`} onClick={() => open(p.id)}><Paw size={70} k={p.id} /></button>
                    <b className="nm">{p.name}</b>
                    <span className="sm">{p.sizes[0].label} · {p.cat}</span>
                    <div className="row sp">
                      <b>{baht(p.sizes[0].price)}</b>
                      <button className="add" aria-label={`เพิ่ม ${p.name} ลงตะกร้า`} onClick={() => addToCart(p.id, 0, 1)}>+</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <Tabs />
          </>
        )}

        {/* ---------- DETAIL ---------- */}
        {screen === "detail" && (
          <>
            <header className="hd">
              <Back onClick={() => setScreen("home")} />
              <h1>รายละเอียดสินค้า</h1>
              <span className="ic ghost" />
            </header>
            <div className="scroll">
              <div className="hero" style={{ background: TINT[product.id % 5] }}><Paw size={160} k={product.id} /></div>
              <div className="info">
                <span className="sm">{product.brand}</span>
                <h2 className="title">{product.name}</h2>
                <span className="sm">★ {product.rating} · รีวิว {product.reviews} รายการ</span>
              </div>
              <div className="row sp">
                <b className="price">{baht(product.sizes[sizeIdx].price)}</b>
                <span className="sm">ส่งฟรีเมื่อครบ {baht(FREE_SHIP)}</span>
              </div>
              <div>
                <div className="sm lbl">ขนาด</div>
                <div className="chips">
                  {product.sizes.map((s, i) => (
                    <button key={s.label} className={i === sizeIdx ? "chip on" : "chip"} onClick={() => setSizeIdx(i)}>{s.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <b>รายละเอียด</b>
                <p className="desc">{product.desc}</p>
              </div>
            </div>
            <footer className="ft">
              <div className="row sp">
                <Qty qty={qty} onChange={(n) => setQty(Math.max(1, n))} />
                <b>รวม {baht(product.sizes[sizeIdx].price * qty)}</b>
              </div>
              <button className="pri" onClick={() => { addToCart(product.id, sizeIdx, qty); setScreen("cart"); }}>เพิ่มลงตะกร้า</button>
            </footer>
          </>
        )}

        {/* ---------- CART ---------- */}
        {screen === "cart" && (
          <>
            <header className="hd">
              <Back onClick={() => setScreen("home")} />
              <h1>ตะกร้าสินค้า ({count})</h1>
              <span className="ic ghost" />
            </header>
            <div className="scroll">
              {cart.length === 0 ? (
                <div className="empty">
                  <Paw size={96} k={2} />
                  <b>ตะกร้ายังว่างอยู่</b>
                  <span className="sm">เลือกอาหารให้เจ้าเหมียวได้เลย</span>
                  <button className="pri" style={{ width: 200 }} onClick={() => setScreen("home")}>เลือกสินค้า</button>
                </div>
              ) : (
                <>
                  {cart.map((l, i) => {
                    const p = PRODUCTS.find((x) => x.id === l.pid)!;
                    return (
                      <div key={`${l.pid}-${l.size}`} className="line">
                        <div className="thumb" style={{ background: TINT[l.pid % 5] }}><Paw size={50} k={l.pid} /></div>
                        <div className="grow">
                          <b className="nm">{p.name}</b>
                          <div className="sm">{p.sizes[l.size].label}</div>
                          <b>{baht(p.sizes[l.size].price * l.qty)}</b>
                        </div>
                        <Qty qty={l.qty} onChange={(n) => setLineQty(i, n)} />
                      </div>
                    );
                  })}
                  <div className="row">
                    <input className="in" placeholder="โค้ดส่วนลด (ลอง MEOW10)" value={code} onChange={(e) => setCode(e.target.value)} aria-label="โค้ดส่วนลด" />
                    <button className="mini dark" onClick={applyCode}>ใช้โค้ด</button>
                  </div>
                  <Summary subtotal={subtotal} ship={ship} discount={discount} total={total} />
                </>
              )}
            </div>
            {cart.length > 0 && (
              <footer className="ft"><button className="pri" onClick={() => setScreen("checkout")}>ไปชำระเงิน · {baht(total)}</button></footer>
            )}
          </>
        )}

        {/* ---------- CHECKOUT ---------- */}
        {screen === "checkout" && (
          <>
            <header className="hd">
              <Back onClick={() => setScreen("cart")} />
              <h1>ชำระเงิน</h1>
              <span className="ic ghost" />
            </header>
            <div className="scroll">
              <section>
                <h3>ที่อยู่จัดส่ง</h3>
                <div className="box">
                  <div className="row sp"><b>ชื่อผู้รับ · 08X-XXX-XXXX</b><span className="sm">แก้ไข</span></div>
                  <span className="sm">บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์</span>
                </div>
              </section>
              <section>
                <h3>เวลาจัดส่ง</h3>
                <div className="chips">
                  <button className={when === "today" ? "chip on" : "chip"} onClick={() => setWhen("today")}>วันนี้</button>
                  <button className={when === "tomorrow" ? "chip on" : "chip"} onClick={() => setWhen("tomorrow")}>พรุ่งนี้</button>
                </div>
              </section>
              <section>
                <h3>วิธีชำระเงิน</h3>
                <div className="stack">
                  {([["qr", "QR พร้อมเพย์"], ["card", "บัตรเครดิต/เดบิต"], ["cod", "เก็บเงินปลายทาง"]] as const).map(([k, label]) => (
                    <button key={k} className={`box pay ${pay === k ? "sel" : ""}`} onClick={() => setPay(k)} aria-pressed={pay === k}>
                      <i className={`rad ${pay === k ? "f" : ""}`} />{label}
                    </button>
                  ))}
                </div>
              </section>
              <Summary subtotal={subtotal} ship={ship} discount={discount} total={total} />
            </div>
            <footer className="ft"><button className="pri" onClick={() => { setCart([]); setScreen("done"); }}>ยืนยันการสั่งซื้อ</button></footer>
          </>
        )}

        {/* ---------- PROFILE ---------- */}
        {screen === "profile" && (
          <>
            <header className="hd">
              <Back onClick={() => setScreen("home")} />
              <h1>โปรไฟล์</h1>
              <span className="ic ghost" />
            </header>
            <div className="scroll">
              <div className="box" style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <div className="thumb"><Paw size={50} k={user.length} /></div>
                <div>
                  <b>{user}</b>
                  <div className="sm">สมาชิก Meowly</div>
                </div>
              </div>
              <button className="pri out" onClick={logout}>ออกจากระบบ</button>
            </div>
            <Tabs />
          </>
        )}

        {/* ---------- DONE ---------- */}
        {screen === "done" && (
          <div className="done">
            <div className="row" style={{ alignItems: "flex-end" }}>
              <Paw size={70} k={1} /><Paw size={110} k={0} /><Paw size={70} k={3} />
            </div>
            <h2 className="title">สั่งซื้อสำเร็จ</h2>
            <p className="sm" style={{ textAlign: "center" }}>
              เราจะจัดส่ง{when === "today" ? "วันนี้" : "พรุ่งนี้"}<br />ขอบคุณที่เลือก Meowly
            </p>
            <button className="pri" style={{ width: 220 }} onClick={() => setScreen("home")}>กลับหน้าแรก</button>
          </div>
        )}
      </div>
    </main>
  );
}

function AuthScreen({ onDone }: { onDone: (u: string) => void }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error ?? "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง");
      else onDone(data.username);
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <div className="authhd">
        <div className="row" style={{ alignItems: "flex-end" }}>
          <Paw size={60} k={1} /><Paw size={84} k={0} /><Paw size={60} k={3} />
        </div>
        <div className="brand" style={{ fontSize: 26 }}>Meowly</div>
        <h1 className="title">เข้าสู่ระบบ</h1>
        <span className="sm">ใส่ชื่อผู้ใช้เพื่อเริ่มสั่งอาหารให้เจ้าเหมียว</span>
      </div>
      <div className="field">
        <label htmlFor="u">ชื่อผู้ใช้</label>
        <input id="u" className="in" value={username} onChange={(e) => setUsername(e.target.value)}
          autoComplete="username" autoCapitalize="none" autoCorrect="off" required />
        <span className="sm">ชื่อใหม่ระบบจะสร้างบัญชีให้อัตโนมัติ ไม่ต้องใช้รหัสผ่าน (ใช้ a-z, 0-9, _ อย่างน้อย 3 ตัว)</span>
      </div>
      {error && <div className="err" role="alert">{error}</div>}
      <button className="pri" type="submit" disabled={busy}>
        {busy ? "กำลังดำเนินการ..." : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}

function Summary({ subtotal, ship, discount, total }: { subtotal: number; ship: number; discount: number; total: number }) {
  return (
    <div className="box sum">
      <div className="row sp"><span>ราคาสินค้า</span><span>{baht(subtotal)}</span></div>
      <div className="row sp"><span>ค่าจัดส่ง</span><span>{ship === 0 ? "ฟรี" : baht(ship)}</span></div>
      {discount > 0 && <div className="row sp"><span>ส่วนลด</span><span>−{baht(discount)}</span></div>}
      <hr />
      <div className="row sp"><b>ยอดรวม</b><b className="price">{baht(total)}</b></div>
    </div>
  );
}

/* ---------- styles ---------- */
const css = `
:root{--bg:#fff7f9;--pink:#ffe3ec;--pink2:#ffc2d4;--acc:#e84a74;--accd:#b8305a;--mint:#d9f3e6;--butter:#fff0c2;--sky:#dcecff;--peach:#ffe0cc;--ink:#4a2a35;--mute:#8d6a76;--line:#f1d3dd}
*{box-sizing:border-box}
body{margin:0;background:#f3e9ed}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible,input:focus-visible{outline:3px solid var(--accd);outline-offset:2px}
.stage{min-height:100dvh;display:flex;justify-content:center;align-items:center;padding:0}
.phone{width:100%;max-width:390px;height:100dvh;max-height:882px;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overflow:hidden;position:relative;font-size:14px;line-height:1.45}
@media(min-width:430px){.phone{border-radius:28px;box-shadow:0 12px 40px rgba(74,42,53,.18);margin:16px 0}}
.hd{display:flex;align-items:center;justify-content:space-between;padding:18px 16px 10px;gap:8px}
.hd h1{margin:0;font-size:17px;font-weight:700}
.brand{display:flex;align-items:center;gap:6px;font-size:20px;font-weight:700;color:var(--accd)}
.ic{position:relative;width:44px;height:44px;border-radius:14px;border:0;background:var(--pink);color:var(--ink);display:grid;place-items:center}
.ic.ghost{background:transparent}
.badge{position:absolute;top:2px;right:2px;min-width:18px;height:18px;border-radius:9px;background:var(--accd);color:#fff;font-size:11px;font-style:normal;display:grid;place-items:center;padding:0 4px}
.scroll{flex:1;overflow-y:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:center;gap:10px}.sp{justify-content:space-between}.grow{flex:1;min-width:0}
.sm{font-size:12px;color:var(--mute)}
h2{margin:0;font-size:16px}h3{margin:0 0 8px;font-size:15px}
.banner{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,var(--pink),var(--peach));border-radius:20px;padding:18px 20px}
.b1{font-size:26px;font-weight:700;color:var(--accd)}.b2{margin-bottom:10px}
.mini{height:36px;padding:0 16px;border-radius:18px;border:0;background:var(--acc);color:#fff;font-weight:600}
.mini.dark{height:48px;border-radius:12px;background:var(--ink)}
.chips{display:flex;gap:8px;overflow-x:auto}
.chip{height:38px;padding:0 16px;border-radius:19px;border:1px solid var(--pink2);background:#fff;white-space:nowrap}
.chip.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:4px}
.img{height:104px;border:0;border-radius:12px;background:var(--pink);display:grid;place-items:center}
.nm{font-size:14px}
.add{width:44px;height:44px;border-radius:14px;border:0;background:var(--acc);color:#fff;font-size:22px;line-height:1}
.tabs{display:flex;height:68px;background:#fff;border-top:1px solid var(--line)}
.tabs button{flex:1;border:0;background:transparent;color:var(--mute);font-size:12px}
.tabs button.on{color:var(--accd);font-weight:700}
.hero{height:250px;flex:none;border-radius:22px;background:var(--pink);display:grid;place-items:center}
.info{display:flex;flex-direction:column;gap:2px}
.title{margin:0;font-size:20px;font-weight:700}
.price{font-size:20px;font-weight:700;color:var(--accd)}
.lbl{margin-bottom:6px}.desc{margin:6px 0 0;color:var(--mute)}
.ft{padding:12px 16px 18px;background:#fff;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px}
.pri{height:52px;border:0;border-radius:16px;background:var(--acc);color:#fff;font-size:16px;font-weight:700;width:100%}
.pri:active{background:var(--accd)}
.qty{display:flex;align-items:center;border:1px solid var(--pink2);border-radius:12px;background:#fff}
.qty button{width:40px;height:40px;border:0;background:transparent;font-size:18px}
.qty span{min-width:26px;text-align:center;font-weight:600}
.line{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px}
.thumb{width:64px;height:64px;flex:none;border-radius:12px;background:var(--pink);display:grid;place-items:center}
.in{flex:1;height:48px;border:1px solid var(--pink2);border-radius:12px;padding:0 14px;background:#fff;font:inherit;color:var(--ink);min-width:0}
.box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:4px;text-align:left}
.sum{gap:8px}.sum hr{border:0;border-top:1px solid var(--line);margin:2px 0;width:100%}
.stack{display:flex;flex-direction:column;gap:8px}
.pay{flex-direction:row;align-items:center;gap:12px;min-height:48px;width:100%}
.pay.sel{border-color:var(--acc);background:var(--pink)}
.rad{width:20px;height:20px;border-radius:50%;border:2px solid var(--mute);flex:none}
.rad.f{border-color:var(--accd);background:radial-gradient(var(--accd) 45%,transparent 50%)}
.auth{flex:1;overflow-y:auto;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:28px 24px}
.authhd{display:flex;flex-direction:column;align-items:center;gap:4px;margin-bottom:8px}
.field{display:flex;flex-direction:column;gap:6px}.field label{font-weight:600}
.err{background:#fdecea;color:#9c1c14;border-radius:10px;padding:10px 12px}
.link{background:none;border:0;min-height:44px;color:var(--accd);font-weight:600}
.pri:disabled{opacity:.6;cursor:default}
.pri.out{background:#fff;color:var(--accd);border:1.5px solid var(--acc)}
.empty,.done{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px}
`;

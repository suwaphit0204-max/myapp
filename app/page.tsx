
{page === "home" && (
  <section className="p-4">

    <div className="flex justify-between items-center mb-4">
      <div>
        <p className="text-xs text-purple-400">Hello, Welcome to</p>
        <h2 className="text-2xl font-black bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
          Meowly 🐱
        </h2>
      </div>
      <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-2xl">
        😻
      </div>
    </div>

    <div className="rounded-[28px] p-5 bg-gradient-to-br from-pink-300 via-purple-300 to-sky-200 shadow-lg flex justify-between items-center">
      <div>
        <span className="bg-white/70 text-pink-600 px-3 py-1 rounded-full text-[10px] font-bold">
          MEOWLY SHOP
        </span>
        <h2 className="text-xl font-black text-white mt-3">
          ความสุขของเจ้าเหมียว
        </h2>
        <p className="text-white text-xs mt-2">
          อาหารอร่อย ๆ สำหรับแมวที่คุณรัก
        </p>
        <button
          onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
          className="bg-white text-pink-500 rounded-full px-5 py-2 mt-4 text-xs font-bold shadow"
        >
          SHOP NOW →
        </button>
      </div>
      <div className="text-7xl">😺</div>
    </div>

    <div className="mt-5">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="🔍 ค้นหาอาหารแมวที่คุณต้องการ..."
        className="w-full p-4 rounded-2xl bg-white border-2 border-pink-100 outline-none text-sm shadow-sm focus:border-purple-300"
      />
    </div>

    <div className="mt-6">
      <h3 className="font-black text-gray-800 text-lg mb-3">
        หมวดหมู่สินค้า
      </h3>

      <div className="grid grid-cols-4 gap-2">
        {[
          ["ทั้งหมด", "🐾", "bg-pink-100"],
          ["อาหารเม็ด", "🥣", "bg-purple-100"],
          ["อาหารเปียก", "🥫", "bg-sky-100"],
          ["ขนมแมว", "🍪", "bg-yellow-100"],
        ].map(([c, emoji, color]) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-2xl py-3 text-center text-[11px] border-2 transition-all ${
              category === c
                ? "border-pink-400 shadow-md scale-105 bg-white"
                : "border-transparent bg-white"
            }`}
          >
            <div className={`${color} rounded-xl mx-1 py-3 text-2xl`}>
              {emoji}
            </div>
            <p className="mt-2 font-bold">{c}</p>
          </button>
        ))}
      </div>
    </div>

    <div className="mt-7 flex justify-between items-center">
      <h3 className="font-black text-lg text-gray-800">
        ✨ สินค้าแนะนำ
      </h3>
      <span className="text-xs text-pink-500">
        {filtered.length} รายการ
      </span>
    </div>

    <div id="products" className="grid grid-cols-2 gap-3 mt-4">
      {filtered.map((p, index) => {
        const colors = [
          "bg-pink-100",
          "bg-purple-100",
          "bg-sky-100",
          "bg-yellow-100",
          "bg-green-100",
          "bg-orange-100",
        ];

        return (
          <div
            key={p.id}
            className="bg-white rounded-3xl p-2 shadow-sm border border-pink-100"
          >
            <button
              onClick={() => openProduct(p)}
              className="w-full text-left"
            >
              <div className={`h-32 rounded-2xl ${colors[index % colors.length]} flex items-center justify-center text-6xl`}>
                {p.image}
              </div>

              <p className="font-bold text-sm mt-3 text-gray-800">
                {p.name}
              </p>

              <p className="text-[11px] text-gray-400 mt-1">
                {p.category}
              </p>

              <p className="text-pink-500 font-black text-lg mt-2">
                ฿{money(p.price)}
              </p>
            </button>

            <button
              onClick={() => {
                setCart((old) => {
                  const found = old.find(i => i.product.id === p.id);
                  return found
                    ? old.map(i =>
                        i.product.id === p.id
                          ? {...i, qty: i.qty + 1}
                          : i
                      )
                    : [...old, {product: p, qty: 1}];
                });
              }}
              className="w-full mt-2 py-2.5 rounded-full text-white text-xs font-bold bg-gradient-to-r from-pink-400 to-purple-400 shadow-md active:scale-95"
            >
              + เพิ่มลงตะกร้า
            </button>
          </div>
        );
      })}
    </div>

    {filtered.length === 0 && (
      <p className="text-center text-gray-400 py-10">
        ไม่พบสินค้าที่ค้นหา 🐱
      </p>
    )}

    <div className="mt-6 rounded-2xl p-4 bg-gradient-to-r from-yellow-100 to-pink-100 text-center">
      <p className="font-bold text-pink-600">
        💗 Thank you for choosing Meowly
      </p>
      <p className="text-xs text-gray-500 mt-1">
        เพราะเจ้าเหมียวคือความสุขของเรา
      </p>
    </div>

  </section>
)}

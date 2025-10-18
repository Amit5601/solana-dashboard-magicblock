import CryptoJS from "crypto-js";

export async function POST(req) {
  try {
    const body = await req.json();
    const { cipher, demoKey } = body;
    if (!cipher) {
      return new Response(JSON.stringify({ error: "Missing cipher" }), { status: 400 });
    }

    const key = demoKey || process.env.DEMO_MXE_KEY || "demo-secret";
    const bytes = CryptoJS.AES.decrypt(cipher, key);
    const txt = bytes.toString(CryptoJS.enc.Utf8);
    if (!txt) {
      return new Response(JSON.stringify({ error: "Server decrypt failed" }), { status: 400 });
    }

    const data = JSON.parse(txt);

    let portfolioTotal = 0;
    let tokenCount = 0;

    if (data.tokens && typeof data.tokens === "object") {
      for (const k of Object.keys(data.tokens)) {
        tokenCount++;
        const t = data.tokens[k];
        if (typeof t === "object" && t.balance) {
          const bal = Number(t.balance || 0);
          const price = Number(t.price || 0);
          portfolioTotal += bal * (price || 0);
        } else {
          const bal = Number(t || 0);
          portfolioTotal += bal;
        }
      }
    }

    const result = {
      portfolioTotal,
      tokenCount,
      computedAt: new Date().toISOString(),
    };

    const cipherResult = CryptoJS.AES.encrypt(JSON.stringify(result), key).toString();

    return new Response(JSON.stringify({ cipherResult }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

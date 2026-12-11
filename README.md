# Postkvant KEM — interaktiv dissertatsiya sayti

"Postkvant kalit taqsimlash algoritmlarining samaradorligi va xavfsizligini tadqiq etish" magistrlik dissertatsiyasini
(`docs/`) bo'limma-bo'lim animatsiyalar, grafiklar va jonli demolar bilan tushuntiruvchi Next.js sayti.
Hozircha **I bob** to'liq tayyor; II va III boblar navigatsiyada "tez orada" holatida.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

## Sahifalar

| Manzil | Mazmuni |
| --- | --- |
| `/` | Bosh sahifa, annotatsiya, boblar |
| `/bob-1` | I bob: mantiqiy xarita va bo'limlar |
| `/bob-1/1-1` | Klassik kriptotizimlar va kvant zaifligi (DH, RSA, ECC, HNDL) |
| `/bob-1/1-2` | Shor va Grover algoritmlari |
| `/bob-1/1-3` | QKD (BB84) va postkvant KEM, jonli ML-KEM |
| `/bob-1/1-4` | NIST PQC jarayoni, xavfsizlik kategoriyalari, MAXDEPTH, IND-CCA2, FO transformatsiyasi |
| `/bob-1/xulosa` | I bob xulosalari va 10 savollik test |
| `/qisqartmalar` | Qisqartmalar ro'yxati (qidiruv bilan) |

## Tuzilishi

- `src/app/` — sahifalar (App Router).
- `src/components/ch1/s11…s14/` — har bir bo'limning interaktiv demolari va grafiklari.
- `src/components/ui/`, `src/components/charts/`, `src/components/layout/` — umumiy bloklar, SVG grafiklar, sahifa qobig'i.
- `src/lib/content.ts` — boblar va bo'limlar ro'yxati; `references.ts`, `glossary.ts` — dissertatsiyadan olingan adabiyotlar va qisqartmalar.

Kriptografik demolar brauzerda haqiqiy kutubxonalar bilan ishlaydi: `@noble/post-quantum` (FIPS 203 ML-KEM),
`@noble/curves` (X25519), `@noble/hashes` (SHA3/SHAKE) va WebCrypto (AES-256-GCM). Hech qanday ma'lumot tarmoqqa yuborilmaydi.

Dissertatsiyadan tashqari qo'shilgan izohlar sahifalarda "Qo'shimcha ma'lumot" bloki bilan belgilangan.
# md-site

import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';

const demo = [
  ['Nova One Smartphone', 'Electronics', 699, 18, 'photo-1511707171634-5f897ff02aa9', 'A bright 6.4-inch OLED display, all-day battery and a versatile camera system in a pocket-friendly design.', 4.8, 799],
  ['Orbit Pro Laptop', 'Electronics', 1299, 8, 'photo-1496181133206-80ce9b88a853', 'A lightweight 14-inch laptop with a vivid display, fast solid-state storage and dependable performance for work and travel.', 4.7, 1449],
  ['Aura Wireless Headphones', 'Electronics', 89.99, 24, 'photo-1505740420928-5e560c06d30e', 'Immersive sound, soft over-ear cushions and reliable wireless connectivity for focused listening.', 4.6, 119],
  ['Keyform Mechanical Keyboard', 'Electronics', 109, 16, 'photo-1587829741301-dc798b83add3', 'A compact mechanical keyboard with tactile switches, a durable frame and a clean, comfortable layout.', 4.7, 129],
  ['Swift Wireless Mouse', 'Electronics', 39.5, 33, 'photo-1527814050087-3793815479db', 'A precise, quiet wireless mouse with an ergonomic shape and a long-lasting rechargeable battery.', 4.5, 49],
  ['Everyday Smartwatch', 'Electronics', 119, 9, 'photo-1523275335684-37898b6baf30', 'A clear activity display, helpful wellness tracking and practical notifications in a minimal everyday watch.', 4.5, 149],
  ['Focus Mirrorless Camera', 'Electronics', 849, 6, 'photo-1516035069371-29a1b244cc32', 'A compact mirrorless camera with a sharp sensor, dependable autofocus and room to grow your creative kit.', 4.8, 949],
  ['Roomfill Bluetooth Speaker', 'Electronics', 79, 21, 'photo-1608043152269-423dbba4e7e1', 'Rich, balanced sound in a portable speaker with simple pairing and enough battery for a full day out.', 4.6, 99],
  ['Studio 27-inch Monitor', 'Electronics', 329, 10, 'photo-1527443224154-c4a3942d3acf', 'A crisp 27-inch QHD monitor with accurate colour and an adjustable stand for a more comfortable desk.', 4.7, 379],
  ['Sunday Cotton T-shirt', 'Fashion', 28, 42, 'photo-1521572163474-6864f9cf17ab', 'A soft, mid-weight cotton tee with a relaxed fit and a durable finish made for everyday rotation.', 4.4, 35],
  ['Motion Running Shoes', 'Fashion', 74.95, 12, 'photo-1542291026-7eec264c27ff', 'Lightweight cushioning and dependable grip bring comfort to daily walks, errands and easy runs.', 4.7, 94],
  ['Fieldwork Utility Jacket', 'Fashion', 118, 11, 'photo-1551028719-00167b16eac5', 'A versatile layer with a water-resistant finish, useful pockets and an easy fit over your favourite basics.', 4.6, 148],
  ['Forma Minimal Watch', 'Fashion', 145, 7, 'photo-1524592094714-0f0654e20314', 'A refined stainless-steel watch with a clean dial and a comfortable strap that works from weekdays to weekends.', 4.8, 175],
  ['City Crossbody Bag', 'Fashion', 68, 19, 'photo-1548036328-c9fa89d128fa', 'A compact crossbody with considered compartments, an adjustable strap and a simple, versatile silhouette.', 4.5, 84],
  ['Linen Table Lamp', 'Home & Living', 48, 15, 'photo-1507473885765-e6ed057f782c', 'Soft, warm ambient light and a natural linen shade make this lamp an easy addition to a bedside or reading nook.', 4.6, 62],
  ['Arc Reading Chair', 'Home & Living', 389, 4, 'photo-1505693416388-ac5ce068fe85', 'A supportive lounge chair with a solid wood frame and a generous seat for slow mornings and long reads.', 4.7, 459],
  ['Quiet Hour Wall Clock', 'Home & Living', 42, 22, 'photo-1563861826100-9cb868fdbe1c', 'A silent-sweep wall clock with a clean face and timeless proportions for kitchens, studios and living spaces.', 4.4, 55],
  ['Daybreak Coffee Maker', 'Home & Living', 89, 14, 'photo-1495474472287-4d71bcdd2085', 'A straightforward drip coffee maker with a reusable filter, an easy-pour carafe and a compact countertop footprint.', 4.5, 109],
  ['Cloudsoft Cotton Bedsheets', 'Home & Living', 79, 20, 'photo-1631049307264-da0ec9d70304', 'Breathable, smooth cotton sheets with a relaxed feel and thoughtful details for a more restful bed.', 4.7, 99],
  ['Calm Skin Hydration Set', 'Beauty', 46, 28, 'photo-1608248543803-ba4f8c70ae0b', 'A gentle daily skincare trio with a hydrating cleanser, lightweight serum and barrier-friendly moisturiser.', 4.6, 58],
  ['No. 08 Eau de Parfum', 'Beauty', 92, 10, 'photo-1541643600914-78b084683601', 'A modern, softly woody fragrance with fresh citrus at the opening and a warm, understated finish.', 4.5, 112],
  ['Daily Shield SPF 40', 'Beauty', 24, 35, 'photo-1556229010-6c3f2c9ca5f8', 'A lightweight, no-fuss daily sunscreen with broad-spectrum SPF 40 and a comfortable, non-greasy feel.', 4.7, 30],
  ['Precision Grooming Kit', 'Beauty', 64, 13, 'photo-1621607512022-6aecc4fed814', 'A rechargeable detail trimmer with practical guards and a travel case for a reliable grooming routine.', 4.5, 79],
  ['Flex Resistance Band Set', 'Sports', 22, 38, 'photo-1598289431512-b97b0917affc', 'Five resistance levels and a carry pouch make this set useful for warm-ups, strength work and travel workouts.', 4.6, 29],
  ['Core Adjustable Dumbbells', 'Sports', 179, 6, 'photo-1583454110551-21f2fa2afe61', 'Space-saving adjustable dumbbells with a secure grip for versatile strength sessions at home.', 4.7, 219],
  ['Trail Pace Sports Shoes', 'Sports', 98, 14, 'photo-1460353581641-37baddab0fa2', 'Comfortable trail-ready shoes with a stable fit and grippy outsole for park paths and weekend adventures.', 4.6, 119],
  ['Move Yoga Mat', 'Sports', 38, 25, 'photo-1592432678016-e910b452f9a2', 'A cushioned, easy-care yoga mat with a stable surface for stretching, mobility work and mindful movement.', 4.5, 48],
  ['Polarised Daylight Sunglasses', 'Accessories', 59, 17, 'photo-1511499767150-a48a237f0083', 'Lightweight polarised lenses and a classic frame make these sunglasses an everyday companion in bright weather.', 4.5, 74],
  ['Slimline Leather Wallet', 'Accessories', 49, 23, 'photo-1627123424574-724758594e93', 'A slim leather wallet with neat card slots and a compact profile that slips easily into a pocket or bag.', 4.6, 62],
  ['Studio Everyday Backpack', 'Accessories', 54, 18, 'photo-1553062407-98eeb64c6a62', 'A practical daily backpack with a padded laptop sleeve, smart storage and a clean, easy-to-style silhouette.', 4.7, 69],
  ['Classic Carry Tote', 'Accessories', 39, 30, 'photo-1544816155-12df9643f363', 'A durable, roomy tote for busy days, with an inner pocket for the little things you need close at hand.', 4.4, 49],
  ['Ceramic Pour-over Set', 'Home & Living', 36, 16, 'photo-1493857671505-72967e2e2760', 'A thoughtfully shaped ceramic dripper and matching cup for a slower, more considered morning coffee ritual.', 4.6, 45],
  ['Cloud Knit Hoodie', 'Fashion', 68, 21, 'photo-1556821840-3a63f95609a7', 'A soft brushed-cotton hoodie with a relaxed fit, tidy finishing and everyday layer-friendly weight.', 4.5, 84],
  ['Glow Botanical Face Oil', 'Beauty', 34, 19, 'photo-1601049541289-9b1b7bbbfe19', 'A lightweight botanical facial oil designed to layer comfortably into an evening skincare routine.', 4.4, 42],
  ['TrailSip Insulated Bottle', 'Sports', 32, 31, 'photo-1602143407151-7111542de6e8', 'A double-wall insulated bottle that keeps drinks cold on the move and fits neatly into a gym or day bag.', 4.6, 39],
  ['Luna Travel Jewellery Case', 'Accessories', 29, 27, 'photo-1617038220319-276d3cfab638', 'A compact, soft-lined case with tidy sections to keep everyday jewellery protected at home or away.', 4.5, 36]
];

await connectDB();

for (const [name, category, price, stock, photo, description, rating, compareAtPrice] of demo) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  await Product.updateOne(
    { slug },
    {
      $setOnInsert: {
        name, slug, category, price, stock,
        image: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=85`,
        description, rating, compareAtPrice,
        featured: rating >= 4.7,
        published: true
      }
    },
    { upsert: true, runValidators: true }
  );
}

console.log(`Processed ${demo.length} demo products (upserted by stable slug).`);
await mongoose.disconnect();

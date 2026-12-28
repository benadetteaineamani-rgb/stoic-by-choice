// Stoic by Choice service worker: lets the app be installed on a phone and open quickly.
// Always tries the network first so updates appear immediately; the saved copy is only used when offline.
// Personal data (/api) is never stored on the phone by the service worker.
const CACHE = "sbc-shell-v93";
const SHELL = ["/", "/index.html", "/styles.css", "/app.js", "/core.js", "/foods.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/badges/crown-day.webp", "/badges/roaring-lion.webp", "/badges/spicy-day.webp", "/badges/busy-bee.webp", "/badges/tortoise-mode.webp", "/badges/fresh-start.webp", "/badges/hydration-hero.webp", "/badges/sneaker-superstar.webp", "/badges/sleeping-beauty.webp", "/badges/octopus-mode.webp", "/badges/promise-keeper.webp", "/badges/zen-master.webp", "/badges/comeback-butterfly.webp", "/badges/silent-warrior.webp", "/badges/diamond-discipline.webp", "/badges/green-machine.svg", "/badges/rainbow-plate.svg", "/foods/acvwater.svg", "/foods/amasi.svg", "/foods/apple.svg", "/foods/atchar.svg", "/foods/avocado.svg", "/foods/babymarrow.svg", "/foods/bacon.svg", "/foods/banana.svg", "/foods/beans.svg", "/foods/beefstew.svg", "/foods/beer.svg", "/foods/beetroot.svg", "/foods/biltong.svg", "/foods/biscuits.svg", "/foods/boerewors.svg", "/foods/braai.svg", "/foods/bread.svg", "/foods/brinjal.svg", "/foods/broccoli.svg", "/foods/brownbread.svg", "/foods/bunny.svg", "/foods/burger.svg", "/foods/butter.svg", "/foods/butternut.svg", "/foods/cabbage.svg", "/foods/cake.svg", "/foods/carrots.svg", "/foods/cauliflower.svg", "/foods/cereal.svg", "/foods/chakalaka.svg", "/foods/chapati.svg", "/foods/cheese.svg", "/foods/chicken.svg", "/foods/chickenfillet.svg", "/foods/chickenstew.svg", "/foods/chips.svg", "/foods/chocbar.svg", "/foods/cider.svg", "/foods/coffeesugar.svg", "/foods/coleslaw.svg", "/foods/cookies.svg", "/foods/cottage.svg", "/foods/coughsyrup.svg", "/foods/crisps.svg", "/foods/cucumber.svg", "/foods/dietfizzy.svg", "/foods/digestivesf.svg", "/foods/doughnut.svg", "/foods/driedfruit.svg", "/foods/dumpling.svg", "/foods/eggs.svg", "/foods/emulsion.svg", "/foods/energydrink.svg", "/foods/fish.svg", "/foods/fishfingers.svg", "/foods/fizzy.svg", "/foods/friedchicken.svg", "/foods/friedegg.svg", "/foods/friedfish.svg", "/foods/futurelife.svg", "/foods/gatsby.svg", "/foods/gemsquash.svg", "/foods/goulash.svg", "/foods/grapes.svg", "/foods/gravy.svg", "/foods/greenbeans.svg", "/foods/greenpepper.svg", "/foods/greentea.svg", "/foods/guava.svg", "/foods/gum.svg", "/foods/honey.svg", "/foods/hotchoc.svg", "/foods/hotdog.svg", "/foods/icecream.svg", "/foods/jam.svg", "/foods/juice.svg", "/foods/kiwi.svg", "/foods/koeksister.svg", "/foods/kota.svg", "/foods/lambchop.svg", "/foods/lentils.svg", "/foods/lettuce.svg", "/foods/litchis.svg", "/foods/livers.svg", "/foods/macaroni.svg", "/foods/mageu.svg", "/foods/mango.svg", "/foods/mash.svg", "/foods/mayonnaise.svg", "/foods/mealie.svg", "/foods/meat.svg", "/foods/melon.svg", "/foods/milk.svg", "/foods/mogodu.svg", "/foods/muesli.svg", "/foods/muffin.svg", "/foods/mushrooms.svg", "/foods/naartjie.svg", "/foods/nectarine.svg", "/foods/nuggets.svg", "/foods/nutella.svg", "/foods/oats.svg", "/foods/oil.svg", "/foods/onion.svg", "/foods/orange.svg", "/foods/painsyrup.svg", "/foods/pap.svg", "/foods/papaya.svg", "/foods/pasta.svg", "/foods/peach.svg", "/foods/peanutbutter.svg", "/foods/peanuts.svg", "/foods/pear.svg", "/foods/peas.svg", "/foods/pie.svg", "/foods/pilchards.svg", "/foods/pineapple.svg", "/foods/pizza.svg", "/foods/plan_beef.svg", "/foods/plan_chicken.svg", "/foods/plan_cottage.svg", "/foods/plan_egg.svg", "/foods/plan_fish.svg", "/foods/plan_mince.svg", "/foods/plan_tuna.svg", "/foods/planplate.svg", "/foods/plum.svg", "/foods/polony.svg", "/foods/popcorn.svg", "/foods/porkchop.svg", "/foods/potato.svg", "/foods/potatosalad.svg", "/foods/provitas.svg", "/foods/pumpkin.svg", "/foods/rice.svg", "/foods/roll.svg", "/foods/rooibos.svg", "/foods/rusk.svg", "/foods/salad.svg", "/foods/samoosa.svg", "/foods/samp.svg", "/foods/sampbeans.svg", "/foods/sandwich.svg", "/foods/sausageroll.svg", "/foods/scrambled.svg", "/foods/smoothie.svg", "/foods/softpap.svg", "/foods/spagbol.svg", "/foods/spinach.svg", "/foods/spirits.svg", "/foods/steak.svg", "/foods/strawberries.svg", "/foods/sugar.svg", "/foods/sugarbeans.svg", "/foods/sweetcorn.svg", "/foods/sweetpotato.svg", "/foods/sweets.svg", "/foods/teasugar.svg", "/foods/toastie.svg", "/foods/tomato.svg", "/foods/tomatoonion.svg", "/foods/tomsauce.svg", "/foods/tuna.svg", "/foods/veggies.svg", "/foods/vegmix.svg", "/foods/vetkoek.svg", "/foods/vienna.svg", "/foods/vitaminc.svg", "/foods/vitamins.svg", "/foods/water.svg", "/foods/watermelon.svg", "/foods/weetbix.svg", "/foods/wine.svg", "/foods/wings.svg", "/foods/worsroll.svg", "/foods/wrap.svg", "/foods/yoghurt.svg", "/foods/yoghurtmuesli.svg", "/foods/yoghurtplain.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then((m) => m || (e.request.mode === "navigate" ? caches.match("/index.html") : Response.error())))
  );
});

// Reminders: show the notification and open the right page when it is tapped.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Stoic by Choice", { body: d.body || "", icon: d.icon || "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: d.url || "/" }, tag: d.tag || undefined }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});

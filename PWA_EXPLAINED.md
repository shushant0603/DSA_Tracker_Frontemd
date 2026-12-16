# DSA Tracker ka PWA — simple Hinglish guide

## PWA kya hota hai?

PWA ka full form **Progressive Web App** hai. Yeh web app hi hoti hai, lekin browser isse install karke app/window ya phone ke home screen se kholne de sakta hai. PWA ka matlab yeh nahi ki app ka har feature bina internet ke chalega—offline support app ne jo implement kiya hai, utna hi hota hai.

## Is project mein PWA kaise kaam karta hai?

Is app mein PWA ke parts milkar yeh kaam karte hain:

- **Manifest** ([`public/manifest.webmanifest`](public/manifest.webmanifest)) app ka naam, short name, start URL, scope, standalone display mode, theme/background colors aur icon files browser ko batata hai. `standalone` mode mein installed app aam taur par normal browser tabs ke bina khulti hai.
- **Icons** ([`public/icons/`](public/icons/)) install screen/home screen ke liye 192px, 512px, maskable aur Apple touch icons dete hain.
- **HTML metadata** ([`index.html`](index.html)) manifest, theme color, favicon aur Apple touch icon ko page se link karta hai.
- **Service worker** ([`public/sw.js`](public/sw.js)) browser ke background mein requests handle karke app shell aur kuch static files cache karta hai. Yeh installable experience ke saath limited offline loading mein madad karta hai.
- **Service-worker registration** ([`src/services/pwa.js`](src/services/pwa.js)) production build mein page load hone ke baad `sw.js` register karta hai. Development server par registration nahi hota.
- **Install button/prompt** ([`src/components/InstallPwaButton.jsx`](src/components/InstallPwaButton.jsx), [`src/services/pwa.js`](src/services/pwa.js)) browser ka `beforeinstallprompt` event milne par native install prompt dikhane ki koshish karta hai. Yeh button landing page aur signed-in app ke top bar mein lagaya gaya hai. Agar browser prompt available na ho, app browser menu se **Install app / Add to Home Screen** karne ke instructions dikhati hai; iPhone/iPad par Safari ka Share → Add to Home Screen batati hai. Install hone par `appinstalled` event se button hide hota hai; baad ke launches mein browser display mode (Safari ka `navigator.standalone` bhi) installed-app mode batata hai, isliye button wahan hidden rehta hai. Install state localStorage mein save nahi hoti, to uninstall ke baad normal browser tab mein button phir visible hota hai.

## Offline mein kya chalega, aur kya nahi?

Service worker pehle app shell (`/`) ko cache karta hai. Same-origin par successful response milne ke baad yeh navigations aur `script`, `style`, `image`, `font`, `worker` type ki static files ko bhi cache karta hai. Agli baar network na ho, cached app shell/static files se app ka basic interface khul sakta hai—khaaskar woh files jo pehle online load hui hon.

Lekin service worker **backend/API responses cache nahi karta**. Login, account/authentication, server se aane wala data, questions, revisions, notes aur doosre backend par nirbhar features ko network aur backend server chahiye. Offline hone par yeh features load ya save nahi honge. Browser mein pehle se maujood local preferences/data alag baat hain; iska matlab yeh nahi ki server ka data offline sync ya save ho raha hai.

## Run, build aur preview kaise karein?

Terminal mein project folder kholkar:

```bash
npm install
npm run dev
```

`npm run dev` Vite development server chalata hai (aam taur par `http://localhost:5173`). Is mode mein service worker register nahi hota, isliye PWA install/offline behavior ko test karne ke liye production build use karein:

```bash
npm run build
npm run preview
```

Preview command terminal mein local URL dikhayega (Vite ka default aam taur par `http://localhost:4173` hota hai). Us URL ko browser mein kholkar app test karein. Pehli online visit par service worker register/cache kar sakta hai; uske baad browser DevTools ke Application/Storage section mein manifest aur service worker inspect kiye ja sakte hain.

## Install kaise karein?

1. Build aur preview (ya HTTPS par deployed site) kholkar page load hone dein.
2. Supported desktop browser mein app ka **Install app** button dabayein. Agar prompt na aaye, browser menu mein **Install app** ya milta-julta option dekhein.
3. iPhone/iPad par site ko Safari mein kholkar **Share → Add to Home Screen** chunein.
4. Install ke baad app icon se khol sakte hain. Browser aur operating system ke hisaab se menu/labels thode alag ho sakte hain.

## HTTPS aur localhost requirement

Service workers aur PWA install features aam taur par **secure context** maangte hain: deployed website HTTPS par honi chahiye. Local testing ke liye `http://localhost` (ya loopback address) browser ka secure-context exception hai. Koi doosra plain-HTTP network address install/service-worker ke liye kaam na kare, to use HTTPS par serve karein.

## Kisi ko samjhane ke liye chhota explanation

> “DSA Tracker ek React web app hai jise PWA ke roop mein install kar sakte hain. Manifest app ka naam aur icons deta hai, aur service worker app shell aur pehle load hui static files cache karta hai, isliye basic interface limited offline halat mein khul sakta hai. Lekin login aur DSA data backend se aata hai, isliye un features ke liye internet chahiye.”

## Related files

- [`public/manifest.webmanifest`](public/manifest.webmanifest) — app identity, display settings aur icons
- [`public/sw.js`](public/sw.js) — cache aur offline fallback rules
- [`src/services/pwa.js`](src/services/pwa.js) — install prompt capture aur production service-worker registration
- [`src/components/InstallPwaButton.jsx`](src/components/InstallPwaButton.jsx) — install button, installed state aur fallback instructions
- [`src/components/Layout.jsx`](src/components/Layout.jsx) — signed-in app ke top bar mein install button
- [`src/pages/LandingPage.jsx`](src/pages/LandingPage.jsx) — landing page par install button
- [`index.html`](index.html) — manifest, theme color aur Apple metadata links
- [`src/services/api.js`](src/services/api.js) — backend API client; default URL `http://localhost:3000`, ya `VITE_API_URL` se configured

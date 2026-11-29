# Nightshine Car Detailing website

Static site: `index.html`, `styles.css`, `script.js`, `media/`, `assets/`.
Animation uses GSAP + ScrollTrigger and Lenis smooth scroll, loaded from the jsDelivr CDN.

## Run locally
```
python -m http.server 5173
```
Then open http://localhost:5173

## Placeholders to replace
- **Business details** (index.html, contact section + footer): address `Unit 4, 120 Swan Street, Richmond VIC 3121`, phone `(03) 9000 0000`, email `hello@nightshinedetailing.com.au`, ABN, Instagram handle, opening hours.
- **Prices** in each bay (`From $…`) and in the booking options.
- **Package prices** (Packages section, index.html): each price has `data-price="sedan,suv,large"`, e.g. `data-price="150,180,210"`. Edit those three numbers and the vehicle switcher and booking form both update.
- **Package vehicle photos**: sedan and large use Unsplash studio shots, and SUV uses `media/hero-car.png`. For the cleanest look, use transparent PNG cut-outs and add the `pk__car--cut` class to the `<img>`. Vehicle names and descriptions are in `INFO` inside `initPackages()` in script.js.
- **Reviews**: sample text, swap for real Google reviews (the 4.9 rating badge in the reviews section is a placeholder too).
- **Service bays animation**: the bay panels show a scroll-driven top-down road, car and STOP signs, drawn in code by `initRoad()` in script.js (no image files). Road width, car speed smoothing (`0.1`) and the lane side are set there. On phones (760px and below) the big animation is replaced by bay cards beside a slim road: a small car drives down it as you scroll and each bay's STOP marker turns green (`initMobileBays()` in script.js). Tablets get one road section per panel.
- **Photos**: the gallery hotlinks Unsplash images (free licence). Replace the `src` with your own shots (e.g. `media/bay-01.jpg`).
- **Logo**: the crescent + sparkle wordmark is an inline SVG (`#ns-mark` in index.html) and `assets/favicon.svg`. Swap it if you have an official logo.
- **Booking form**: validates in the browser and shows a success state, but it doesn't send anywhere yet. Connect it to Formspree, Netlify Forms or your booking system (see the `TODO` in script.js).
- **Secret 10% off**: a detailer character peeks in the first time a visitor clicks into Name, Phone or Email. Collecting his envelope takes 10% off every price (packages, form options, bay prices) and adds `discount = 10% off (secret envelope)` to the request. The choice is saved in the browser (`localStorage` key `ns-secret-10`). To see him again while testing, clear that key or the site data. The logic is `initDeal()` in script.js; the bubble text and envelope wording are in index.html.
- **Booking days**: the form blocks Mondays (closed). Update `rules.date` in script.js if your hours change.

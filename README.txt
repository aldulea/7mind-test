7Mind — Landingpage "Weniger Stress" · statische Fassung
=========================================================

index.html            Die Seite. Direkt im Browser zu öffnen.
7mind-lp.js           Optionale Bewegungsebene (Reveals, Zähler, Slider-Tweening).
colors_and_type.css   Design-Tokens und Schrift-Einbindung.
fonts/                Bogue + Kommon Grotesk.
assets/               Bilder, Logos, App-Screens, Illustrationen, Portraits.

Ohne JavaScript
---------------
Die Seite ist ohne JavaScript vollständig lesbar und bedienbar. Der gesamte
Inhalt steht im Quelltext, ohne Ausnahme.

  Bibliotheks-Tabs   CSS-Radiobuttons — alle 16 Karten liegen im HTML
  Themen-Popups      :target-Overlays, öffnen und schließen ohne JS
  Karussells         natives horizontales Scrollen mit Snap
  FAQ                native <details>-Elemente
  Mobiles Menü       CSS-Checkbox

Nur mit JavaScript sichtbar sind die Pfeil- und Punkt-Steuerungen der
Karussells; ohne JS blenden sie sich aus.

Breakpoints
-----------
860px  Struktur (mobil ↔ Desktop)
1140px Rasterdichte

Hero-Video
----------
Das Video streamt von seiner CDN-URL (im <video>-Tag hinterlegt). Fällt es
aus, greift automatisch das Standbild assets/hero-art.png.

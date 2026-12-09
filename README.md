# Vic Verhoeven Automotive — website

Statische website (Astro) in drie talen: Engels (`/`), Nederlands (`/nl/`) en Frans (`/fr/`).
Hosting op GitHub Pages (gratis), contact via e-mail en WhatsApp (geen formulier). Geen trackingcookies, geen analytics.

## 1. Lokaal draaien

Nodig: [Node.js](https://nodejs.org) 22.23.4 of nieuwer.

```bash
npm install
```

```bash
npm run dev
```

Open daarna http://localhost:4321.

| Commando | Wat het doet |
| --- | --- |
| `npm run build` | bouwt de site in `dist/` |
| `npm run preview` | toont de gebouwde site |
| `npm run check` | bouwt en controleert vertalingen, autodata, links, SEO-tags en contrast |

## 2. Nog in te vullen (placeholders)

Alles staat op één plek: **`src/data/site.json`**.

| Veld | Placeholder | Voorbeeld |
| --- | --- | --- |
| `domain` | `[DOMAIN]` | `vicverhoeven.com` (zonder `https://`) |
| `email` | `[EMAIL]` | een apart zakelijk adres, niet je OVB-adres |
| `whatsapp` | `[WHATSAPP_NUMBER_INTERNATIONAL_WITHOUT_PLUS]` | `32470123456` |
| `calendlyUrl` | `[CALENDLY_URL]` | volledige link, met `https://` |
| `address` | `[BUSINESS ADDRESS]` | straat, nummer, postcode, gemeente |
| `companyNumber` | ingevuld: `1011.487.195` | ondernemingsnummer (KBO); btw-plichtig? Schrijf dan `BE 1011.487.195` |

Zolang er iets openstaat, toont `npm run build` een waarschuwing en staat de placeholder zichtbaar op de site.

Verder nog zelf te doen:

- eigen foto's (zie punt 6);
- kleuren, motoren en bouwjaren in `src/data/cars.json` nakijken en per generatie `"verified": true` zetten;
- privacyverklaring en wettelijke vermeldingen nalezen (vooral de bewaartermijn van 12 maanden), liefst met juridisch advies.

## 3. Online zetten met GitHub Pages

De repository heet `vichoeven.github.io` en is publiek (gratis Pages werkt enkel met een publieke repository).
De site staat dan op **https://vichoeven.github.io**.

1. Eenmalig: in GitHub → **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `gh-pages`, map `/ (root)`.
2. Publiceren doe je met één opdracht. Ze bouwt de site, voert `npm run check` uit en zet het resultaat op de branch `gh-pages`. Mislukt de check, dan wordt er niets gepubliceerd.

```bash
npm run deploy
```

3. Bewaar je wijzigingen ook in de code met `git add -A && git commit -m "Wijziging" && git push`. Een `git push` alleen publiceert de site dus niet.

Let op:

- Alles in de repository, ook foto's en teksten, is publiek zichtbaar. Zet geen privégegevens in de code.
- GitHub Pages is niet bedoeld als gratis hosting voor een online zaak. De site verkoopt niets rechtstreeks, maar GitHub kan het beleid wijzigen. Houd een alternatief (bv. Netlify of Cloudflare Pages) achter de hand.
- Het contact loopt via e-mail en WhatsApp. Een formulier kan later terugkomen met een externe formulierdienst; pas dan ook de privacyverklaring aan.

## 4. Eigen domein koppelen

1. Koop het domein (bv. bij GoDaddy).
2. Vul `domain` in `src/data/site.json` in (zonder `https://`, bv. `jouwnaam.be`) en maak het bestand `public/CNAME` met enkel dat domein erin.
3. Push. In GitHub → **Settings → Pages → Custom domain**: vul het domein in en zet **Enforce HTTPS** aan.
4. Bij je registrar (DNS): vier A-records voor het hoofddomein naar `185.199.108.153`, `185.199.109.153`, `185.199.110.153` en `185.199.111.153`, en een CNAME voor `www` naar `vichoeven.github.io`. Controleer deze adressen in de [GitHub-documentatie](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
5. HTTPS wordt automatisch geregeld, maar kan na het koppelen even duren.

## 5. Beveiligingsheaders

GitHub Pages laat geen eigen HTTP-headers toe. Wil je ze (bv. `X-Frame-Options`), kies dan een host die dat wel kan.

## 6. Foto's wisselen

Foto's staan in **`src/images/`** (niet in `public/`, zodat ze automatisch verkleind, bijgesneden en naar AVIF/WebP omgezet worden).
Op de site staan vaste fotoplekken: een donker vak met de bestandsnaam. Zet een foto met die naam in de map en ze verschijnt vanzelf.

| Bestand | Plek | Vorm |
| --- | --- | --- |
| `portrait.jpg` | Over, en het blok "Over" op de startpagina | staand 4:5 |
| `hero.jpg` | achtergrond bovenaan de startpagina (optioneel, zonder vak) | liggend, breed |
| `example-1.jpg` … `example-7.jpg` | zoekvoorbeelden op de startpagina: 1 luchtgekoelde 911, 2 M3, 3 moderne 911, 4 AMG & RS, 5 Boxster & Cayman, 6 M5, 7 klassieke Aston Martin. Zonder foto staat enkel de naam in een lijst | liggend 4:3 |
| `service-sourcing.jpg`, `service-inspection.jpg`, `service-logistics.jpg` | pagina Diensten | panorama 21:9 |
| `process.jpg` | pagina Werkwijze | panorama 21:9 |
| `region.jpg` | pagina Over, blok over de regio | panorama 21:9 |

Nog geen foto's wanneer je online gaat? Zet `"showPhotoPlaceholders": false` in `src/data/site.json`; lege vakken verdwijnen dan.

Elders een extra foto: zet het bestand in dezelfde map en gebruik op een pagina
`<Photo name="bestandsnaam" alt="Omschrijving" placeholder="Foto volgt" />`.

## 7. Teksten aanpassen

Alle teksten staan in `src/i18n/en.json`, `nl.json` en `fr.json`. Pas enkel de tekst tussen aanhalingstekens aan,
niet de namen links van de dubbelepunt, en houd de drie bestanden gelijk opgebouwd. `npm run check` meldt verschillen.

- `terms` vertaalt woorden uit `cars.json` (bv. "Sunroof"); wat er niet in staat, verschijnt in het Engels.
- Bij wijzigingen aan de privacyverklaring: pas ook de datum "Last updated" aan.
- **Klantenreviews:** op de startpagina (`src/pages/[...lang]/index.astro`) staat een uitgeschakeld blok met uitleg. Gebruik alleen echte citaten met toestemming.

## 8. Wagens, kleuren en opties toevoegen (`src/data/cars.json`)

Opbouw: merk → `models` → `generations`. Een nieuwe generatie:

```json
{
  "name": "E92",
  "years": "2007–2013",
  "drawing": "m3e90",
  "verified": false,
  "bodies": ["coupe"],
  "engines": ["M3", { "name": "M3 GTS", "bodies": ["coupe"], "gearboxes": ["M DCT"] }],
  "gearboxes": ["Manual", "M DCT"],
  "colours": [{ "name": "Alpine White III", "hex": "#F2F2EE" }],
  "packages": ["Sunroof"]
}
```

- `bodies`: `coupe`, `convertible`, `targa`, `saloon`, `touring` of `suv` (bepaalt ook de tekening). De eerste is de standaard.
- `drawing`: welke tekening bij deze generatie hoort, een naam uit de lijst onderaan `src/data/drawings.ts`. Voor een nieuw model
  neem je de tekening die er het meest op lijkt (of `generic`), of je voegt er een toe met eigen verhoudingen.
  De tekeningen staan voorlopig **uit**: zet `"showCarDrawings": true` in `src/data/site.json` om ze weer te tonen.
  Het zijn eigen illustraties zonder merklogo's, in twee niveaus:
  - **Overgetrokken** (`src/data/traces.ts`): punt per punt gezet over een zuiver zijaanzicht en op fabrieksmaten gebracht.
    Voorlopig twaalf: Porsche 911 G-model, 911 996, Cayman 987, Boxster 986 en 928; BMW 3 Reeks E30 coupé,
    M3 E36 cabrio en M3 E46 cabrio; Mercedes W123 en W124 sedan en SL R230; Audi R8.
    Uitvoeringen met eigen koetswerk (vleugel, brede spatborden) gebruiken de tekening uit verhoudingen.
    De referentiefoto's (bestandsnaam op Wikimedia Commons staat bij elke tekening) staan zelf niet op de site.
  - **Opgebouwd uit verhoudingen** (`src/data/drawings.ts`): alle andere. Herkenbaar, maar niet maatvast.
- `engines`: gewoon een naam, of een object als de uitvoering enkel met bepaalde koetswerken of versnellingsbakken bestond.
- Een kleur toevoegen: een regel in `colours` met de officiële naam en een hex-code (schermbenadering).
- Interieurkeuzes staan bovenaan in `interiors`.
- Let op komma's; `npm run check` controleert het bestand.

## 9. Statistieken (optioneel, niet ingebouwd)

Wil je later cijfers zonder cookies: [Plausible](https://plausible.io) (betalend). Pas dan ook de privacyverklaring aan.

## Structuur en design

```
src/
  pages/[...lang]/   één bestand per pagina, geldt voor de drie talen
  components/        Header, Footer, Section, Button, Card, Timeline, Accordion, SpecBuilder, …
  layouts/Base.astro <head>, SEO, hreflang, structured data
  i18n/              teksten
  data/              site.json (gegevens), cars.json (wagens), traces.ts en drawings.ts (tekeningen)
  scripts/           logica van de Spec Builder en het tekenen van de wagens
  images/            eigen foto's
  styles/global.css  design system (kleuren, typografie, componenten)
public/              favicon, deelafbeelding (og.png)
```

- Kleuren: Ink `#0F1012`, Graphite `#1A1C1F`, Ivory `#F3F0E8`, Stone `#8C877C`, Champagne `#B89B6A`.
  Voor tekst op ivoor gebruiken we donkerdere tinten van Stone en Champagne (WCAG AA).
- Typografie: Cormorant Garamond (titels), Inter (tekst), zelf gehost.
- Logo: `src/assets/logo.svg`, monogram `public/favicon.svg`.

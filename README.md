# Etikverkstan

En skolapp i religionskunskap för åk 7–9. Eleven tränar fyra etiska modeller – konsekvensetik,
pliktetik, dygdetik och relationsetik (omsorgsetik) – på dilemman ur en tonårings vardag: en
kompis hemlighet, en hittad plånbok, en bild i gruppchatten, festen mot ett löfte, fusk på ett
prov, spårvagnsproblemet och en AI som bedömer elever orättvist.

Appen säger aldrig vad som är rätt i ett dilemma. Poäng ges för att känna igen en modell, för att
ett skäl passar en modell, för att räkna rätt på konsekvensvågen och för att läsa vart ett
resonemang leder – aldrig för vilken sida eleven väljer.

## Stationer
1. **Vilken modell?** – dra ett argument till den modell det bygger på (6 av 24 argument).
2. **Bygg ett argument** – välj själv vad du skulle göra, välj sedan det skäl som passar en given
   modell (5 av 6 dilemman × 4 modeller × 2 val).
3. **Konsekvensvågen** – dra följder till det val de hör till, räkna ihop plus och minus och se
   vågen tippa (2 av 6 dilemman, 3 av 5 följder var).
4. **Fyra glasögon** – samma dilemma genom fyra modeller; vart leder varje resonemang? Sedan en
   jämförelse (2 av 6 dilemman).
5. **Slutquiz** – 8 av 24 frågor, med förklaring efter varje svar.

Fel svar ger en förklaring ("så här är det") och oftast ett nytt försök.

## Lgr22 (religionskunskap 7–9)
- **RE.7-9.3.1** Grundprinciper inom några etiska modeller, till exempel konsekvensetik och pliktetik.
- **RE.7-9.3.2** Analys av och reflektion över etiska frågor utifrån elevernas egna argument samt
  utifrån tolkningar inom religioner och andra livsåskådningar och utifrån etiska modeller. Sådana
  frågor kan till exempel handla om frihet, rättvisa och solidaritet.

Samma id:n finns i `curriculum.json` och i appens vy "För läraren".

## Filer
- `index.html` – skärmarna · `content.js` – modeller, argument, dilemman och quiz · `app.js` – stationerna
- `core.js` och `style.css` – Skolappars stationsmall (oförändrade) · `app.css` – appens utseende

Ren HTML, CSS och JavaScript utan byggsteg. Inget lämnar enheten utom Skolappars anonyma
kodsnutt (`kotten.js`); stjärnor och ljudval sparas i `localStorage`.

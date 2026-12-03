# Vibe Check: proces en voorwaarden (concept)

Intern document. Nog niet juridisch gecheckt en niet publiceren. Punten met **[OPEN]** moeten nog besloten worden.

**Waar de klantstukken staan (repo `proposals`):**
- Opdrachtbevestiging om te tekenen, met toestemming en verwerkersafspraken erin: `/opdracht/<slug>`. Sjabloon: `blablabuild/src/lib/retainers/vibe-check-voorbeeld.ts`. Kopieer het per klant, zet `example: false` en registreer het in `registry.ts`.
- Algemene voorwaarden: `/voorwaarden`. Tekst: `blablabuild/src/lib/legal/algemene-voorwaarden.ts`.
- Getekende versies komen in de bestaande retainer-log (Neon), met pdf en Slack-melding.

---

## Proces: van aanvraag tot afronding

1. **Aanvraag.** Via het formulier op /vibe-check. We reageren binnen 1 werkdag.
2. **Intake, 30 minuten.** Wat is de app, waarmee gebouwd, wie gebruikt hem, welke gegevens staan erin, en waarom nu (klant vraagt erom, verzekering, launch, investeerder).
3. **Offerte en opdrachtbevestiging.** Vaste prijs, wat we testen (domeinen, app, rollen), testperiode en contactpersonen.
4. **Ondertekenen.** Opdrachtbevestiging, toestemming om te testen (DAS-pentestwaiver) en verwerkersovereenkomst. Getekend door iemand die het bedrijf mag vertegenwoordigen. Geen test, ook geen "even snel kijken", voordat dit getekend is.
5. **Voorbereiden.** Klant levert:
   - een link naar de app
   - twee testaccounts
   - liefst toegang tot de code
   - een contactpersoon en een noodnummer
6. **De check, ongeveer 1 week.** Bij een kritiek lek bellen we dezelfde dag.
7. **Oplevering.** Rapport plus een gesprek van een uur, waarin we de bevindingen vertalen naar zakelijke keuzes.
8. **Vervolg.** De klant kiest zelf:
   - zelf repareren
   - een offerte van ons voor repareren of herbouwen (aparte opdracht)
   - laten zo

   De hertest zit in de prijs en kan binnen 3 maanden.
9. **Afronden.** Testaccounts en testdata laten verwijderen, toegang intrekken, en gegevens van de klant wissen na **[OPEN: x]** dagen.

---

## Voorwaarden: de kern

Tip: neem de **NLdigital Voorwaarden** als algemene basis (standaard in de Nederlandse IT) en zet hieronder alleen wat specifiek is voor de Vibe Check.

- **Partijen.** blablabuild **[OPEN: rechtsvorm en KvK zoals blablabuild bij de KvK staat]** en de klant.
- **Scope.**
  - We testen alleen wat in de opdrachtbevestiging staat, binnen de afgesproken periode.
  - Diensten van derden (Supabase, Vercel, Stripe en dergelijke) testen we alleen binnen hun regels.
  - Geen overbelastingsaanvallen, en geen phishing of social engineering, tenzij apart afgesproken.
- **Toestemming en vrijwaring.** De klant verklaart dat hij de app en de systemen mag laten testen en vrijwaart ons voor claims van derden. Daarbij hoort de DAS-pentestwaiver.
- **Inspanning, geen garantie.** We doen ons best om lekken te vinden. Niemand kan garanderen dat alles gevonden wordt. Het rapport beschrijft wat getest is, wanneer, en wat buiten de check viel.
- **Aansprakelijkheid.** Maximaal het bedrag van de opdracht. Geen aansprakelijkheid voor indirecte schade, zoals gemiste omzet of gegevensverlies, die niet door opzet of grove schuld komt.
- **Geheimhouding.** Standaard geldt geheimhouding. Het rapport is alleen voor de klant. Zonder toestemming noemen we de klant nergens.
- **Persoonsgegevens.**
  - Er komt een verwerkersovereenkomst.
  - We bekijken zo min mogelijk echte gegevens.
  - We bewaren niets langer dan nodig.
- **Kritieke bevindingen.** We melden die dezelfde dag. Een eventuele meldplicht bij een datalek (AVG, 72 uur) ligt bij de klant.
- **Prijs en betaling.**
  - Vanaf €4.000 excl. btw, met een vaste prijs na de intake.
  - Inclusief één hertest binnen 3 maanden.
  - Repareren of herbouwen is een aparte opdracht.
  - Betaaltermijn 14 dagen. **[OPEN: deel vooraf, bijvoorbeeld 50% bij ondertekening?]**
- **Verplaatsen of annuleren.** **[OPEN: bijvoorbeeld kosteloos tot 5 werkdagen voor de start, daarna 50%.]**
- **Eigendom.**
  - Na betaling mag de klant het rapport vrij gebruiken, ook om het met klanten of de verzekeraar te delen.
  - Onze methode en tooling blijven van ons.
- **Recht.** Nederlands recht. Geschillen gaan naar de rechter in Amsterdam.

---

## Nog te regelen

- [ ] DAS-pentestwaiver afsluiten (€99)
- [ ] Verzekeraar schriftelijk laten bevestigen dat pentesten gedekt is, ook het misbruiken van lekken
- [ ] Rechtsvorm kiezen die op de opdrachtbevestiging komt
- [ ] Jurist laat dit document en de opdrachtbevestiging één keer nakijken
- [ ] Sjablonen maken: opdrachtbevestiging, toestemmingsformulier en verwerkersovereenkomst
- [ ] Besluiten over de **[OPEN]**-punten hierboven

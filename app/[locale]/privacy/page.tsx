import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import OpenCookieSettings from '@/components/OpenCookieSettings';

export const metadata = {
  title: 'Privacy Policy — blablabuild',
  description: 'Privacy policy van blablabuild.',
};

export default async function PrivacyPage() {
  const locale = await getLocale();
  const nl = locale !== 'en';

  return (
    <div className="min-h-screen w-full bg-[#0a0b0e] text-white">
      <div className="mx-auto w-full max-w-[760px] px-5 py-24 sm:px-8">
        <Link
          href="/"
          className="mb-12 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-white/50 transition-colors hover:text-white"
        >
          ← {nl ? 'Terug' : 'Back'}
        </Link>

        <h1 className="font-host text-3xl font-medium tracking-tight text-white md:text-4xl">
          {nl ? 'Privacybeleid' : 'Privacy Policy'}
        </h1>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.28em] text-white/40">
          {nl ? 'Laatst bijgewerkt: december 2026' : 'Last updated: December 2026'}
        </p>

        <div className="mt-10 space-y-8 font-host text-[15px] leading-relaxed text-white/75">
          <section>
            <h2 className="mb-3 font-host text-lg font-medium text-white">
              {nl ? '1. Wie zijn wij' : '1. Who we are'}
            </h2>
            <p>
              {nl
                ? 'blablabuild is een productstudio gevestigd in Amsterdam. Wij bouwen AI, data en digitale producten voor ondernemers en organisaties. Vragen over dit beleid? Stuur een e-mail naar '
                : 'blablabuild is a product studio based in Amsterdam. We build AI, data and digital products for founders and organisations. Questions about this policy? Email us at '}
              <a href="mailto:team@blablabuild.com" className="text-bla-lime underline underline-offset-2">
                team@blablabuild.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-host text-lg font-medium text-white">
              {nl ? '2. Welke gegevens we verzamelen' : '2. What data we collect'}
            </h2>
            <p>
              {nl
                ? 'We verzamelen alleen gegevens die je actief met ons deelt — zoals je naam, e-mailadres en projectomschrijving wanneer je contact opneemt via ons formulier of de AI-advies tool. We slaan geen gevoelige persoonsgegevens op.'
                : 'We only collect data you actively share with us — such as your name, email address and project description when you reach out via our form or AI advice tool. We do not store sensitive personal data.'}
            </p>
            <p className="mt-3">
              {nl
                ? 'Vraag je een gratis scan aan, dan leggen we ook je toestemming vast: het tijdstip, je IP-adres en de tekst waarmee je akkoord ging.'
                : 'If you request a free scan, we also record your consent: the time, your IP address and the text you agreed to.'}
            </p>
            <p className="mt-3">
              {nl
                ? 'Kom je binnen via een advertentie of via een persoonlijke link in een e-mail van ons, dan sturen we bij je aanvraag mee waar je vandaan kwam. Bij een advertentie is dat de campagne en het kliknummer van Google. Bij een persoonlijke link is dat een code die naar jouw contactgegevens in ons klantsysteem verwijst. Zo weten we met wie we al contact hadden en welke berichten werken.'
                : 'If you arrive through an ad or a personal link in an email from us, your request includes where you came from. For an ad, that is the campaign and Google’s click number. For a personal link, it is a code that points to your contact details in our customer system. This tells us who we were already in touch with and which messages work.'}
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-host text-lg font-medium text-white">
              {nl ? '3. Hoe we gegevens gebruiken' : '3. How we use data'}
            </h2>
            <p>
              {nl
                ? 'Jouw gegevens worden uitsluitend gebruikt om te reageren op jouw vraag, een scan uit te voeren die je aanvraagt, een gesprek te plannen en te zien welke van onze berichten en advertenties werken. We verkopen of verhuren geen gegevens aan derden.'
                : 'Your data is used solely to respond to your enquiry, run a scan you request, schedule a call and see which of our messages and ads work. We do not sell or rent data to third parties.'}
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-host text-lg font-medium text-white">
              {nl ? '4. Cookies en analytics' : '4. Cookies & analytics'}
            </h2>
            <p>
              {nl
                ? 'Wij gebruiken minimale analytics (geanonimiseerd) om te begrijpen hoe bezoekers onze site gebruiken. Er worden geen tracking-cookies geplaatst zonder jouw toestemming.'
                : 'We use minimal analytics (anonymised) to understand how visitors use our site. No tracking cookies are placed without your consent.'}
            </p>
            <p className="mt-3">
              {nl
                ? 'Waar je vandaan kwam, bewaren we alleen in je browser als je marketingcookies accepteert, en dan maximaal 90 dagen. Trek je die toestemming in, dan wissen we het meteen uit je browser. '
                : 'Where you came from is only kept in your browser if you accept marketing cookies, for up to 90 days. If you withdraw that consent, we delete it from your browser right away. '}
              <OpenCookieSettings className="text-bla-lime underline underline-offset-2">
                {nl ? 'Cookie-instellingen aanpassen' : 'Change cookie settings'}
              </OpenCookieSettings>
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-host text-lg font-medium text-white">
              {nl ? '5. Jouw rechten' : '5. Your rights'}
            </h2>
            <p>
              {nl
                ? 'Op grond van de AVG heb je het recht op inzage, correctie en verwijdering van jouw persoonsgegevens. Stuur een verzoek naar '
                : 'Under the GDPR you have the right to access, correct and delete your personal data. Send a request to '}
              <a href="mailto:team@blablabuild.com" className="text-bla-lime underline underline-offset-2">
                team@blablabuild.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

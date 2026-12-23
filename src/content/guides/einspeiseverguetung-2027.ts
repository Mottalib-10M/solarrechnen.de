import { defineGuide } from '../../lib/guide-types';
import { rechnePv } from '../../lib/engine/pv';
import { vergleich2027 } from '../../lib/engine/eeg2027';
import { AKTUELL } from '../../lib/engine/eeg';
import { P, EEG, DE, EN, STROMPREIS_CT } from '../../lib/fmt';
const KW100 = P.solarspitzen.begrenzung_bis_kw;

/**
 * Zwei Rechtsstände: EEG 2023 (Inbetriebnahme bis P.eeg.anwendbar_bis) und EEG 2027 in der Fassung der
 * Beschlussempfehlung des Ausschusses (BT-Drs. 21/9691 vom 09.12.2026, nicht in Kraft), die den Regierungsentwurf
 * (21/7867) ändert: keine Übergangszahlung mehr, sondern 20 Jahre Einspeisevergütung für Anlagen unter 20 kW.
 * Beispiele: Bundesmittel, Süd 30°, 4 000 kWh, Einspeisemenge aus dem Motor, Vergleich mit vergleich2027.
 */
const E = P.eeg2027;
const D = E.dach_satz_ct;
const start27 = new Date(Date.parse(P.eeg.anwendbar_bis) + 864e5).toISOString().slice(0, 10);
const jahr = (iso: string, d = 0) => String(Number(iso.slice(0, 4)) + d);
const tag = (iso: string, l: 'de' | 'en') => new Date(Date.parse(iso)).toLocaleDateString(l === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fall = (kwp: number) => { const r = rechnePv({ ort: null, kwp, neigung: 30, azimut: 0, verbrauchKwh: 4000, speicherKwh: 0, modus: 'teil', smartMeter: false, preisCt: STROMPREIS_CT, kostenEur: 15000 }); return { r, v: vergleich2027(kwp, r.einspeisung) }; };
const k6 = fall(6), k10 = fall(10), k15 = fall(15), k30 = fall(30);
const luecke = k10.v.satz26 - k10.v.satz27;
const vgJahre = P.eeg.dauer_jahre;
const KW = E.verguetung_unter_kw;
const STAND = '2026-12-23';

export default defineGuide({
  id: 'einspeiseverguetung-2027',
  group: 'recht',
  order: 62,
  mini: 'eeg2027',
  miniHref: 'einspeiseverguetung',
  related: ['einspeiseverguetung', 'solarspitzengesetz', 'nulleinspeisung', 'photovoltaik-lohnt-sich', 'stromspeicher-groesse'],
  sources: ['br_eeg2027', 'bt_eeg2027_ausschuss', 'bt_eeg2027', 'bt_kw46', 'bnetza_saetze', 'eeg_48', 'eeg_21', 'eeg_100'],
  de: {
    slug: 'einspeiseverguetung-2027',
    nav: 'Einspeisevergütung 2027',
    card: 'Geltendes EEG 2023 bis Jahresende, EEG 2027 in der Fassung des Bundestagsausschusses: 7 Cent für 20 Jahre unter 20 kW, Marktwert darüber.',
    title: 'Einspeisevergütung 2027: Entwurf gegen Recht von 2026',
    description: `Einspeisevergütung 2027 laut Ausschussfassung: ${DE.num(D['2027'])} Cent für ${E.verguetung_jahre} Jahre für Dachanlagen unter ${KW} kW, darüber nur der Marktwert. Was 2026 noch gilt, was sich ändert.`,
    h1: 'Einspeisevergütung 2027: was der Entwurf ändert und was 2026 noch gilt',
    intro: `Eine 10-kWp-Anlage, die bis zum ${tag(P.eeg.anwendbar_bis, 'de')} ans Netz geht, bekommt ${vgJahre} Jahre lang ${DE.ct(k10.v.satz26)} Einspeisevergütung, zusammen rund ${DE.eur(k10.v.summe26)}. Nach der Fassung des Bundestagsausschusses vom ${tag(E.datum, 'de')} erhielte dieselbe Anlage 2027 ${E.verguetung_jahre} Jahre lang ${DE.ct(k10.v.satz27)}, etwa ${DE.eur(k10.v.summe27)}.`,
    resume: `Für die Einspeisevergütung 2027 gibt es zwei Rechtsstände, die man auseinanderhalten muss. Geltendes Recht ist das EEG 2023: Wer eine Dachanlage bis zum ${tag(P.eeg.anwendbar_bis, 'de')} in Betrieb nimmt, bekommt ${vgJahre} Jahre lang den Satz seines Zeitraums, derzeit ${DE.ct(AKTUELL.teil[0])} bis ${EEG.grenzen_kw[0]} kWp bei Teileinspeisung. Das EEG 2027 ist beschlossen (Bundesrat, 18. Dezember 2026), aber noch nicht in Kraft. Der Ausschuss für Wirtschaft und Energie hat den Regierungsentwurf am ${tag(E.datum, 'de')} geändert (Bundestagsdrucksache ${E.drucksache}): Die befristete Übergangszahlung von 36 Monaten fällt weg. Neue Anlagen unter ${KW} kW behalten eine Einspeisevergütung für ${E.verguetung_jahre} Jahre, auf dem Dach ${DE.ct(D['2027'])} bei Inbetriebnahme ${jahr(start27)} und ${jahr(start27, 1)}, ${DE.ct(D['2029'])} ${jahr(start27, 2)} und ${DE.ct(D['2030'])} ${jahr(start27, 3)}. Anlagen ab ${KW} kW bekommen keinen festen Satz mehr, sondern höchstens den Marktwert oder eine Marktprämie über die Direktvermarktung. Für eine 10-kWp-Anlage im Bundesmittel heißt das rechnerisch ${DE.eur(k10.v.summe26)} Vergütung über ${vgJahre} Jahre nach heutigem Recht gegen ${DE.eur(k10.v.summe27)} nach der Ausschussfassung. Bestandsanlagen behalten ihr Recht.`,
    faqs: [
      { q: 'Bekommt meine Anlage von 2026 nach dem EEG 2027 weniger Geld?', a: `Nach dem Gesetzentwurf nicht. § 100 Abs. 1 EEG 2027 hält fest, dass für Anlagen mit Inbetriebnahme vor dem ${tag(start27, 'de')} das bisherige Recht weiter gilt, einschließlich der Übergangsregeln des EEG 2023. Ihr Satz bleibt also ${vgJahre} Jahre lang so, wie ihn die Bundesnetzagentur für Ihren Inbetriebnahmezeitraum veröffentlicht hat.` },
      { q: 'Wie hoch wäre die Einspeisevergütung für eine 10-kWp-Anlage 2027?', a: `Nach der Ausschussfassung ${DE.ct(k10.v.satz27)} für ${E.verguetung_jahre} Jahre, wenn die Anlage ausschließlich auf einem Gebäude sitzt: anzulegender Wert 8 Cent, davon geht in ${jahr(start27)} und ${jahr(start27, 1)} 1 Cent ab (§§ 48, 53 EEG 2027). Das sind ${DE.ct(luecke)} weniger als heute. Bei ${DE.num(k10.r.einspeisung)} kWh Einspeisung im Bundesmittel wären das gut ${DE.eur(k10.v.summe27 / E.verguetung_jahre)} im Jahr.` },
      { q: `Was gilt für Anlagen ab ${KW} kW?`, a: `Sie bekommen nach der Ausschussfassung keine feste Einspeisevergütung mehr. Bis unter ${E.marktwert_bis_kw} kW bleibt die Marktwertdurchleitung über den Netzbetreiber, also der Jahresmarktwert für Solarstrom, höchstens ${E.marktwert_max_ct} Cent je kWh, oder die unentgeltliche Abnahme. Von ${E.marktwert_bis_kw} bis unter ${E.unentgeltlich_unter_kw} kW bleibt nur die unentgeltliche Abnahme, ab ${E.unentgeltlich_unter_kw} kW muss der Strom direkt vermarktet werden. Den in der Regierungsfassung geplanten Direktvermarktungsbonus gibt es nicht mehr.` },
      { q: 'Lohnt es sich, die Anlage noch 2026 in Betrieb zu nehmen?', a: `Für kleine Dachanlagen ist der Abstand gering geworden: Eine 15-kWp-Anlage käme nach heutigem Recht auf etwa ${DE.eur(k15.v.summe26)} Vergütung über ${vgJahre} Jahre, nach der Ausschussfassung auf ${DE.eur(k15.v.summe27)}. Bei ${KW} kW und mehr fällt der feste Satz dagegen ganz weg. Maßgeblich ist das Datum der Inbetriebnahme, nicht der Kauf. Ein Termin kurz vor Jahresende ist riskant, wenn Zählersetzung oder Netzanschluss sich verzögern.` },
      { q: 'Gibt es 2027 eine Einspeisevergütung für ein Balkonkraftwerk?', a: `Nein. Nach § 21 Abs. 1 Satz 2 EEG 2027 können neue Steckersolargeräte bis ${DE.num(P.balkon.max_wp)} Watt Modulleistung und ${DE.num(P.balkon.max_va)} Voltampere keine Einspeisevergütung beanspruchen. Ihr Überschuss darf weiter unentgeltlich ins Netz fließen. Das ändert für sie wenig, denn schon heute wird ein Balkonkraftwerk nicht vergütet und rechnet sich über den gesparten Netzstrom.` },
      { q: 'Kommt mit dem EEG 2027 eine strengere Einspeisegrenze?', a: `Ja, nach der Ausschussfassung von § 9 EEG 2027. Neue Dachanlagen unter ${KW} kW, deren Strom nicht direkt vermarktet wird, speisen höchstens ${DE.pct(E.kappung_anteil)} ihrer Leistung ein, bis ein Smart Meter steuert; heute sind es ${DE.pct(P.solarspitzen.begrenzung_anteil)}. Dachanlagen von ${E.kappung_dauerhaft_ab_kw} bis unter ${KW100} kW bleiben dauerhaft bei ${DE.pct(E.kappung_anteil)}, auch mit Smart Meter. Nulleinspeiseanlagen und Steckersolargeräte sind ausgenommen. Ein Speicher wird damit wertvoller.` },
    ],
    body: (h) => `
<h2>Zwei Rechtsstände nebeneinander</h2>
<p>Wer im Herbst ${jahr(P.eeg.anwendbar_bis)} eine Dachanlage plant, rechnet mit zwei Gesetzen. Das eine gilt: Das EEG 2023 garantiert jeder Anlage, die bis zum ${h.date(P.eeg.anwendbar_bis)} in Betrieb geht, die Einspeisevergütung ihres Zeitraums (${h.src('eeg_21', '§ 21 EEG')}, ${h.src('eeg_48', '§ 48 EEG')}) für ${h.num(vgJahre)} Jahre ab Inbetriebnahme, verlängert bis zum 31. Dezember des letzten dieser Jahre (§ 25 EEG). Das andere ist beschlossen, aber noch nicht in Kraft: Der ${h.src('bt_eeg2027', 'Regierungsentwurf zum EEG 2027')} liegt dem Bundestag seit dem ${h.date(E.entwurf_datum)} vor, der Ausschuss für Wirtschaft und Energie hat ihn mit seiner ${h.src('bt_eeg2027_ausschuss', 'Beschlussempfehlung')} vom ${h.date(E.datum)} in wichtigen Punkten geändert. Das Gesetz soll am ${h.date(start27)} in Kraft treten. Diese Seite rechnet mit dem geltenden Recht und stellt die Ausschussfassung daneben, nie an dessen Stelle.</p>

<p><strong>Stand ${tag(STAND, 'de')}:</strong> Das EEG 2027 ist beschlossen. Das vom Bundestag beschlossene Gesetz hat am 18. Dezember 2026 den Bundesrat passiert (${h.src('br_eeg2027', 'BundesratKOMPAKT, 1071. Sitzung, TOP 58')}). Der Bundesrat nennt für Anlagen bis 20 Kilowatt 20 Jahre Förderung mit 7 Cent je kWh bei Installation 2027 und 2028, 6,5 Cent 2029 und 6 Cent 2030, ab 2031 den Marktwert; für Anlagen zwischen 21 und 50 Kilowatt gilt der Marktwert schon ab 2027. Das deckt sich mit der Ausschussfassung, nach der diese Seite die Paragrafen zitiert. Maßgeblich bleibt der Text im Bundesgesetzblatt; ob er verkündet ist und ob die EU-Kommission die Beihilfe genehmigt hat, haben wir an diesem Tag nicht geprüft. Das geltende EEG ist nach dem ${h.src('bt_kw46', 'Textarchiv des Bundestages')} nur bis zum ${tag(P.eeg.anwendbar_bis, 'de')} genehmigt.</p>
<h2>Welche Einspeisevergütung bis Jahresende gilt</h2>
<p>Für Inbetriebnahmen vom ${h.date(AKTUELL.von)} bis ${h.date(AKTUELL.bis)} veröffentlicht die ${h.src('bnetza_saetze', 'Bundesnetzagentur')} bei Teileinspeisung ${h.ct(AKTUELL.teil[0])} für die ersten ${h.num(EEG.grenzen_kw[0])} kW, ${h.ct(AKTUELL.teil[1])} für den Teil bis ${h.num(EEG.grenzen_kw[1])} kW und ${h.ct(AKTUELL.teil[2])} darüber. Die Sätze sinken jedes halbe Jahr um ${h.pct(P.eeg.degression_halbjahr)}. Ohne Smart Meter gilt die Einspeisegrenze aus dem ${h.a('solarspitzengesetz', 'Solarspitzengesetz')}, mit Smart Meter entfällt die Vergütung bei negativen Preisen. Beides ist in der Rechnung unten enthalten.</p>

<h2>Was die Ausschussfassung für Neuanlagen vorsieht</h2>
<p>Der Regierungsentwurf wollte die feste Vergütung für Neuanlagen abschaffen und kleinen Anlagen nur eine befristete Übergangszahlung für 36 Monate lassen. Der Ausschuss verfolgt diese Übergangszahlung nicht weiter. Stattdessen bleibt für neue Anlagen unter ${h.num(KW)} kW mit Inbetriebnahme vor dem ${h.date(E.verguetung_inbetrieb_vor)} eine Einspeisevergütung für ${h.num(E.verguetung_jahre)} Jahre (§ 21 Abs. 1 und § 25 EEG 2027). Für Anlagen ausschließlich auf einem Gebäude gilt nach der Begründung zu § 53 ein fester Satz über die ganze Laufzeit:</p>
${h.table(['Inbetriebnahme', 'Dachanlage unter ' + h.num(KW) + ' kW', 'Dauer'], [
  [`${jahr(start27)} und ${jahr(start27, 1)}`, h.ct(D['2027']), `${h.num(E.verguetung_jahre)} Jahre`],
  [`${jahr(start27, 2)}`, h.ct(D['2029']), `${h.num(E.verguetung_jahre)} Jahre`],
  [`${jahr(start27, 3)}`, h.ct(D['2030']), `${h.num(E.verguetung_jahre)} Jahre`],
  [`ab ${jahr(E.verguetung_inbetrieb_vor)}`, `Marktwert, höchstens ${h.num(E.marktwert_max_ct)} ct`, `${h.num(E.verguetung_jahre)} Jahre`],
], `Beschlussempfehlung des Ausschusses, Drucksache ${E.drucksache}, Begründung zu § 53 EEG 2027; Sätze vom Bundesrat am 18.12.2026 bestätigt. Noch nicht in Kraft.`, ['l', 'r', 'r'])}
<p>Andere Anlagen unter ${h.num(KW)} kW, etwa auf einer Freifläche, bekommen ${h.ct(E.sonstige_satz_ct)} (anzulegender Wert ${h.ct(E.anzulegend_ct)} minus 0,4 Cent). Ab ${h.num(KW)} kW gibt es keinen festen Satz mehr: Bis unter ${h.num(E.marktwert_bis_kw)} kW nimmt der Netzbetreiber den Strom zum Jahresmarktwert ab, höchstens ${h.num(E.marktwert_max_ct)} Cent je kWh, oder unentgeltlich; von ${h.num(E.marktwert_bis_kw)} bis unter ${h.num(E.unentgeltlich_unter_kw)} kW nur noch unentgeltlich; ab ${h.num(E.unentgeltlich_unter_kw)} kW bleibt die Direktvermarktung. Der im Regierungsentwurf geplante Direktvermarktungsbonus ist gestrichen. Wer eine Dachanlage unter ${h.num(KW)} kW bis Ende ${jahr(start27, 1)} in die Direktvermarktung gibt, rechnet dort mit einem anzulegenden Wert von 8 Cent, kann danach aber nicht mehr in die Einspeisevergütung zurück.</p>

<h2>Der Vergleich in Euro</h2>
<p>Die Tabelle rechnet beide Wege für Anlagen im Bundesmittel, Süd 30°, Haushalt mit 4 000 kWh, beide über ${h.num(vgJahre)} Jahre. Für ${jahr(start27)} gilt der Satz der Ausschussfassung für Dachanlagen. Die Einspeisemenge ist die heutige, die strengere Kappung ist nicht abgezogen.</p>
${h.table(['Anlage', 'Einspeisung/Jahr', `Satz ${jahr(P.eeg.anwendbar_bis)}`, `Summe ${vgJahre} Jahre`, `Satz ${jahr(start27)}`, `Summe ${E.verguetung_jahre} Jahre`], [
  ['6 kWp', `${h.num(k6.r.einspeisung)} kWh`, h.ct(k6.v.satz26), h.eur(k6.v.summe26), h.ct(k6.v.satz27), h.eur(k6.v.summe27)],
  ['10 kWp', `${h.num(k10.r.einspeisung)} kWh`, h.ct(k10.v.satz26), h.eur(k10.v.summe26), h.ct(k10.v.satz27), h.eur(k10.v.summe27)],
  ['15 kWp', `${h.num(k15.r.einspeisung)} kWh`, h.ct(k15.v.satz26), h.eur(k15.v.summe26), h.ct(k15.v.satz27), h.eur(k15.v.summe27)],
  ['30 kWp', `${h.num(k30.r.einspeisung)} kWh`, h.ct(k30.v.satz26), h.eur(k30.v.summe26), 'Marktwert', '–'],
], `Ohne Zinsen, ohne Preisänderung. ${jahr(start27)}: Ausschussfassung, Dachanlage; ab ${h.num(KW)} kW kein fester Satz.`, ['l', 'r', 'r', 'r', 'r', 'r'])}
<p>Für Anlagen unter ${h.num(KW)} kW ist der Abstand klein geworden: ${h.ct(luecke)} bei 10 kWp. Den größeren Teil des Nutzens liefert ohnehin der selbst verbrauchte Strom: Dieselbe Anlage spart bei ${h.num(STROMPREIS_CT, 1)} ct/kWh rund ${h.eur(k10.r.ersparnisJahr)} im Jahr, unabhängig vom Gesetz. Härter trifft es Anlagen ab ${h.num(KW)} kW, die nur noch den Marktwert erhalten; für sie zählen hoher Eigenverbrauch und ein Speicher mehr als bisher.</p>

<h2>Weitere Punkte</h2>
<ul>
<li><strong>Kappung:</strong> neue Dachanlagen unter ${h.num(KW)} kW ohne Direktvermarktung speisen höchstens ${h.pct(E.kappung_anteil)} ihrer Leistung ein, bis ein Smart Meter steuert; von ${h.num(E.kappung_dauerhaft_ab_kw)} bis unter ${KW100} kW dauerhaft ${h.pct(E.kappung_anteil)}, auch mit Smart Meter (§ 9 Abs. 2 und 2b in der Fassung des Ausschusses).</li>
<li><strong>Messtechnik:</strong> Nach dem Regierungsentwurf soll der Rollout intelligenter Messsysteme schon Erzeugungsanlagen ab mehr als ${h.num(E.smgw_ab_kw)} kW erfassen.</li>
<li><strong>Negative Preise:</strong> Die Nullstellung der Zahlung bei negativen Preisen wird fortgeführt.</li>
<li><strong>Nulleinspeisung:</strong> Anlagen ohne Einspeisung werden von den technischen Vorgaben des § 9 Abs. 2 befreit, müssen aber weiter ins Marktstammdatenregister; mehr dazu unter ${h.a('nulleinspeisung', 'Nulleinspeisung')}.</li>
</ul>

<h2>Wie Sie mit der Unsicherheit planen</h2>
<p>Für eine Entscheidung im Jahr ${jahr(P.eeg.anwendbar_bis)} zählt nur, was bis zur Inbetriebnahme sicher ist. Wer bis zum ${h.date(P.eeg.anwendbar_bis)} anschließt, plant nach heutigem Recht; das EEG 2027 betrifft diese Anlage nach seinem § 100 nicht. Wer erst ${jahr(start27)} anschließen kann, rechnet am besten vorsichtig: unter ${h.num(KW)} kW mit dem Satz der Ausschussfassung, darüber ohne festen Satz. Rechnet sich die Anlage so, ist sie auch mit einem späteren Vermarktungserlös sicher. Den heutigen Satz für Ihre Größe zeigt der ${h.a('einspeiseverguetung', 'Einspeisevergütungsrechner')}.</p>`,
  },
  en: {
    slug: 'feed-in-tariff-2027',
    nav: 'Feed-in tariff 2027',
    card: 'Current EEG 2023 until year end, EEG 2027 as amended by the Bundestag committee: 7 cents for 20 years below 20 kW, market value above.',
    title: 'Feed-in Tariff 2027 Germany: the Draft vs. the 2026 Rules',
    description: `Feed-in tariff 2027 in Germany as amended by the committee: ${EN.num(D['2027'], 1)} cents for ${E.verguetung_jahre} years below ${KW} kW on roofs, market value above that. What applies in 2026.`,
    h1: 'Feed-in tariff 2027: what the draft changes and what applies in 2026',
    intro: `A 10 kWp system connected by ${tag(P.eeg.anwendbar_bis, 'en')} receives a feed-in tariff of ${EN.ct(k10.v.satz26)} for ${vgJahre} years, about ${EN.eur(k10.v.summe26)} in total. Under the Bundestag committee version of ${tag(E.datum, 'en')}, the same system connected in 2027 would get ${EN.ct(k10.v.satz27)} for ${E.verguetung_jahre} years, about ${EN.eur(k10.v.summe27)}.`,
    resume: `For the feed-in tariff (Einspeisevergütung) in 2027 there are two legal states to keep apart. The law in force is the EEG 2023: a rooftop system commissioned by ${tag(P.eeg.anwendbar_bis, 'en')} receives the rate of its period for ${vgJahre} years, currently ${EN.ct(AKTUELL.teil[0])} up to ${EEG.grenzen_kw[0]} kWp with surplus feed-in. The EEG 2027 has been passed (Bundesrat, 18 December 2026) but is not yet in force. On ${tag(E.datum, 'en')} the Committee on Economic Affairs and Energy amended the government draft (Bundestag printed paper ${E.drucksache}): the 36-month transition payment is dropped. New systems below ${KW} kW keep a feed-in tariff for ${E.verguetung_jahre} years, on a roof ${EN.ct(D['2027'])} if commissioned in ${jahr(start27)} or ${jahr(start27, 1)}, ${EN.ct(D['2029'])} in ${jahr(start27, 2)} and ${EN.ct(D['2030'])} in ${jahr(start27, 3)}. Systems of ${KW} kW and more get no fixed rate, only the market value at most or a market premium through direct marketing. For a 10 kWp system on the national average, that means ${EN.eur(k10.v.summe26)} over ${vgJahre} years under current law against ${EN.eur(k10.v.summe27)} under the committee version. Existing systems keep their rules.`,
    faqs: [
      { q: 'Will my system from 2026 earn less under the EEG 2027?', a: `Not under the bill. Section 100(1) EEG 2027 states that systems commissioned before ${tag(start27, 'en')} stay under the previous law, including the transitional rules of the EEG 2023. Your rate therefore stays for ${vgJahre} years exactly as the Federal Network Agency published it for your commissioning period.` },
      { q: 'How much would the 2027 feed-in tariff be for 10 kWp?', a: `Under the committee version, ${EN.ct(k10.v.satz27)} for ${E.verguetung_jahre} years if the system sits only on a building: a reference value of 8 cents, less 1 cent in ${jahr(start27)} and ${jahr(start27, 1)} (sections 48 and 53 EEG 2027). That is ${EN.ct(luecke)} less than today. With ${EN.num(k10.r.einspeisung)} kWh exported on the national average, that is a little over ${EN.eur(k10.v.summe27 / E.verguetung_jahre)} a year.` },
      { q: `What applies to systems of ${KW} kW and more?`, a: `Under the committee version they get no fixed feed-in tariff. Below ${E.marktwert_bis_kw} kW the grid operator can still take the power at the annual market value for solar, at most ${E.marktwert_max_ct} cents per kWh (Marktwertdurchleitung), or unpaid. From ${E.marktwert_bis_kw} to below ${E.unentgeltlich_unter_kw} kW only unpaid acceptance remains, and from ${E.unentgeltlich_unter_kw} kW the power must be sold through direct marketing. The direct marketing bonus planned in the government draft has been dropped.` },
      { q: 'Is it worth commissioning my system before the end of 2026?', a: `For small rooftop systems the gap has become small: a 15 kWp system would earn about ${EN.eur(k15.v.summe26)} over ${vgJahre} years under current law, against ${EN.eur(k15.v.summe27)} under the committee version. At ${KW} kW and above, the fixed rate disappears altogether. What counts is the commissioning date, not the purchase. A slot just before year end is risky if the meter change or grid connection slips.` },
      { q: 'Is there a 2027 feed-in tariff for balcony solar?', a: `No. Under section 21(1) sentence 2 EEG 2027, new plug-in solar devices up to ${EN.num(P.balkon.max_wp)} watts of panels and ${EN.num(P.balkon.max_va)} volt-amperes cannot claim a feed-in tariff. Their surplus may still flow into the grid unpaid. Little changes for them, because a balcony kit is not paid today either and earns its keep through the grid power it saves.` },
      { q: 'Does the EEG 2027 bring a stricter export limit?', a: `Yes, under the committee version of section 9 EEG 2027. New rooftop systems below ${KW} kW whose power is not sold through direct marketing export at most ${EN.pct(E.kappung_anteil)} of their capacity until a smart meter controls them; today the limit is ${EN.pct(P.solarspitzen.begrenzung_anteil)}. Rooftop systems from ${E.kappung_dauerhaft_ab_kw} to below ${KW100} kW stay at ${EN.pct(E.kappung_anteil)} permanently, even with a smart meter. Zero-export systems and plug-in solar are exempt. A battery becomes more valuable as a result.` },
    ],
    body: (h) => `
<h2>Two legal states side by side</h2>
<p>Anyone planning a rooftop system in autumn ${jahr(P.eeg.anwendbar_bis)} is working with two laws. One is in force: the EEG 2023 guarantees every system commissioned by ${h.date(P.eeg.anwendbar_bis)} the feed-in tariff of its period (${h.src('eeg_21', 'section 21 EEG')}, ${h.src('eeg_48', 'section 48 EEG')}) for ${h.num(vgJahre)} years from commissioning, extended to 31 December of the last of those years (section 25 EEG). The other has been passed but is not yet in force: the ${h.src('bt_eeg2027', 'government draft of the EEG 2027')} has been before the Bundestag since ${h.date(E.entwurf_datum)}, and the Committee on Economic Affairs and Energy changed it on key points in its ${h.src('bt_eeg2027_ausschuss', 'recommendation')} of ${h.date(E.datum)}. The law is meant to take effect on ${h.date(start27)}. This page calculates with current law and sets the committee version beside it, never in its place.</p>

<p><strong>As of ${tag(STAND, 'en')}:</strong> the EEG 2027 has been passed. The law adopted by the Bundestag cleared the Bundesrat on 18 December 2026 (${h.src('br_eeg2027', 'BundesratKOMPAKT, 1071st session, item 58')}). The Bundesrat gives, for systems up to 20 kilowatts, 20 years of support at 7 cents per kWh if installed in 2027 or 2028, 6.5 cents in 2029 and 6 cents in 2030, then the market value from 2031; between 21 and 50 kilowatts the market value applies from 2027. That matches the committee version, from which this page quotes the sections. The text in the Federal Law Gazette remains decisive; we did not check on that day whether it has been promulgated or whether the European Commission has approved the aid. According to the ${h.src('bt_kw46', 'Bundestag text archive')}, the current EEG is approved only until ${tag(P.eeg.anwendbar_bis, 'en')}.</p>
<h2>Which feed-in tariff applies until the end of the year</h2>
<p>For systems commissioned from ${h.date(AKTUELL.von)} to ${h.date(AKTUELL.bis)}, the ${h.src('bnetza_saetze', 'Federal Network Agency')} publishes, for surplus feed-in, ${h.ct(AKTUELL.teil[0])} for the first ${h.num(EEG.grenzen_kw[0])} kW, ${h.ct(AKTUELL.teil[1])} for the part up to ${h.num(EEG.grenzen_kw[1])} kW and ${h.ct(AKTUELL.teil[2])} above that. Rates fall by ${h.pct(P.eeg.degression_halbjahr)} every six months. Without a smart meter, the export limit of the ${h.a('solarspitzengesetz', 'solar peak law')} applies; with one, payment stops at negative prices. Both are included in the figures below.</p>

<h2>What the committee version provides for new systems</h2>
<p>The government draft wanted to abolish the fixed tariff for new systems and leave small systems only a temporary transition payment for 36 months. The committee has dropped that transition payment. Instead, new systems below ${h.num(KW)} kW commissioned before ${h.date(E.verguetung_inbetrieb_vor)} keep a feed-in tariff for ${h.num(E.verguetung_jahre)} years (sections 21(1) and 25 EEG 2027). For systems only on a building, the notes on section 53 set one rate for the whole term:</p>
${h.table(['Commissioned', 'Rooftop below ' + h.num(KW) + ' kW', 'Duration'], [
  [`${jahr(start27)} and ${jahr(start27, 1)}`, h.ct(D['2027']), `${h.num(E.verguetung_jahre)} years`],
  [`${jahr(start27, 2)}`, h.ct(D['2029']), `${h.num(E.verguetung_jahre)} years`],
  [`${jahr(start27, 3)}`, h.ct(D['2030']), `${h.num(E.verguetung_jahre)} years`],
  [`from ${jahr(E.verguetung_inbetrieb_vor)}`, `market value, at most ${h.num(E.marktwert_max_ct)} ct`, `${h.num(E.verguetung_jahre)} years`],
], `Committee recommendation, printed paper ${E.drucksache}, notes on section 53 EEG 2027; rates confirmed by the Bundesrat on 18 December 2026. Not yet in force.`, ['l', 'r', 'r'])}
<p>Other systems below ${h.num(KW)} kW, such as ground-mounted ones, get ${h.ct(E.sonstige_satz_ct)} (reference value ${h.ct(E.anzulegend_ct)} less 0.4 cents). From ${h.num(KW)} kW there is no fixed rate: below ${h.num(E.marktwert_bis_kw)} kW the grid operator takes the power at the annual market value, at most ${h.num(E.marktwert_max_ct)} cents per kWh, or unpaid; from ${h.num(E.marktwert_bis_kw)} to below ${h.num(E.unentgeltlich_unter_kw)} kW only unpaid; from ${h.num(E.unentgeltlich_unter_kw)} kW direct marketing remains. The direct marketing bonus planned in the government draft is gone. A rooftop system below ${h.num(KW)} kW that moves to direct marketing by the end of ${jahr(start27, 1)} works with a reference value of 8 cents there, but cannot return to the feed-in tariff afterwards.</p>

<h2>The comparison in euros</h2>
<p>The table works out both routes on the national average, south 30°, for a household using 4,000 kWh, both over ${h.num(vgJahre)} years. For ${jahr(start27)} the committee version's rooftop rate applies. Export volume is today's; the stricter cap is not deducted.</p>
${h.table(['System', 'Export/year', `Rate ${jahr(P.eeg.anwendbar_bis)}`, `Total ${vgJahre} years`, `Rate ${jahr(start27)}`, `Total ${E.verguetung_jahre} years`], [
  ['6 kWp', `${h.num(k6.r.einspeisung)} kWh`, h.ct(k6.v.satz26), h.eur(k6.v.summe26), h.ct(k6.v.satz27), h.eur(k6.v.summe27)],
  ['10 kWp', `${h.num(k10.r.einspeisung)} kWh`, h.ct(k10.v.satz26), h.eur(k10.v.summe26), h.ct(k10.v.satz27), h.eur(k10.v.summe27)],
  ['15 kWp', `${h.num(k15.r.einspeisung)} kWh`, h.ct(k15.v.satz26), h.eur(k15.v.summe26), h.ct(k15.v.satz27), h.eur(k15.v.summe27)],
  ['30 kWp', `${h.num(k30.r.einspeisung)} kWh`, h.ct(k30.v.satz26), h.eur(k30.v.summe26), 'market value', '–'],
], `No interest, no price change. ${jahr(start27)}: committee version, rooftop; from ${h.num(KW)} kW no fixed rate.`, ['l', 'r', 'r', 'r', 'r', 'r'])}
<p>Below ${h.num(KW)} kW the gap has become small: ${h.ct(luecke)} at 10 kWp. Most of the benefit comes from self-used power anyway: at ${h.num(STROMPREIS_CT, 1)} ct/kWh the same system saves about ${h.eur(k10.r.ersparnisJahr)} a year, whatever the law says. Systems of ${h.num(KW)} kW and more are hit harder, as they only get the market value; for them high self-consumption and a battery matter more than before.</p>

<h2>Other points</h2>
<ul>
<li><strong>Cap:</strong> new rooftop systems below ${h.num(KW)} kW without direct marketing export at most ${h.pct(E.kappung_anteil)} of their capacity until a smart meter controls them; from ${h.num(E.kappung_dauerhaft_ab_kw)} to below ${KW100} kW permanently ${h.pct(E.kappung_anteil)}, even with a smart meter (section 9(2) and (2b) as amended by the committee).</li>
<li><strong>Metering:</strong> under the government draft, the smart meter rollout would cover generators above ${h.num(E.smgw_ab_kw)} kW.</li>
<li><strong>Negative prices:</strong> zero payment at negative prices continues.</li>
<li><strong>Zero export:</strong> systems without export are freed from the technical requirements of section 9(2) but must still be entered in the Market Master Data Register; more under ${h.a('nulleinspeisung', 'zero export')}.</li>
</ul>

<h2>How to plan around the uncertainty</h2>
<p>For a decision in ${jahr(P.eeg.anwendbar_bis)}, only what is certain by commissioning counts. If you connect by ${h.date(P.eeg.anwendbar_bis)}, plan under current law; by its section 100, the EEG 2027 does not affect that system. If you can only connect in ${jahr(start27)}, calculate cautiously: below ${h.num(KW)} kW with the committee version's rate, above that with no fixed rate. If the system pays on that basis, it is safe with any later marketing income too. Today's rate for your size is in the ${h.a('einspeiseverguetung', 'feed-in tariff calculator')}.</p>`,
  },
});

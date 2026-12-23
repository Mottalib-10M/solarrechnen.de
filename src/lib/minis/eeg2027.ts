import { T, eur, ct, type L } from './_kit';
import { pv } from './_calc';
import { vergleich2027 } from '../engine/eeg2027';
import { P } from '../engine/params';
export default (l: L) => ({
  title: T(l, 'Inbetriebnahme 2026 oder 2027: was die Ausschussfassung ändern würde', 'Commissioning in 2026 or 2027: what the committee version would change'),
  cta: T(l, 'Einspeisevergütung 2026 rechnen', 'Work out the 2026 tariff'),
  inputs: [{ id: 'kwp', label: T(l, 'Anlagenleistung', 'System size'), def: 10, unit: 'kWp', max: 99, decimals: 1 }, { id: 'vb', label: T(l, 'Stromverbrauch im Jahr', 'Annual consumption'), def: 4000, unit: 'kWh', max: 100000 }],
  run: ({ kwp, vb }: Record<string, number>) => { const r = pv({ kwp, vb }); const v = vergleich2027(kwp, r.einspeisung);
    return { head: [T(l, `Vergütung 2026, ${v.jahre} Jahre`, `Payment 2026, ${v.jahre} years`), eur(v.summe26, l)], rows: [[T(l, 'Satz bei Inbetriebnahme 2026', 'Rate if commissioned in 2026'), ct(v.satz26, l)], [T(l, 'Ausschussfassung 2027: Satz', 'Committee version 2027: rate'), v.berechtigt ? ct(v.satz27, l) : T(l, `keiner (Marktwert, höchstens ${P.eeg2027.marktwert_max_ct} ct)`, `none (market value, at most ${P.eeg2027.marktwert_max_ct} ct)`)], [T(l, `Ausschussfassung 2027: Summe ${v.jahre} Jahre`, `Committee version 2027: total for ${v.jahre} years`), v.berechtigt ? eur(v.summe27, l) : '–']] as [string, string][], note: T(l, `Beschlossen (Bundesrat, 18.12.2026), noch nicht in Kraft; Sätze nach der Beschlussempfehlung des Bundestagsausschusses, Drucksache ${P.eeg2027.drucksache}. Dachanlagen unter ${P.eeg2027.verguetung_unter_kw} kW: anzulegender Wert 8 Cent minus 1 Cent (§§ 48, 53).`, `Passed (Bundesrat, 18 December 2026), not yet in force; rates as in the Bundestag committee recommendation, printed paper ${P.eeg2027.drucksache}. Rooftop systems below ${P.eeg2027.verguetung_unter_kw} kW: reference value 8 cents less 1 cent (ss. 48 and 53).`) }; },
});

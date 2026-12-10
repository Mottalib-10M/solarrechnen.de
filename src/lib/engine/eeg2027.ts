/**
 * EEG 2027 in der Fassung der Beschlussempfehlung des Ausschusses (BT-Drs. 21/9691 vom 09.12.2026, nicht in Kraft):
 * Einspeisevergütung für 20 Jahre nur für neue Anlagen unter 20 kW; Dachanlage mit Inbetriebnahme 2027: 7 ct
 * (P.eeg2027.dach_satz_ct). Ab 20 kW keine feste Vergütung mehr (Marktwertdurchleitung oder Direktvermarktung),
 * deshalb summe27 = 0 und berechtigt = false. Nur zum Vergleich in einem Ratgeber, nie im Rechner als geltendes Recht.
 */
import { P } from './params';
import { AKTUELL, mischsatz } from './eeg';
export function vergleich2027(kwp: number, einspeisungKwh: number) {
  const satz26 = mischsatz(AKTUELL, kwp, 'teil');
  const summe26 = einspeisungKwh * satz26 / 100 * P.eeg.dauer_jahre;
  const berechtigt = kwp < P.eeg2027.verguetung_unter_kw; // Dachanlage, Inbetriebnahme 2027
  const satz27 = berechtigt ? P.eeg2027.dach_satz_ct['2027'] : 0;
  const summe27 = einspeisungKwh * satz27 / 100 * P.eeg2027.verguetung_jahre;
  return { satz26, summe26, satz27, summe27, berechtigt, jahre: P.eeg2027.verguetung_jahre };
}

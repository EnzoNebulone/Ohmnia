import type { ComponentType } from "react";
import type { LabProps } from "./kit";
import { LabDecibels, LabFormes, LabLogique, LabSinus } from "./s13";
import { LabMinuterie, LabRC, LabRCCarre } from "./s14";
import { LabBobine, LabDecoupage, LabTransfo, LabWheeler } from "./s15";
import { LabDiode, LabEcreteur, LabRedresseur, LabRoueLibre } from "./s16";
import { LabAM, LabFiltreRC, LabLC, LabPhaseur, LabPoste } from "./s17";
import { LabLED, LabMarquage, LabPortiere, LabSonde, LabVaEtVient } from "./s19";
import { LabBoucle, LabDiff, LabEmetteurCommun, LabInter, LabPnp, LabPushPull, LabRegimes, LabRegulateur, LabSourceCourant, LabSuiveur } from "./n2";
import { LabCmos, LabChargeur, LabFetLoi, LabFetMli, LabFetSc, LabFetVcr, LabJfetSource, LabJfetSuiveur, LabPontH } from "./n3";
import { LabCasque, LabComparateur, LabGain, LabLigne, LabMasse, LabMixage, LabOscillateur, LabStabilite, LabTonalite, LabVumetre } from "./n4";
import { LabAmperemetre, LabCircuit, LabPiles, LabPrefixes } from "./s11";
import { LabAssoc, LabDiviseur, LabOhm, LabSource, LabThevenin, LabTesteurPile, LabVoltmetre, LabZener } from "./s12";

/** Les mini-labos des leçons, par identifiant. */
export const LABS: Record<string, ComponentType<LabProps>> = {
  circuit: LabCircuit,
  piles: LabPiles,
  amperemetre: LabAmperemetre,
  prefixes: LabPrefixes,
  ohm: LabOhm,
  assoc: LabAssoc,
  diviseur: LabDiviseur,
  voltmetre: LabVoltmetre,
  source: LabSource,
  thevenin: LabThevenin,
  zener: LabZener,
  "testeur-pile": LabTesteurPile,
  sinus: LabSinus,
  db: LabDecibels,
  formes: LabFormes,
  logique: LabLogique,
  rc: LabRC,
  "rc-carre": LabRCCarre,
  minuterie: LabMinuterie,
  bobine: LabBobine,
  wheeler: LabWheeler,
  transfo: LabTransfo,
  decoupage: LabDecoupage,
  diode: LabDiode,
  redresseur: LabRedresseur,
  ecreteur: LabEcreteur,
  "roue-libre": LabRoueLibre,
  "filtre-rc": LabFiltreRC,
  phaseur: LabPhaseur,
  lc: LabLC,
  am: LabAM,
  poste: LabPoste,
  portiere: LabPortiere,
  "va-et-vient": LabVaEtVient,
  led: LabLED,
  marquage: LabMarquage,
  sonde: LabSonde,
  // Niveau 2 · l'ampli à transistors
  "bjt-regimes": LabRegimes,
  "bjt-inter": LabInter,
  "bjt-pnp": LabPnp,
  "bjt-suiveur": LabSuiveur,
  "bjt-source": LabSourceCourant,
  "bjt-ec": LabEmetteurCommun,
  "bjt-diff": LabDiff,
  pushpull: LabPushPull,
  "contre-reaction": LabBoucle,
  regulateur: LabRegulateur,
  // Niveau 3 · la radio nomade, à FET
  "fet-loi": LabFetLoi,
  "jfet-suiveur": LabJfetSuiveur,
  "jfet-source": LabJfetSource,
  "fet-sc": LabFetSc,
  "fet-vcr": LabFetVcr,
  "fet-mli": LabFetMli,
  cmos: LabCmos,
  "pont-h": LabPontH,
  chargeur: LabChargeur,
  // Niveau 4 · le studio de la radio, à AOP
  "aop-comparateur": LabComparateur,
  "aop-gain": LabGain,
  "aop-mixage": LabMixage,
  "aop-ligne": LabLigne,
  "aop-masse": LabMasse,
  "aop-casque": LabCasque,
  "aop-tonalite": LabTonalite,
  "aop-vumetre": LabVumetre,
  "aop-oscillateur": LabOscillateur,
  "aop-stabilite": LabStabilite,
};

/** Petits constructeurs pour écrire les fiches sans répéter la structure des blocs. */
import type { Bloc } from "../cours";

export const p = (text: string): Bloc => ({ kind: "p", text });
export const f = (text: string, legende?: string): Bloc => ({ kind: "formule", text, legende });
export const ex = (title: string, ...steps: string[]): Bloc => ({ kind: "exemple", title, steps });
export const att = (text: string): Bloc => ({ kind: "attention", text });
export const li = (...items: string[]): Bloc => ({ kind: "liste", items });
export const sch = (id: string, legende?: string): Bloc => ({ kind: "schema", id, legende });
export const tip = (text: string): Bloc => ({ kind: "astuce", text });
/** Question de contrôle : la première option donnée est la bonne, l'ordre affiché est fixé par answer. */
export const chk = (question: string, options: string[], answer: number, explain: string): Bloc => ({ kind: "check", question, options, answer, explain });

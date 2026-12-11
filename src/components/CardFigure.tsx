"use client";

import { useSyncExternalStore } from "react";
import { Schema } from "./schemas";
import { Fig } from "./schemas/td";
import type { DefiDef } from "@/engine/defi";
import { DEFI_SCHEMA, coursSchemaOf, defiFigOf } from "./cardFigures";

/** Vrai une fois dans le navigateur : les courbes calculées (sinus…) diffèrent d'un chiffre entre serveur et navigateur. */
const useClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/** La figure d'une section de cours : grise tant que la section n'est pas finie, en couleur ensuite. */
export function CoursVisual({ level, ch, done }: { level: number; ch: number; done: boolean }) {
  const id = coursSchemaOf(level, ch);
  const client = useClient();
  if (!id) return null;
  return <span className={`card-sch card-fig${done ? " is-done" : " is-grey"}`}>{client && <Schema id={id} />}</span>;
}

/** Le schéma façon TD d'une question du défi (c'est l'énoncé, il reste visible). */
export function DefiVisual({ d }: { d: DefiDef }) {
  const fig = defiFigOf(d);
  const client = useClient();
  const id = fig ? null : DEFI_SCHEMA[d.kinds[0]] ?? DEFI_SCHEMA[d.id];
  if (!fig && !id) return null;
  return <span className="card-sch card-fig is-done">{client && (fig ? <Fig fig={{ ...fig, legende: undefined }} /> : <Schema id={id!} />)}</span>;
}

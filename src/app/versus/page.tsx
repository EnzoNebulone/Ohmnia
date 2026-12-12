import { VersusArene } from "@/components/versus/Versus";
import { Garde } from "@/components/Garde";

export const metadata = { title: "Versus · Ohmnia" };

export default function Versus() {
  return <Garde partie="versus"><VersusArene /></Garde>;
}

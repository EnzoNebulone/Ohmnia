import { parseMission, type Mission } from "@/engine/mission";
import veilleuse from "./missions/veilleuse.json";
import temoin from "./missions/temoin.json";
import usb from "./missions/usb.json";
import escalier from "./missions/escalier.json";

export { CHAPITRES, FICHES, QUIZ } from "./cours";

export const MISSIONS: Mission[] = [veilleuse, temoin, usb, escalier].map(parseMission);

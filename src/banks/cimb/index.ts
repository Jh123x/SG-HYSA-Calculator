import { Bank } from "@/banks/core/bank";
import { CimbFastSaverAccount } from "./account/fastsaver";
import { CimbStarSaverAccount } from "./account/starsaver";
import { CimbInfo } from "./info";

export class CimbBank extends Bank {
  readonly info = new CimbInfo();
  readonly accounts = [new CimbFastSaverAccount(), new CimbStarSaverAccount()];
}

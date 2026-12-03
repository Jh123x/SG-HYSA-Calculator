import { Bank } from "@/banks/core/bank";
import { HsbcEgaAccount } from "./account/everyday-global";
import { HsbcInfo } from "./info";

export class HsbcBank extends Bank {
  readonly info = new HsbcInfo();
  readonly accounts = [new HsbcEgaAccount()];
}

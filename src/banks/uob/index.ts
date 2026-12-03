import { Bank } from "@/banks/core/bank";
import { UobOneAccount } from "./account/one";
import { UobInfo } from "./info";

export class UobBank extends Bank {
  readonly info = new UobInfo();
  readonly accounts = [new UobOneAccount()];
}

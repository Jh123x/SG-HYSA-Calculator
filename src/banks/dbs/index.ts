import { Bank } from "@/banks/core/bank";
import { DbsMultiplierAccount } from "./account/multiplier";
import { PosbSavingsAccount } from "./account/posb-savings";
import { DbsInfo } from "./info";

export class DbsBank extends Bank {
  readonly info = new DbsInfo();
  readonly accounts = [new DbsMultiplierAccount(), new PosbSavingsAccount()];
}

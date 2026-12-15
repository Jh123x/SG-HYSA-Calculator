import { Bank } from "@/banks/core/bank";
import { RhbHighYieldSavingsPlusAccount } from "./account/high-yield-savings-plus";
import { RhbInfo } from "./info";

export class RhbBank extends Bank {
  readonly info = new RhbInfo();
  readonly accounts = [new RhbHighYieldSavingsPlusAccount()];
}

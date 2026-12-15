import { Bank } from "@/banks/core/bank";
import { HlfPremiumSaverAccount } from "./account/premium-saver";
import { HongLeongFinanceInfo } from "./info";

export class HongLeongFinance extends Bank {
  readonly info = new HongLeongFinanceInfo();
  readonly accounts = [new HlfPremiumSaverAccount()];
}

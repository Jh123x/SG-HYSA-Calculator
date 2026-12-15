import { Bank } from "@/banks/core/bank";
import { SingFinanceGoSaversAccount } from "./account/gosavers";
import { SingFinanceInfo } from "./info";

export class SingFinanceBank extends Bank {
  readonly info = new SingFinanceInfo();
  readonly accounts = [new SingFinanceGoSaversAccount()];
}

import { Bank } from "@/banks/core/bank";
import { SingapuraFinanceVividSavingsAccount } from "./account/vivid-savings";
import { SingapuraFinanceInfo } from "./info";

export class SingapuraFinance extends Bank {
  readonly info = new SingapuraFinanceInfo();
  readonly accounts = [new SingapuraFinanceVividSavingsAccount()];
}

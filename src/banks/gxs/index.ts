import { Bank } from "@/banks/core/bank";
import { GxsSavingsAccount } from "./account/savings";
import { GxsInfo } from "./info";

export class GxsBank extends Bank {
  readonly info = new GxsInfo();
  readonly accounts = [new GxsSavingsAccount()];
}

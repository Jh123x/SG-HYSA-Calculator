import { Bank } from "@/banks/core/bank";
import { MariSavingsAccount } from "./account/savings";
import { MaribankInfo } from "./info";

export class Maribank extends Bank {
  readonly info = new MaribankInfo();
  readonly accounts = [new MariSavingsAccount()];
}

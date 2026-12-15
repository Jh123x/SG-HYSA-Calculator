import { Bank } from "@/banks/core/bank";
import { HlBankISavingsAccount } from "./account/isavings";
import { HlBankInfo } from "./info";

export class HlBank extends Bank {
  readonly info = new HlBankInfo();
  readonly accounts = [new HlBankISavingsAccount()];
}

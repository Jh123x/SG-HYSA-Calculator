import { Bank } from "@/banks/core/bank";
import { Ocbc360Account } from "./account/360";
import { OcbcSavingsAccount } from "./account/savings";
import { OcbcInfo } from "./info";

export class OcbcBank extends Bank {
  readonly info = new OcbcInfo();
  readonly accounts = [new Ocbc360Account(), new OcbcSavingsAccount()];
}

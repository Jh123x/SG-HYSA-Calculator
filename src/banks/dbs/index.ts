import { Bank } from "../core/bank";
import { DbsMultiplierAccount } from "./account/multiplier";
import { DbsInfo } from "./info";

export class DbsBank extends Bank {
  readonly info = new DbsInfo();
  readonly accounts = [new DbsMultiplierAccount()];
}

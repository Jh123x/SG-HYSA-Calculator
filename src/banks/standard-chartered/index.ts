import { Bank } from "@/banks/core/bank";
import { StandardCharteredBonusSaverAccount } from "./account/bonus-saver";
import { StandardCharteredInfo } from "./info";

export class StandardCharteredBank extends Bank {
  readonly info = new StandardCharteredInfo();
  readonly accounts = [new StandardCharteredBonusSaverAccount()];
}

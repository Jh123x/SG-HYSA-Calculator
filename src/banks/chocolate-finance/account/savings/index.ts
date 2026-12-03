import { Account } from "../../../core/account";
import { ChocolateFinanceHistory } from "./history";
import { ChocolateFinanceInfo } from "./info";

export class ChocolateFinanceAccount extends Account {
  readonly info = new ChocolateFinanceInfo();
  readonly history = new ChocolateFinanceHistory().snapshots;
}

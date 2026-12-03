import { Account } from "../../../core/account";
import { StandardCharteredBonusSaverHistory } from "./history";
import { StandardCharteredBonusSaverInfo } from "./info";

export class StandardCharteredBonusSaverAccount extends Account {
  readonly info = new StandardCharteredBonusSaverInfo();
  readonly history = new StandardCharteredBonusSaverHistory().snapshots;
}

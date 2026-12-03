import { Account } from "../../../core/account";
import { deriveCurrentFromHistory } from "../../../core/current_rate";
import { NewProfile } from "../../../../types/profile";
import { MaribankHistory } from "./history";
import { MariSavingsInfo } from "./info";

export class MariSavingsAccount extends Account {
  readonly history = new MaribankHistory().snapshots;
  readonly info: MariSavingsInfo;

  constructor() {
    super();
    const { interestFn } = deriveCurrentFromHistory(this.history);
    const baseRate = interestFn(NewProfile({ Savings: 10000 }))
      .toYearlyPercent()
      .toFixed(2);
    this.info = new MariSavingsInfo(baseRate);
  }
}

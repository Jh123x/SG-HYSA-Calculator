import { Account } from "../../../core/account";
import { CitiInterestBoosterHistory } from "./history";
import { CitiInterestBoosterInfo } from "./info";

export class CitiInterestBoosterAccount extends Account {
  readonly info = new CitiInterestBoosterInfo();
  readonly history = new CitiInterestBoosterHistory().snapshots;
}

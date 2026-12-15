import { Account } from "@/banks/core/account";
import { RhbHighYieldSavingsPlusHistory } from "./history";
import { RhbHighYieldSavingsPlusInfo } from "./info";

export class RhbHighYieldSavingsPlusAccount extends Account {
  readonly info = new RhbHighYieldSavingsPlusInfo();
  readonly history = new RhbHighYieldSavingsPlusHistory().snapshots;
}

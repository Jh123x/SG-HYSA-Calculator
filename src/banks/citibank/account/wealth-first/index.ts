import { Account } from "../../../core/account";
import { CitiWealthFirstHistory } from "./history";
import { CitiWealthFirstInfo } from "./info";

export class CitiWealthFirstAccount extends Account {
  readonly info = new CitiWealthFirstInfo();
  readonly history = new CitiWealthFirstHistory().snapshots;
}

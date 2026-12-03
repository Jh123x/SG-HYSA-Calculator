import { Account } from "../../../core/account";
import { HsbcEgaHistory } from "./history";
import { HsbcEgaInfo } from "./info";

export class HsbcEgaAccount extends Account {
  readonly info = new HsbcEgaInfo();
  readonly history = new HsbcEgaHistory().snapshots;
}

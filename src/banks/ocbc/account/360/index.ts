import { Account } from "../../../core/account";
import { Ocbc360History } from "./history";
import { Ocbc360Info } from "./info";

export class Ocbc360Account extends Account {
  readonly info = new Ocbc360Info();
  readonly history = new Ocbc360History().snapshots;
}

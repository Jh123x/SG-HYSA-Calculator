import { Account } from "@/banks/core/account";
import { UobStashHistory } from "./history";
import { UobStashInfo } from "./info";

export class UobStashAccount extends Account {
  readonly info = new UobStashInfo();
  readonly history = new UobStashHistory().snapshots;
}

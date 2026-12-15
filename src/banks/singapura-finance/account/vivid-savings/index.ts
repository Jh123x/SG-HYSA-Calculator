import { Account } from "@/banks/core/account";
import { SingapuraFinanceVividSavingsHistory } from "./history";
import { SingapuraFinanceVividSavingsInfo } from "./info";

export class SingapuraFinanceVividSavingsAccount extends Account {
  readonly info = new SingapuraFinanceVividSavingsInfo();
  readonly history = new SingapuraFinanceVividSavingsHistory().snapshots;
}

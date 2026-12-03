import { NonBankProvider } from "@/banks/core/non_bank_provider";
import { ChocolateFinanceAccount } from "./account/savings";
import { ChocolateFinanceInfo } from "./info";

export class ChocolateFinance extends NonBankProvider {
  readonly info = new ChocolateFinanceInfo();
  readonly accounts = [new ChocolateFinanceAccount()];
}

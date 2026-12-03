import type { BankInfo } from "./bank_info";
import { FinancialInstitution } from "./financial_institution";
import type { MasRegistration } from "./mas_registration";

/** A MAS-regulated bank. Its MAS registration is mandatory. */
export abstract class Bank extends FinancialInstitution {
  abstract override readonly info: BankInfo;

  override get mas(): MasRegistration {
    return this.info.mas;
  }
}

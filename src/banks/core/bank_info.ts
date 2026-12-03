import { InstitutionInfo, type InstitutionInfoInit } from "./institution_info";
import {
  MasRegistration,
  type MasRegistrationInit,
} from "./mas_registration";

export interface BankInfoInit extends InstitutionInfoInit {
  mas: MasRegistrationInit;
}

/** Institution details for a MAS-regulated bank. */
export class BankInfo extends InstitutionInfo {
  readonly mas: MasRegistration;

  constructor({ mas, ...institution }: BankInfoInit) {
    super(institution);
    this.mas = new MasRegistration(mas);
  }
}

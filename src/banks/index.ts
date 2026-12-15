import { BankRegistry } from "./core/registry";
import { BocBank } from "./boc";
import { ChocolateFinance } from "./chocolate-finance";
import { CimbBank } from "./cimb";
import { Citibank } from "./citibank";
import { DbsBank } from "./dbs";
import { GxsBank } from "./gxs";
import { HlBank } from "./hl-bank";
import { HongLeongFinance } from "./hong-leong-finance";
import { HsbcBank } from "./hsbc";
import { Maribank } from "./maribank";
import { Maybank } from "./maybank";
import { OcbcBank } from "./ocbc";
import { RhbBank } from "./rhb";
import { SingapuraFinance } from "./singapura-finance";
import { SingFinanceBank } from "./singfinance";
import { StandardCharteredBank } from "./standard-chartered";
import { TrustBank } from "./trust";
import { UobBank } from "./uob";

export { Account } from "./core/account";
export { AccountInfo } from "./core/account_info";
export { Bank } from "./core/bank";
export { BankInfo } from "./core/bank_info";
export { deriveCurrentFromHistory } from "./core/current_rate";
export type { DerivedCurrent } from "./core/current_rate";
export { FinancialInstitution } from "./core/financial_institution";
export { InstitutionInfo } from "./core/institution_info";
export { MasRegistration } from "./core/mas_registration";
export { NonBankProvider } from "./core/non_bank_provider";
export { RateSnapshot } from "./core/rate_snapshot";
export { BankRegistry } from "./core/registry";

/**
 * The single bank/account registry for the app.
 *
 * Construction order is the display order used by every consumer (rate cards,
 * comparison charts, optimizer tie-breaks, sitemap). Keep it matching the
 * historical account order so existing UI and generated data stay stable.
 */
export const bankRegistry = new BankRegistry([
  new UobBank(),
  new OcbcBank(),
  new Maribank(),
  new StandardCharteredBank(),
  new TrustBank(),
  new DbsBank(),
  new GxsBank(),
  new ChocolateFinance(),
  new BocBank(),
  new Maybank(),
  new Citibank(),
  new HsbcBank(),
  new CimbBank(),
  new RhbBank(),
  new HlBank(),
  new HongLeongFinance(),
  new SingFinanceBank(),
  new SingapuraFinance(),
]);

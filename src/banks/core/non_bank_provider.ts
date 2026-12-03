import { FinancialInstitution } from "./financial_institution";

/**
 * A provider whose product is not a bank deposit (e.g. Chocolate Finance).
 *
 * It has no MAS banking licence, so `mas` stays undefined and its products
 * render with the "Not a bank" badge.
 */
export abstract class NonBankProvider extends FinancialInstitution {}

import { RateSnapshot } from "./history";
import type { MasRegistration } from "./mas";


export interface BankData {
  /** Human-readable display name (e.g. "UOB One Account") */
  name: string;
  /** Official product page URL */
  url: string;
  /** Plain-text remarks (no JSX — see module docstring for conventions) */
  remarks: string;
  /** Chronologically sorted rate snapshots (oldest first) */
  history: RateSnapshot[];
  /** Profile factors that affect this bank's interest rate (auto-derived) */
  factors?: string[];
  /**
   * MAS Financial Institutions Directory registration. Undefined for
   * products offered by providers that are not MAS-regulated banks.
   */
  mas?: MasRegistration;
}

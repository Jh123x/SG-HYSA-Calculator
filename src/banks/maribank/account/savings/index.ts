import { Account } from "@/banks/core/account";
import { deriveCurrentFromHistory } from "@/banks/core/current_rate";
import { NewProfile } from "@/types/profile";
import { MaribankHistory } from "./history";
import { MariSavingsInfo } from "./info";

export class MariSavingsAccount extends Account {
  readonly history = new MaribankHistory().snapshots;
  readonly info: MariSavingsInfo;

  constructor() {
    super();
    const { interestFn } = deriveCurrentFromHistory(this.history);
    const yearlyPercent = (profile: ReturnType<typeof NewProfile>) =>
      interestFn(profile).toYearlyPercent();
    const baseRate = yearlyPercent(NewProfile({ Savings: 10000 }));
    const salaryRate = yearlyPercent(
      NewProfile({ Savings: 10000, Salary: 500 }),
    );
    const shopeeVipRate = yearlyPercent(
      NewProfile({ Savings: 10000, IsShopeeVip: true }),
    );
    const maxRate = yearlyPercent(
      NewProfile({ Savings: 10000, Salary: 500, IsShopeeVip: true }),
    );
    this.info = new MariSavingsInfo({
      baseRate: baseRate.toFixed(2),
      salaryBonus: (salaryRate - baseRate).toFixed(2),
      shopeeVipBonus: (shopeeVipRate - baseRate).toFixed(2),
      maxRate: maxRate.toFixed(2),
    });
  }
}

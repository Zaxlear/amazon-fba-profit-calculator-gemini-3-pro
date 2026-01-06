export type CurrencyType = 'USD' | 'CNY';

export interface MoneyInput {
    usd: number;
    cny: number;
    primaryCurrency: CurrencyType;
}

export interface PrePurchaseInput {
    unitCost: MoneyInput;
    quantity: number;
    shippingPerUnit: MoneyInput;
}

export interface DuringSaleInput {
    sellingPrice: MoneyInput;
    dailySales: number;
    salesDays: number;

    advertisingMode: 'budget' | 'percentage';
    dailyAdBudget?: MoneyInput;
    adPercentage?: number;

    referralFeeRate: number;
    fbaFeePerUnit: MoneyInput;
    monthlyStorageFee: MoneyInput;
}

export interface AfterSaleInput {
    returnRate: number;
    resellableRate: number;
}

export interface SettingsInput {
    exchangeRate: number;
}

export interface FBACalculatorInput {
    prePurchase: PrePurchaseInput;
    duringSale: DuringSaleInput;
    afterSale: AfterSaleInput;
    settings: SettingsInput;
}

export interface Money {
    usd: number;
    cny: number;
}

export interface Summary {
    totalRevenue: Money;
    totalCost: Money;
    grossProfit: Money;
    grossProfitMargin: number;
    netProfit: Money;
    netProfitMargin: number;
    profitPerUnit: Money;
    roi: number;
    breakEvenDays: number;
}

export interface CostBreakdown {
    purchaseCost: Money;
    shippingCost: Money;
    advertisingCost: Money;
    referralFee: Money;
    fbaFee: Money;
    storageFee: Money;
    returnProcessingFee: Money;
    unsellableDisposalFee: Money;
    returnLoss: Money;
}

export interface IntermediateValues {
    totalSalesQuantity: number;
    storageCoefficient: number;
    actualStorageFeePerUnit: Money;
    returnQuantity: number;
    resellableQuantity: number;
    unsellableQuantity: number;
    returnProcessingFeePerUnit: Money;
}

export interface FBACalculationResult {
    summary: Summary;
    costBreakdown: CostBreakdown;
    intermediateValues: IntermediateValues;
}

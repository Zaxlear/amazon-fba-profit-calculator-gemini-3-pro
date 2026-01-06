from typing import Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime

class MoneyInput(BaseModel):
    usd: float
    cny: float
    primaryCurrency: Literal['USD', 'CNY']

class PrePurchaseInput(BaseModel):
    unitCost: MoneyInput
    quantity: int
    shippingPerUnit: MoneyInput

class DuringSaleInput(BaseModel):
    sellingPrice: MoneyInput
    dailySales: float
    salesDays: int
    
    advertisingMode: Literal['budget', 'percentage']
    dailyAdBudget: Optional[MoneyInput] = None
    adPercentage: Optional[float] = None
    
    referralFeeRate: float
    fbaFeePerUnit: MoneyInput
    monthlyStorageFee: MoneyInput

class AfterSaleInput(BaseModel):
    returnRate: float
    resellableRate: float

class SettingsInput(BaseModel):
    exchangeRate: float

class FBACalculatorInput(BaseModel):
    prePurchase: PrePurchaseInput
    duringSale: DuringSaleInput
    afterSale: AfterSaleInput
    settings: SettingsInput

class Money(BaseModel):
    usd: float
    cny: float

class Summary(BaseModel):
    totalRevenue: Money
    totalCost: Money
    grossProfit: Money
    grossProfitMargin: float
    netProfit: Money
    netProfitMargin: float
    profitPerUnit: Money
    roi: float
    breakEvenDays: float

class CostBreakdown(BaseModel):
    purchaseCost: Money
    shippingCost: Money
    advertisingCost: Money
    referralFee: Money
    fbaFee: Money
    storageFee: Money
    returnProcessingFee: Money
    unsellableDisposalFee: Money
    returnLoss: Money

class IntermediateValues(BaseModel):
    totalSalesQuantity: float
    storageCoefficient: float
    actualStorageFeePerUnit: Money
    returnQuantity: float
    resellableQuantity: float
    unsellableQuantity: float
    returnProcessingFeePerUnit: Money

class FBACalculationResult(BaseModel):
    summary: Summary
    costBreakdown: CostBreakdown
    intermediateValues: IntermediateValues

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    data: FBACalculatorInput

class ProjectCreate(ProjectBase):
    parent_id: Optional[int] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    data: Optional[FBACalculatorInput] = None

class ProjectResponse(ProjectBase):
    id: int
    branch_path: str
    parent_id: Optional[int]
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

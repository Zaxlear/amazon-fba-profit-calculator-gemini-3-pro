from decimal import Decimal, ROUND_HALF_UP
from backend.models.schemas import FBACalculatorInput, FBACalculationResult, Money, Summary, CostBreakdown, IntermediateValues

def to_decimal(value: float) -> Decimal:
    return Decimal(str(value))

def create_money(usd: Decimal, exchange_rate: Decimal) -> Money:
    cny = usd * exchange_rate
    return Money(
        usd=float(usd.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        cny=float(cny.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
    )

def calculate_fba_profit(input_data: FBACalculatorInput) -> FBACalculationResult:
    # ===== Base Values =====
    exchange_rate = to_decimal(input_data.settings.exchangeRate)
    
    unit_cost_usd = to_decimal(input_data.prePurchase.unitCost.usd)
    quantity = to_decimal(input_data.prePurchase.quantity)
    shipping_per_unit_usd = to_decimal(input_data.prePurchase.shippingPerUnit.usd)
    
    selling_price_usd = to_decimal(input_data.duringSale.sellingPrice.usd)
    daily_sales = to_decimal(input_data.duringSale.dailySales)
    sales_days = to_decimal(input_data.duringSale.salesDays)
    referral_fee_rate = to_decimal(input_data.duringSale.referralFeeRate) / Decimal("100")
    fba_fee_per_unit_usd = to_decimal(input_data.duringSale.fbaFeePerUnit.usd)
    monthly_storage_fee_usd = to_decimal(input_data.duringSale.monthlyStorageFee.usd)
    
    return_rate = to_decimal(input_data.afterSale.returnRate) / Decimal("100")
    resellable_rate = to_decimal(input_data.afterSale.resellableRate) / Decimal("100")
    
    # ===== Pre-purchase Costs =====
    purchase_cost_usd = unit_cost_usd * quantity
    shipping_cost_usd = shipping_per_unit_usd * quantity
    total_pre_cost_usd = purchase_cost_usd + shipping_cost_usd
    
    # ===== During Sale Calculation =====
    planned_sales = daily_sales * sales_days
    actual_sales_quantity = min(quantity, planned_sales)
    
    # Revenue
    total_revenue_usd = selling_price_usd * actual_sales_quantity
    
    # Advertising
    if input_data.duringSale.advertisingMode == 'budget':
        daily_ad_budget_usd = to_decimal(input_data.duringSale.dailyAdBudget.usd)
        advertising_cost_usd = daily_ad_budget_usd * sales_days
    else:
        ad_percentage = to_decimal(input_data.duringSale.adPercentage)
        advertising_cost_usd = total_revenue_usd * (ad_percentage / Decimal("100"))
        
    # Referral Fee
    referral_fee_per_unit_usd = selling_price_usd * referral_fee_rate
    total_referral_fee_usd = referral_fee_per_unit_usd * actual_sales_quantity
    
    # FBA Fee
    total_fba_fee_usd = fba_fee_per_unit_usd * actual_sales_quantity
    
    # Storage Fee
    avg_storage_days = sales_days / Decimal("2")
    storage_coefficient = avg_storage_days / Decimal("30")
    actual_storage_fee_per_unit_usd = monthly_storage_fee_usd * storage_coefficient
    total_storage_fee_usd = actual_storage_fee_per_unit_usd * actual_sales_quantity
    
    # ===== After Sale Calculation =====
    return_quantity = actual_sales_quantity * return_rate
    
    # Return Processing Fee
    # min(selling_price * referral_fee_rate * 0.20, 5.0)
    return_processing_fee_per_unit_usd = min(referral_fee_per_unit_usd * Decimal("0.20"), Decimal("5.0"))
    total_return_processing_fee_usd = return_processing_fee_per_unit_usd * return_quantity
    
    # Classification
    resellable_quantity = return_quantity * resellable_rate
    unsellable_quantity = return_quantity * (Decimal("1") - resellable_rate)
    
    # Unsellable Disposal Fee
    unsellable_disposal_fee_usd = fba_fee_per_unit_usd * unsellable_quantity
    
    # Return Loss (Cost of unsellable goods)
    return_loss_usd = (unit_cost_usd + shipping_per_unit_usd) * unsellable_quantity
    
    # ===== Profit Summary =====
    # Total Costs Summary
    total_cost_usd = (
        total_pre_cost_usd +
        advertising_cost_usd +
        total_referral_fee_usd +
        total_fba_fee_usd +
        total_storage_fee_usd +
        total_return_processing_fee_usd +
        unsellable_disposal_fee_usd +
        return_loss_usd
    )
    
    # Adjust for refunded referral fee
    refunded_referral_fee_usd = referral_fee_per_unit_usd * return_quantity
    actual_total_cost_usd = total_cost_usd - refunded_referral_fee_usd
    
    # Net Profit
    net_profit_usd = total_revenue_usd - actual_total_cost_usd
    
    # Margins and ROI
    net_profit_margin = (net_profit_usd / total_revenue_usd * Decimal("100")) if total_revenue_usd > 0 else Decimal("0")
    profit_per_unit_usd = net_profit_usd / actual_sales_quantity if actual_sales_quantity > 0 else Decimal("0")
    
    total_investment_usd = purchase_cost_usd + shipping_cost_usd + advertising_cost_usd
    roi = (net_profit_usd / total_investment_usd * Decimal("100")) if total_investment_usd > 0 else Decimal("0")
    
    daily_profit_usd = net_profit_usd / sales_days if sales_days > 0 else Decimal("0")
    break_even_days = total_investment_usd / daily_profit_usd if daily_profit_usd > 0 else Decimal("0")
    if daily_profit_usd <= 0:
        break_even_days = Decimal("999999") # Infinite/Never

    # Gross Profit (Revenue - COGS - FBA - Referral) often simplified, but here using Net Profit mainly.
    # Let's define Gross Profit as Revenue - Direct Costs (Pre-purchase + FBA + Referral + Storage)
    # Excluding Ads and Returns for Gross? Or maybe just Revenue - COGS?
    # Spec doesn't strictly define Gross vs Net logic difference other than standard.
    # Let's use: Gross Profit = Revenue - (Purchase + Shipping + FBA + Referral + Storage)
    gross_costs_usd = (
        purchase_cost_usd + 
        shipping_cost_usd + 
        total_fba_fee_usd + 
        total_referral_fee_usd + 
        total_storage_fee_usd
    )
    gross_profit_usd = total_revenue_usd - gross_costs_usd
    gross_profit_margin = (gross_profit_usd / total_revenue_usd * Decimal("100")) if total_revenue_usd > 0 else Decimal("0")
    
    return FBACalculationResult(
        summary=Summary(
            totalRevenue=create_money(total_revenue_usd, exchange_rate),
            totalCost=create_money(actual_total_cost_usd, exchange_rate),
            grossProfit=create_money(gross_profit_usd, exchange_rate),
            grossProfitMargin=float(gross_profit_margin),
            netProfit=create_money(net_profit_usd, exchange_rate),
            netProfitMargin=float(net_profit_margin),
            profitPerUnit=create_money(profit_per_unit_usd, exchange_rate),
            roi=float(roi),
            breakEvenDays=float(break_even_days)
        ),
        costBreakdown=CostBreakdown(
            purchaseCost=create_money(purchase_cost_usd, exchange_rate),
            shippingCost=create_money(shipping_cost_usd, exchange_rate),
            advertisingCost=create_money(advertising_cost_usd, exchange_rate),
            referralFee=create_money(total_referral_fee_usd, exchange_rate),
            fbaFee=create_money(total_fba_fee_usd, exchange_rate),
            storageFee=create_money(total_storage_fee_usd, exchange_rate),
            returnProcessingFee=create_money(total_return_processing_fee_usd, exchange_rate),
            unsellableDisposalFee=create_money(unsellable_disposal_fee_usd, exchange_rate),
            returnLoss=create_money(return_loss_usd, exchange_rate)
        ),
        intermediateValues=IntermediateValues(
            totalSalesQuantity=float(actual_sales_quantity),
            storageCoefficient=float(storage_coefficient),
            actualStorageFeePerUnit=create_money(actual_storage_fee_per_unit_usd, exchange_rate),
            returnQuantity=float(return_quantity),
            resellableQuantity=float(resellable_quantity),
            unsellableQuantity=float(unsellable_quantity),
            returnProcessingFeePerUnit=create_money(return_processing_fee_per_unit_usd, exchange_rate)
        )
    )

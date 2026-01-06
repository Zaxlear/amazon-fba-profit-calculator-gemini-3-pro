import sys
import os

# Add the project root to sys.path to allow importing backend modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from backend.services.calculator import calculate_fba_profit
from backend.models.schemas import FBACalculatorInput

def test_fba_calculation():
    """
    Test case from GEMINI_CODE_DEV_SPEC.md
    """
    print("Running FBA Calculation Test...")
    
    input_data = FBACalculatorInput(
        prePurchase={
            "unitCost": {"usd": 10.00, "cny": 72.50, "primaryCurrency": "USD"},
            "quantity": 100,
            "shippingPerUnit": {"usd": 2.00, "cny": 14.50, "primaryCurrency": "USD"}
        },
        duringSale={
            "sellingPrice": {"usd": 29.99, "cny": 217.43, "primaryCurrency": "USD"},
            "dailySales": 5,
            "salesDays": 20,
            "advertisingMode": "percentage",
            "adPercentage": 10,
            "referralFeeRate": 15,
            "fbaFeePerUnit": {"usd": 4.50, "cny": 32.63, "primaryCurrency": "USD"},
            "monthlyStorageFee": {"usd": 0.50, "cny": 3.63, "primaryCurrency": "USD"}
        },
        afterSale={
            "returnRate": 5,
            "resellableRate": 80
        },
        settings={
            "exchangeRate": 7.25
        }
    )
    
    result = calculate_fba_profit(input_data)
    
    # Verification
    print("\n--- Summary ---")
    print(f"Total Revenue: ${result.summary.totalRevenue.usd}")
    print(f"Net Profit: ${result.summary.netProfit.usd}")
    print(f"Net Profit Margin: {result.summary.netProfitMargin}%")
    print(f"ROI: {result.summary.roi}%")
    
    # Assertions from spec
    # Total Revenue = 29.99 * 100 = 2999.00
    assert abs(result.summary.totalRevenue.usd - 2999.00) < 0.01, f"Expected Revenue 2999.00, got {result.summary.totalRevenue.usd}"
    
    # Storage Coefficient check
    # Sales Days = 20 -> Avg Storage = 10 -> Coeff = 10/30 = 0.3333...
    print(f"Storage Coefficient: {result.intermediateValues.storageCoefficient}")
    assert abs(result.intermediateValues.storageCoefficient - 0.3333) < 0.01, f"Expected Coeff ~0.33, got {result.intermediateValues.storageCoefficient}"
    
    print("\n✅ Test Passed Successfully!")

if __name__ == "__main__":
    try:
        test_fba_calculation()
    except AssertionError as e:
        print(f"\n❌ Test Failed: {e}")
    except Exception as e:
        print(f"\n❌ An error occurred: {e}")
        import traceback
        traceback.print_exc()

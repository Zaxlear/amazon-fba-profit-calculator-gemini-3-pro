import { create } from 'zustand';
import axios from 'axios';
import type { FBACalculatorInput, FBACalculationResult, PrePurchaseInput, DuringSaleInput, AfterSaleInput, SettingsInput } from '../types';

interface AppState {
    input: FBACalculatorInput;
    result: FBACalculationResult | null;
    loading: boolean;
    error: string | null;

    setInput: (input: FBACalculatorInput) => void;
    updatePrePurchase: (data: Partial<PrePurchaseInput>) => void;
    updateDuringSale: (data: Partial<DuringSaleInput>) => void;
    updateAfterSale: (data: Partial<AfterSaleInput>) => void;
    updateSettings: (data: Partial<SettingsInput>) => void;

    sysCalculate: () => Promise<void>;
}

// Initial Default Values
const initialInput: FBACalculatorInput = {
    prePurchase: {
        unitCost: { usd: 10, cny: 72.5, primaryCurrency: 'USD' },
        quantity: 100,
        shippingPerUnit: { usd: 2, cny: 14.5, primaryCurrency: 'USD' },
    },
    duringSale: {
        sellingPrice: { usd: 29.99, cny: 217.43, primaryCurrency: 'USD' },
        dailySales: 5,
        salesDays: 30, // Default to 30 days
        advertisingMode: 'percentage',
        adPercentage: 10,
        dailyAdBudget: { usd: 5, cny: 36.25, primaryCurrency: 'USD' }, // Fallback default
        referralFeeRate: 15, // 15%
        fbaFeePerUnit: { usd: 4.50, cny: 32.63, primaryCurrency: 'USD' },
        monthlyStorageFee: { usd: 0.50, cny: 3.63, primaryCurrency: 'USD' },
    },
    afterSale: {
        returnRate: 5, // 5%
        resellableRate: 80, // 80%
    },
    settings: {
        exchangeRate: 7.25,
    },
};

export const useStore = create<AppState>((set, get) => ({
    input: initialInput,
    result: null,
    loading: false,
    error: null,

    setInput: (input) => set({ input }),

    updatePrePurchase: (data) => set((state) => ({
        input: { ...state.input, prePurchase: { ...state.input.prePurchase, ...data } }
    })),

    updateDuringSale: (data) => set((state) => ({
        input: { ...state.input, duringSale: { ...state.input.duringSale, ...data } }
    })),

    updateAfterSale: (data) => set((state) => ({
        input: { ...state.input, afterSale: { ...state.input.afterSale, ...data } }
    })),

    updateSettings: (data) => set((state) => {
        const newSettings = { ...state.input.settings, ...data };
        const newRate = newSettings.exchangeRate;

        // Helper to recalculate money based on new rate
        const recalc = (m: any) => {
            if (m.primaryCurrency === 'USD') {
                return { ...m, cny: parseFloat((m.usd * newRate).toFixed(2)) };
            } else {
                return { ...m, usd: parseFloat((m.cny / newRate).toFixed(2)) };
            }
        };

        // Recalculate all money inputs
        const newPrePurchase = { ...state.input.prePurchase };
        newPrePurchase.unitCost = recalc(newPrePurchase.unitCost);
        newPrePurchase.shippingPerUnit = recalc(newPrePurchase.shippingPerUnit);

        const newDuringSale = { ...state.input.duringSale };
        newDuringSale.sellingPrice = recalc(newDuringSale.sellingPrice);
        newDuringSale.fbaFeePerUnit = recalc(newDuringSale.fbaFeePerUnit);
        newDuringSale.monthlyStorageFee = recalc(newDuringSale.monthlyStorageFee);
        if (newDuringSale.dailyAdBudget) {
            newDuringSale.dailyAdBudget = recalc(newDuringSale.dailyAdBudget);
        }

        return {
            input: {
                ...state.input,
                prePurchase: newPrePurchase,
                duringSale: newDuringSale,
                settings: newSettings
            }
        };
    }),

    sysCalculate: async () => {
        const { input } = get();
        set({ loading: true, error: null });
        try {
            // Assuming backend is running on localhost:8080 or port configured
            // We might need an environment variable or proxy. For dev, assuming locally.
            // Vite normally uses proxy or direct URL.
            // Let's use a relative path if proxy is set up or absolute for now.
            const response = await axios.post('http://localhost:8000/api/calculate', input);
            set({ result: response.data, loading: false });
        } catch (err: any) {
            console.error("Calculation failed", err);
            set({ error: err.message || 'Calculation Failed', loading: false });
        }
    },
}));

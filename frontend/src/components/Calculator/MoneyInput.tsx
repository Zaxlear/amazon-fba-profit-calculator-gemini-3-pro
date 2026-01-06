import React from 'react';
import { InputNumber, Button, Space, Typography } from 'antd';
import { SwapOutlined } from '@ant-design/icons';
import type { MoneyInput as MoneyInputType } from '../../types';

interface MoneyInputProps {
    label?: string;
    value: MoneyInputType;
    onChange: (value: MoneyInputType) => void;
    exchangeRate: number;
}

const MoneyInput: React.FC<MoneyInputProps> = ({ label, value, onChange, exchangeRate }) => {
    // Use internal state to handle transient input updates smoothly
    // But strictly syncing with props is safer for calculator logic links.

    const handleUsdChange = (val: number | null) => {
        if (val === null) return;
        const usd = val;
        const cny = parseFloat((usd * exchangeRate).toFixed(2));
        onChange({
            usd,
            cny,
            primaryCurrency: 'USD',
        });
    };

    const handleCnyChange = (val: number | null) => {
        if (val === null) return;
        const cny = val;
        const usd = parseFloat((cny / exchangeRate).toFixed(2));
        onChange({
            usd,
            cny,
            primaryCurrency: 'CNY',
        });
    };

    const togglePrimary = () => {
        // Just visual toggle or logic? 
        // Spec says: "🔄 Button can switch primary display currency"
        // For now, it just updates the primaryCurrency field, which might highlight the input
        onChange({
            ...value,
            primaryCurrency: value.primaryCurrency === 'USD' ? 'CNY' : 'USD',
        });
    };

    const activeStyle = { borderColor: '#1677ff', boxShadow: '0 0 0 2px rgba(5, 145, 255, 0.1)' };

    return (
        <div className="flex flex-col gap-1">
            {label && <Typography.Text strong>{label}</Typography.Text>}
            <Space.Compact style={{ width: '100%' }}>
                <InputNumber
                    addonBefore="$"
                    value={value.usd}
                    onChange={handleUsdChange}
                    precision={2}
                    style={{ width: '50%', ...(value.primaryCurrency === 'USD' ? activeStyle : {}) }}
                    placeholder="USD"
                />
                <Button
                    icon={<SwapOutlined />}
                    onClick={togglePrimary}
                    title="切换主要币种"
                />
                <InputNumber
                    addonBefore="¥"
                    value={value.cny}
                    onChange={handleCnyChange}
                    precision={2}
                    style={{ width: '50%', ...(value.primaryCurrency === 'CNY' ? activeStyle : {}) }}
                    placeholder="CNY"
                />
            </Space.Compact>
        </div>
    );
};

export default MoneyInput;

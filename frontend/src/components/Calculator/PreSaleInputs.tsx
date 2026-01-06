import React from 'react';
import { Card, Form, InputNumber } from 'antd';
import { useStore } from '../../store';
import MoneyInput from './MoneyInput';

const PreSaleInputs: React.FC = () => {
    const { input, updatePrePurchase } = useStore();
    const { prePurchase, settings } = input;

    return (
        <Card title="📦 售前参数" size="small" className="h-full">
            <Form layout="vertical">
                <Form.Item label="采购单价">
                    <MoneyInput
                        value={prePurchase.unitCost}
                        onChange={(val) => updatePrePurchase({ unitCost: val })}
                        exchangeRate={settings.exchangeRate}
                    />
                </Form.Item>
                <Form.Item label="采购数量">
                    <InputNumber
                        value={prePurchase.quantity}
                        onChange={(val) => updatePrePurchase({ quantity: val || 0 })}
                        className="w-full"
                        precision={0}
                    />
                </Form.Item>
                <Form.Item label="单件头程运费">
                    <MoneyInput
                        value={prePurchase.shippingPerUnit}
                        onChange={(val) => updatePrePurchase({ shippingPerUnit: val })}
                        exchangeRate={settings.exchangeRate}
                    />
                </Form.Item>
            </Form>
        </Card>
    );
};

export default PreSaleInputs;

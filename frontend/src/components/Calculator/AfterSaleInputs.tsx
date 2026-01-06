import React from 'react';
import { Card, Form, InputNumber } from 'antd';
import { useStore } from '../../store';

const AfterSaleInputs: React.FC = () => {
    const { input, updateAfterSale } = useStore();
    const { afterSale } = input;

    return (
        <Card title="📤 售后参数" size="small" className="h-full">
            <Form layout="vertical">
                <Form.Item label="退货率 (%)">
                    <InputNumber
                        value={afterSale.returnRate}
                        onChange={(val) => updateAfterSale({ returnRate: val || 0 })}
                        addonAfter="%"
                        className="w-full"
                        min={0}
                        max={100}
                    />
                </Form.Item>
                <Form.Item label="退货可售率 (%)">
                    <InputNumber
                        value={afterSale.resellableRate}
                        onChange={(val) => updateAfterSale({ resellableRate: val || 0 })}
                        addonAfter="%"
                        className="w-full"
                        min={0}
                        max={100}
                    />
                </Form.Item>

                <div className="text-gray-500 text-xs mt-4">
                    <p>自动计算说明：</p>
                    <ul className="list-disc pl-4 mt-1">
                        <li>退货处理费 = min(佣金 x 20%, 5 USD)</li>
                        <li>弃置费 = FBA 配送费</li>
                        <li>损失 = 采购成本 + 头程运费</li>
                    </ul>
                </div>
            </Form>
        </Card>
    );
};

export default AfterSaleInputs;

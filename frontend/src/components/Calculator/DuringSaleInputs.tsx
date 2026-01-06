import React from 'react';
import { Card, Form, InputNumber, Radio, Divider } from 'antd';
import { useStore } from '../../store';
import MoneyInput from './MoneyInput';

const DuringSaleInputs: React.FC = () => {
    const { input, updateDuringSale } = useStore();
    const { duringSale, settings } = input;

    return (
        <Card title="🛒 售中参数" size="small" className="h-full">
            <Form layout="vertical">
                <Form.Item label="产品售价">
                    <MoneyInput
                        value={duringSale.sellingPrice}
                        onChange={(val) => updateDuringSale({ sellingPrice: val })}
                        exchangeRate={settings.exchangeRate}
                    />
                </Form.Item>
                <div className="flex gap-2">
                    <Form.Item label="日均销量" className="flex-1">
                        <InputNumber
                            value={duringSale.dailySales}
                            onChange={(val) => updateDuringSale({ dailySales: val || 0 })}
                            className="w-full"
                        />
                    </Form.Item>
                    <Form.Item label="销售天数" className="flex-1">
                        <InputNumber
                            value={duringSale.salesDays}
                            onChange={(val) => updateDuringSale({ salesDays: val || 0 })}
                            className="w-full"
                            precision={0}
                        />
                    </Form.Item>
                </div>

                <Divider style={{ margin: '12px 0' }} />

                <Form.Item label="广告预算模式">
                    <Radio.Group
                        value={duringSale.advertisingMode}
                        onChange={(e) => updateDuringSale({ advertisingMode: e.target.value })}
                        optionType="button"
                        buttonStyle="solid"
                        className="w-full text-center"
                    >
                        <Radio.Button value="budget" className="w-1/2">固定预算</Radio.Button>
                        <Radio.Button value="percentage" className="w-1/2">销售额占比</Radio.Button>
                    </Radio.Group>
                </Form.Item>

                {duringSale.advertisingMode === 'budget' ? (
                    <Form.Item label="单日广告预算">
                        <MoneyInput
                            value={duringSale.dailyAdBudget || { usd: 0, cny: 0, primaryCurrency: 'USD' }} // Fallback
                            onChange={(val) => updateDuringSale({ dailyAdBudget: val })}
                            exchangeRate={settings.exchangeRate}
                        />
                    </Form.Item>
                ) : (
                    <Form.Item label="广告占比 (%)">
                        <InputNumber
                            value={duringSale.adPercentage}
                            onChange={(val) => updateDuringSale({ adPercentage: val || 0 })}
                            addonAfter="%"
                            className="w-full"
                        />
                    </Form.Item>
                )}

                <Divider style={{ margin: '12px 0' }} />

                <Form.Item label="销售佣金费率 (%)">
                    <InputNumber
                        value={duringSale.referralFeeRate}
                        onChange={(val) => updateDuringSale({ referralFeeRate: val || 0 })}
                        addonAfter="%"
                        className="w-full"
                    />
                </Form.Item>

                <Form.Item label="单件 FBA 配送费">
                    <MoneyInput
                        value={duringSale.fbaFeePerUnit}
                        onChange={(val) => updateDuringSale({ fbaFeePerUnit: val })}
                        exchangeRate={settings.exchangeRate}
                    />
                </Form.Item>

                <Form.Item label="单件月均仓储费">
                    <MoneyInput
                        value={duringSale.monthlyStorageFee}
                        onChange={(val) => updateDuringSale({ monthlyStorageFee: val })}
                        exchangeRate={settings.exchangeRate}
                    />
                </Form.Item>
            </Form>
        </Card>
    );
};

export default DuringSaleInputs;

import React from 'react';
import { Card, Statistic, Row, Col } from 'antd';
import { useStore } from '../../store';

const Summary: React.FC = () => {
    const { result } = useStore();

    if (!result) return null;

    const { summary } = result;
    // Use primary currency from first input (unitCost) or setting? 
    // Let's default to USD for now or follow some logic. 
    // Maybe show both or allow toggle? 
    // Spec: "净利润：$XXX / ¥XXX"

    const ValueDisplay = ({ usd, cny }: { usd: number, cny: number }) => (
        <div className="flex flex-col">
            <span className="text-green-600 font-bold">${usd}</span>
            <span className="text-gray-500 text-sm">¥{cny}</span>
        </div>
    );

    return (
        <Card title="📊 计算结果" size="small" className="h-full bg-slate-50">
            <Row gutter={[16, 16]}>
                <Col span={12}>
                    <Statistic
                        title="净利润"
                        valueRender={() => <ValueDisplay usd={summary.netProfit.usd} cny={summary.netProfit.cny} />}
                    />
                </Col>
                <Col span={12}>
                    <Statistic
                        title="利润率"
                        value={summary.netProfitMargin}
                        precision={2}
                        suffix="%"
                        valueStyle={{ color: summary.netProfitMargin > 0 ? '#3f8600' : '#cf1322' }}
                    />
                </Col>
                <Col span={12}>
                    <Statistic
                        title="ROI"
                        value={summary.roi}
                        precision={2}
                        suffix="%"
                    />
                </Col>
                <Col span={12}>
                    <Statistic
                        title="回本天数"
                        value={summary.breakEvenDays > 10000 ? '∞' : summary.breakEvenDays}
                        precision={1}
                        suffix="天"
                    />
                </Col>

                <Divider style={{ margin: '12px 0' }} />

                <Col span={12}>
                    <Statistic
                        title="单件利润"
                        valueRender={() => <ValueDisplay usd={summary.profitPerUnit.usd} cny={summary.profitPerUnit.cny} />}
                    />
                </Col>
                <Col span={12}>
                    <Statistic
                        title="总收入"
                        valueRender={() => <ValueDisplay usd={summary.totalRevenue.usd} cny={summary.totalRevenue.cny} />}
                    />
                </Col>
            </Row>
        </Card>
    );
};

// Add missing Divider import manually if needed, or rely on auto import if IDE supports (but here I must be explicit)
import { Divider } from 'antd';

export default Summary;

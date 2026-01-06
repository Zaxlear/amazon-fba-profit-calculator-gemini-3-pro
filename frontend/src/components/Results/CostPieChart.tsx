import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Empty } from 'antd';
import { useStore } from '../../store';

const CostPieChart: React.FC = () => {
    const { result } = useStore();

    if (!result) return <Empty description="暂无数据" />;

    const { costBreakdown } = result;
    // Determine functionality for currency - simpler to just use CNY for Chinese context users mostly, 
    // or maybe consistent with what's shown. Let's use CNY as it's often the target for Chinese sellers accounting.
    // Actually, let's use the primary currency of the unit cost if possible, or just default to CNY since the UI is in Chinese. 
    // Or better, let's stick to the convention in the Results panel.
    // The user didn't specify, but given the dual inputs, CNY is likely important. 
    // Let's use CNY for the chart for now as it's typically the settlement currency for Chinese sellers, 
    // but maybe we can make it dynamic later. Let's use CNY.
    const currency = 'cny';
    const currencyLabel = '¥';

    const returnCosts =
        costBreakdown.returnProcessingFee[currency] +
        costBreakdown.unsellableDisposalFee[currency] +
        costBreakdown.returnLoss[currency];

    const data = [
        { value: costBreakdown.purchaseCost[currency], name: '采购成本' },
        { value: costBreakdown.shippingCost[currency], name: '头程运费' },
        { value: costBreakdown.advertisingCost[currency], name: '广告费' },
        { value: costBreakdown.referralFee[currency], name: '销售佣金' },
        { value: costBreakdown.fbaFee[currency], name: 'FBA配送费' },
        { value: costBreakdown.storageFee[currency], name: '仓储费' },
        { value: returnCosts, name: '退货/损耗成本' },
    ].filter(item => item.value > 0);

    const option = {
        title: {
            text: '成本构成分析',
            left: 'center',
        },
        tooltip: {
            trigger: 'item',
            formatter: `{b}: ${currencyLabel}{c} ({d}%)`
        },
        legend: {
            orient: 'vertical',
            left: 'left',
        },
        series: [
            {
                name: '成本',
                type: 'pie',
                radius: '50%',
                data: data,
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)',
                    },
                },
            },
        ],
    };

    return (
        <Card className="shadow-md h-full">
            <ReactECharts option={option} style={{ height: '350px' }} />
        </Card>
    );
};

export default CostPieChart;

import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Empty } from 'antd';
import { useStore } from '../../store';

const CostBarChart: React.FC = () => {
    const { result } = useStore();

    if (!result) return <Empty description="暂无数据" />;

    const { costBreakdown } = result;
    const currency = 'cny';

    const returnCosts =
        costBreakdown.returnProcessingFee[currency] +
        costBreakdown.unsellableDisposalFee[currency] +
        costBreakdown.returnLoss[currency];

    const categories = ['采购', '运费', '广告', '佣金', 'FBA', '仓储', '退货'];
    const data = [
        costBreakdown.purchaseCost[currency],
        costBreakdown.shippingCost[currency],
        costBreakdown.advertisingCost[currency],
        costBreakdown.referralFee[currency],
        costBreakdown.fbaFee[currency],
        costBreakdown.storageFee[currency],
        returnCosts,
    ];

    const option = {
        title: {
            text: '成本对比',
            left: 'center',
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow',
            },
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
        },
        xAxis: [
            {
                type: 'category',
                data: categories,
                axisTick: {
                    alignWithLabel: true,
                },
            },
        ],
        yAxis: [
            {
                type: 'value',
            },
        ],
        series: [
            {
                name: '金额 (CNY)',
                type: 'bar',
                barWidth: '60%',
                data: data,
                itemStyle: {
                    color: '#5470C6'
                }
            },
        ],
    };

    return (
        <Card className="shadow-md h-full">
            <ReactECharts option={option} style={{ height: '350px' }} />
        </Card>
    );
};

export default CostBarChart;

import React, { useEffect, useState } from 'react';
import { Layout, Typography, Row, Col, InputNumber, Space, Button } from 'antd';
import { useStore } from './store';
import PreSaleInputs from './components/Calculator/PreSaleInputs';
import DuringSaleInputs from './components/Calculator/DuringSaleInputs';
import AfterSaleInputs from './components/Calculator/AfterSaleInputs';
import Summary from './components/Results/Summary';
import CostPieChart from './components/Results/CostPieChart';
import CostBarChart from './components/Results/CostBarChart';
import SaveProjectModal from './components/ProjectManager/SaveProjectModal';
import ProjectList from './components/ProjectManager/ProjectList';
import { FolderOpenOutlined, SaveOutlined } from '@ant-design/icons';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const App: React.FC = () => {
  const { input, updateSettings, sysCalculate, loading, setInput } = useStore();
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [projectListOpen, setProjectListOpen] = useState(false);
  const [branchParentId, setBranchParentId] = useState<number | null>(null);

  // Auto-calculate when inputs change (debounce could be added, but for now direct)
  useEffect(() => {
    // Simple debounce or just loose effect
    const timer = setTimeout(() => {
      sysCalculate();
    }, 500);
    return () => clearTimeout(timer);
  }, [input.prePurchase, input.duringSale, input.afterSale, input.settings.exchangeRate, sysCalculate]);

  return (
    <Layout className="min-h-screen">
      <Header className="bg-[#001529] border-b px-6 flex items-center justify-between">
        <Space>
          <div className="text-xl font-bold" style={{ color: 'white' }}>📦 Amazon FBA 利润预估器</div>
          <Button
            type="primary"
            ghost
            icon={<FolderOpenOutlined />}
            onClick={() => setProjectListOpen(true)}
          >
            项目列表
          </Button>
          <Button
            icon={<SaveOutlined />}
            style={{ color: 'white' }}
            type="text"
            onClick={() => {
              setBranchParentId(null);
              setSaveModalOpen(true);
            }}
          >
            保存项目
          </Button>
        </Space>

        <Space>
          <span style={{ color: 'white' }}>汇率设置: 1 USD = </span>
          <InputNumber
            value={input.settings.exchangeRate}
            onChange={(val) => updateSettings({ exchangeRate: val || 7.25 })}
            precision={4}
            step={0.01}
            style={{ width: 100 }}
            addonAfter="CNY"
          />
        </Space>
      </Header>

      <Content className="p-6 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <Row gutter={[16, 16]}>
            {/* Left Column: Inputs */}
            <Col xs={24} lg={14} xl={16}>
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Title level={4} style={{ marginTop: 0 }}>参数配置</Title>
                </Col>
                <Col xs={24} md={12}>
                  <PreSaleInputs />
                </Col>
                <Col xs={24} md={12}>
                  <Row gutter={[16, 16]}>
                    <Col span={24}>
                      <AfterSaleInputs />
                    </Col>
                  </Row>
                  {/* You can stack more here if needed, or standard masonry */}
                </Col>
                <Col span={24}>
                  <DuringSaleInputs />
                </Col>
              </Row>
            </Col>

            {/* Right Column: Results & Actions */}
            <Col xs={24} lg={10} xl={8}>
              <div className="sticky top-6">
                <Title level={4} style={{ marginTop: 0 }}>计算结果</Title>
                <Space direction="vertical" className="w-full" size="middle">
                  <Summary />
                  <CostPieChart />
                  <CostBarChart />
                  <Button type="primary" size="large" block onClick={sysCalculate} loading={loading}>
                    刷新计算
                  </Button>
                </Space>
              </div>
            </Col>
          </Row>
        </div>
      </Content>

      <Footer className="text-center text-gray-400 text-sm">
        Amazon FBA Profit Calculator ©{new Date().getFullYear()} Created with Gemini Code
      </Footer>

      <SaveProjectModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        currentParentId={branchParentId}
      />

      <ProjectList
        open={projectListOpen}
        onClose={() => setProjectListOpen(false)}
        onLoad={(data) => {
          setInput(data);
          setProjectListOpen(false);
        }}
        onBranch={(parentId) => {
          setBranchParentId(parentId);
          setProjectListOpen(false);
          setSaveModalOpen(true);
        }}
      />
    </Layout>
  );
};

export default App;

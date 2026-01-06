import React, { useState } from 'react';
import { Modal, Form, Input } from 'antd';
import { useStore } from '../../store';
import { projectApi } from '../../services/projectApi';

interface SaveProjectModalProps {
    open: boolean;
    onClose: () => void;
    currentParentId?: number | null; // If saving as branch
}

const SaveProjectModal: React.FC<SaveProjectModalProps> = ({ open, onClose, currentParentId }) => {
    const { input } = useStore();
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    // If currentParentId is provided, we likely default to branching
    // But for simplicity, let's keep it flexible or follow logic:
    // This modal can be "Save New Project" (Root) or "Save Branch" (Child)
    // Let's assume the trigger determines the parentId.

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            await projectApi.create({
                name: values.name,
                description: values.description,
                data: input,
                parent_id: currentParentId || null
            });

            setLoading(false);
            form.resetFields();
            onClose();
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    return (
        <Modal
            title={currentParentId ? "创建预测分支" : "保存新项目"}
            open={open}
            onOk={handleOk}
            onCancel={onClose}
            confirmLoading={loading}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="name"
                    label="项目名称"
                    rules={[{ required: true, message: '请输入项目名称' }]}
                >
                    <Input placeholder="例如: 2025夏季新品" />
                </Form.Item>
                <Form.Item name="description" label="备注描述">
                    <Input.TextArea placeholder="可选备注..." />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default SaveProjectModal;
